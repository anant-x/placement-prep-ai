import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { callClaudeJson, parseStrictJson } from "@/lib/claude";
import { appendSessionLog } from "@/lib/sessionLog";
import {
  completeInterviewAttempt,
  getReservedInterviewSource,
  reserveInterviewAttempt
} from "@/lib/billingRepository";
import { normalizeInterviewScore } from "@/lib/interviewScore";
import {
  buildClarificationSystemPrompt,
  buildEvaluationSystemPrompt,
  buildEvaluationUserPrompt,
  buildFallbackQuestionSystemPrompt,
  buildRephraseSystemPrompt,
  buildSummarySystemPrompt,
  buildSummaryUserPrompt
} from "@/lib/prompts";
import { pickUnseenQuestion } from "@/lib/questionBank";
import {
  consumeAuthAttempt,
  getClientIdentifier,
  hasTrustedOrigin,
  isJsonRequest
} from "@/lib/requestSecurity";
import type {
  EvaluationResult,
  GetQuestionResponse,
  InterviewDifficulty,
  InterviewApiRequest,
  InterviewQuestion,
  QuestionResult,
  SessionSummary,
  SummarizeRequest,
  Track
} from "@/lib/types";

export const runtime = "nodejs";

const skipAnswers = new Set(["skip", "pass", "i don't know", "i dont know", "idk"]);

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  }

  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  try {
    const rateKey = getClientIdentifier(request, `${session.email}:interview`);
    if (!(await consumeAuthAttempt(rateKey, 120))) {
      return NextResponse.json(
        { error: "Interview request limit reached. Try again in 15 minutes." },
        { status: 429 }
      );
    }

    const body = (await request.json().catch(() => null)) as InterviewApiRequest | null;
    if (!body || typeof body !== "object" || !isValidSessionId(body.sessionId)) {
      return NextResponse.json({ error: "Invalid interview session." }, { status: 400 });
    }

    if (
      (body.action === "clarify_question" ||
        body.action === "evaluate_answer" ||
        body.action === "summarize") &&
      !(await getReservedInterviewSource(session.userId, body.sessionId))
    ) {
      return NextResponse.json({ error: "Interview session not found." }, { status: 404 });
    }

    switch (body.action) {
      case "get_question":
        const access = await reserveInterviewAttempt(session.userId, body.sessionId);
        if (!access.allowed) {
          return NextResponse.json(
            { error: "Your diagnostic mock has been used. Choose a plan to continue.", code: "PLAN_REQUIRED" },
            { status: 402 }
          );
        }
        return NextResponse.json(await getQuestion(body));
      case "clarify_question":
        return NextResponse.json(await clarifyQuestion(body));
      case "evaluate_answer":
        return NextResponse.json(await evaluateAnswer(body));
      case "summarize":
        return NextResponse.json(await summarizeSession(body, session.userId));
      default:
        return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Interview API failed", error);
    return NextResponse.json(
      {
        error:
          "The interview service had a problem. Please retry in a moment."
      },
      { status: 500 }
    );
  }
}

async function getQuestion(
  body: Extract<InterviewApiRequest, { action: "get_question" }>
): Promise<GetQuestionResponse> {
  const bankQuestion = pickUnseenQuestion(
    body.track,
    body.difficulty,
    body.seenQuestionIds,
    preferredQuestionTopics(body.setup, body.track)
  );

  if (bankQuestion) {
    return {
      question: await maybeRephraseQuestion(
        bankQuestion,
        body.setup,
        body.previousResults?.at(-1)
      ),
      source: "bank",
      exhaustedBank: false
    };
  }

  return {
    question: await generateFallbackQuestion(body.track, body.difficulty, body.setup),
    source: "ai-fallback",
    exhaustedBank: true
  };
}

function preferredQuestionTopics(
  setup: Extract<InterviewApiRequest, { action: "get_question" }>["setup"],
  track: Track
) {
  if (!setup) {
    return [];
  }

  const roundTopics: Partial<Record<typeof setup.interviewRound, string[]>> = {
    oop: ["OOPs"],
    dbms: ["DBMS"],
    "operating-systems": ["Operating Systems"],
    "computer-networks": ["Computer Networks"],
    sql: ["DBMS"],
    "resume-projects": ["Project Ownership", "Project Communication"],
    managerial: ["Ownership", "Leadership", "Decision Making"]
  };

  if (roundTopics[setup.interviewRound]) {
    return roundTopics[setup.interviewRound] || [];
  }

  const focusTopics = [
    ...setup.focusTopics,
    ...(setup.profile.weakTopics || [])
  ];

  if (track === "dsa") {
    return focusTopics.filter((topic) =>
      ["dsa", "arrays", "strings", "trees", "graphs"].some((label) =>
        topic.toLowerCase().includes(label)
      )
    );
  }

  if (track === "cs-fundamentals") {
    return focusTopics.map((topic) => (topic === "OOP" ? "OOPs" : topic));
  }

  return focusTopics.includes("Projects")
    ? ["Project Ownership", "Project Communication"]
    : [];
}

async function maybeRephraseQuestion(
  question: InterviewQuestion,
  setup?: Extract<InterviewApiRequest, { action: "get_question" }>["setup"],
  previousResult?: QuestionResult
): Promise<InterviewQuestion> {
  const shouldRephrase =
    Boolean(process.env.ANTHROPIC_API_KEY) &&
    process.env.REPHRASE_QUESTIONS !== "false";

  if (!shouldRephrase) {
    return question;
  }

  try {
    const raw = await callClaudeJson({
      systemPrompt: buildRephraseSystemPrompt(setup, previousResult),
      userPrompt: JSON.stringify({ question: question.text }),
      temperature: 0.35,
      maxTokens: 180
    });
    const parsed = parseStrictJson<{ text?: string }>(raw);

    if (!parsed?.text) {
      console.error("Question rephrase JSON parse failed.");
      return question;
    }

    return {
      ...question,
      text: parsed.text
    };
  } catch (error) {
    console.error("Question rephrase failed", error);
    return question;
  }
}

async function clarifyQuestion(
  body: Extract<InterviewApiRequest, { action: "clarify_question" }>
) {
  try {
    const raw = await callClaudeJson({
      systemPrompt: buildClarificationSystemPrompt(body.setup),
      userPrompt: JSON.stringify({
        question: body.question.text,
        topic: body.question.topic,
        clarificationCount: body.clarificationCount
      }),
      temperature: 0.25,
      maxTokens: 260
    });
    const parsed = parseStrictJson<{ clarification?: string }>(raw);

    if (parsed?.clarification?.trim()) {
      return { clarification: parsed.clarification.trim() };
    }
  } catch (error) {
    console.error("Question clarification failed", error);
  }

  return {
    clarification:
      body.question.track === "dsa"
        ? "Sure. Restate what the function receives and what it must return, then tell me your approach before writing the solution. You can state any reasonable assumption about the input."
        : body.question.track === "cs-fundamentals"
          ? "Of course. Explain the core concept in your own words, then connect it to one concrete system or project example."
          : "Certainly. Use one real situation from college, a project, or an internship. Focus on what you personally did and what happened afterward."
  };
}

async function generateFallbackQuestion(
  track: Track,
  difficulty: InterviewDifficulty,
  setup?: Extract<InterviewApiRequest, { action: "get_question" }>["setup"]
): Promise<InterviewQuestion> {
  try {
    const raw = await callClaudeJson({
      systemPrompt: buildFallbackQuestionSystemPrompt(track, difficulty, setup),
      userPrompt: "Generate one question now.",
      temperature: 0.45,
      maxTokens: 240
    });
    const parsed = parseStrictJson<{ text?: string; topic?: string }>(raw);

    if (!parsed?.text || !parsed.topic) {
      console.error("Fallback question JSON parse failed.");
      throw new Error("Invalid fallback question JSON.");
    }

    return {
      id: `ai-${track}-${difficulty}-${Date.now()}`,
      text: parsed.text,
      topic: parsed.topic,
      track,
      difficulty
    };
  } catch (error) {
    console.error("Fallback question generation failed", error);
    return {
      id: `fallback-${track}-${difficulty}-${Date.now()}`,
      text:
        track === "dsa"
          ? "Explain your approach to solve two-sum using a hash map, including complexity."
          : track === "cs-fundamentals"
            ? "Explain one core concept from your strongest CS fundamentals area with an example."
            : "Tell me about a college project where you took ownership and what you learned.",
      topic:
        track === "dsa"
          ? "Hashing"
          : track === "cs-fundamentals"
            ? "Core CS"
            : "Project Ownership",
      track,
      difficulty
    };
  }
}

async function evaluateAnswer(
  body: Extract<InterviewApiRequest, { action: "evaluate_answer" }>
): Promise<EvaluationResult> {
  if (isSkippedAnswer(body.answer)) {
    return skippedEvaluation();
  }

  try {
    const raw = await callClaudeJson({
      systemPrompt: buildEvaluationSystemPrompt({
        track: body.track,
        difficulty: body.difficulty,
        followUpCount: body.followUpCount,
        setup: body.setup
      }),
      userPrompt: buildEvaluationUserPrompt(body),
      temperature: 0.15,
      maxTokens: 900
    });
    const parsed = parseStrictJson<Partial<EvaluationResult>>(raw);

    if (!parsed) {
      console.error("Evaluation JSON parse failed.");
      return fallbackEvaluation(body);
    }

    return normalizeEvaluation(parsed, body.followUpCount);
  } catch (error) {
    console.error("Evaluation failed", error);
    return fallbackEvaluation(body);
  }
}

function normalizeEvaluation(
  parsed: Partial<EvaluationResult>,
  followUpCount: number
): EvaluationResult {
  const score = normalizeInterviewScore(parsed.score, 0, true);
  const needsFollowUp =
    followUpCount >= 1 ? false : Boolean(parsed.needsFollowUp && parsed.followUpQuestion);

  return {
    score,
    interviewerReaction:
      typeof parsed.interviewerReaction === "string" &&
      parsed.interviewerReaction.trim()
        ? parsed.interviewerReaction.trim()
        : score >= 4
          ? "All right, I have what I need."
          : "Okay, I have noted your approach.",
    feedback:
      typeof parsed.feedback === "string" && parsed.feedback.trim()
        ? parsed.feedback.trim()
        : "Answer received. Add more structure and specifics to improve the score.",
    strengths: normalizeStringArray(parsed.strengths, "You attempted the question."),
    improvements: normalizeStringArray(
      parsed.improvements,
      "Add clearer reasoning and concrete details."
    ),
    needsFollowUp,
    followUpQuestion: needsFollowUp ? String(parsed.followUpQuestion) : null,
    topicToRevise:
      typeof parsed.topicToRevise === "string" && parsed.topicToRevise.trim()
        ? parsed.topicToRevise.trim()
        : null
  };
}

function fallbackEvaluation(
  body: Extract<InterviewApiRequest, { action: "evaluate_answer" }>
): EvaluationResult {
  const wordCount = body.answer.trim().split(/\s+/).filter(Boolean).length;
  const score = wordCount >= 45 ? 3 : wordCount >= 15 ? 2 : 1;
  const needsFollowUp = body.followUpCount < 1 && wordCount < 45;
  const trackHint =
    body.track === "dsa"
      ? "Include the algorithm, edge cases, and time/space complexity."
      : body.track === "cs-fundamentals"
        ? "Use correct terminology and one concrete example."
        : "Use a specific situation, your action, and the result.";

  return {
    score,
    interviewerReaction: needsFollowUp
      ? "I follow your direction; let me probe one part."
      : "All right, I have noted your response.",
    feedback: `Your response covered part of the expected structure. ${trackHint}`,
    strengths: ["You submitted an answer for the question."],
    improvements: [trackHint],
    needsFollowUp,
    followUpQuestion: needsFollowUp
      ? body.track === "dsa"
        ? "Can you add the main steps of the approach and its time complexity?"
        : body.track === "cs-fundamentals"
          ? "Can you add a concrete example that proves you understand the concept?"
          : "Can you give one specific example with the situation, your action, and the result?"
      : null,
    topicToRevise: body.question.topic
  };
}

async function summarizeSession(body: SummarizeRequest, userId: string): Promise<SessionSummary> {
  try {
    const raw = await callClaudeJson({
      systemPrompt: buildSummarySystemPrompt(body.setup),
      userPrompt: buildSummaryUserPrompt(body.results),
      temperature: 0.25,
      maxTokens: 900
    });
    const parsed = parseStrictJson<Partial<SessionSummary>>(raw);

    if (!parsed) {
      console.error("Summary JSON parse failed.");
      const fallback = fallbackSummary(body.results);
      await appendSessionLog(body, fallback.averageScore);
      await completeInterviewAttempt(userId, body.sessionId);
      return fallback;
    }

    const summary = normalizeSummary(parsed, body.results);
    await appendSessionLog(body, summary.averageScore);
    await completeInterviewAttempt(userId, body.sessionId);
    return summary;
  } catch (error) {
    console.error("Summary failed", error);
    const fallback = fallbackSummary(body.results);
    await appendSessionLog(body, fallback.averageScore);
    await completeInterviewAttempt(userId, body.sessionId);
    return fallback;
  }
}

function isValidSessionId(value: unknown) {
  return typeof value === "string" && /^[a-zA-Z0-9-]{8,100}$/.test(value);
}

function normalizeSummary(
  parsed: Partial<SessionSummary>,
  results: QuestionResult[]
): SessionSummary {
  return {
    averageScore:
      normalizeInterviewScore(parsed.averageScore, calculateAverage(results)),
    overallSummary:
      typeof parsed.overallSummary === "string" && parsed.overallSummary.trim()
        ? parsed.overallSummary.trim()
        : "You completed the mock interview. Review the lower-scored topics first and repeat a short session after revision.",
    strengths: normalizeStringArray(parsed.strengths, "You stayed engaged through the session."),
    topicsToRevise: normalizeStringArray(
      parsed.topicsToRevise,
      ...deriveTopicsToRevise(results)
    ),
    nextSteps: normalizeStringArray(
      parsed.nextSteps,
      "Revise weak topics, then attempt another 3-question mock."
    )
  };
}

function fallbackSummary(results: QuestionResult[]): SessionSummary {
  const averageScore = calculateAverage(results);
  const topicsToRevise = deriveTopicsToRevise(results);

  return {
    averageScore,
    overallSummary:
      averageScore >= 4
        ? "Strong session overall. Your answers are mostly placement-ready; focus on polishing depth and examples."
        : averageScore >= 2.5
          ? "Good start with some clear gaps. A focused revision pass on the listed topics should improve consistency quickly."
          : "This session shows that the fundamentals need more practice. Start with the weakest topics and answer again out loud.",
    strengths:
      results.length > 0
        ? ["You completed the session and have a clear revision list."]
        : ["You started the interview practice flow."],
    topicsToRevise,
    nextSteps: [
      "Revise one weak topic today.",
      "Practice answers out loud with a timer.",
      "Repeat a short 3-question session after revision."
    ]
  };
}

function calculateAverage(results: QuestionResult[]) {
  if (results.length === 0) {
    return 0;
  }

  const total = results.reduce((sum, result) => sum + result.score, 0);
  return Number((total / results.length).toFixed(1));
}

function deriveTopicsToRevise(results: QuestionResult[]) {
  const weakTopics = results
    .filter((result) => result.score <= 3 || result.skipped)
    .map((result) => result.topicToRevise || result.question.topic);

  return Array.from(new Set(weakTopics)).slice(0, 5).length
    ? Array.from(new Set(weakTopics)).slice(0, 5)
    : ["Answer structure", "Depth of explanation"];
}

function normalizeStringArray(value: unknown, fallback: string): string[];
function normalizeStringArray(value: unknown, ...fallback: string[]): string[];
function normalizeStringArray(value: unknown, ...fallback: string[]): string[] {
  if (Array.isArray(value)) {
    const cleaned = value
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);

    if (cleaned.length > 0) {
      return cleaned.slice(0, 6);
    }
  }

  return fallback.filter(Boolean);
}

function skippedEvaluation(): EvaluationResult {
  return {
    score: 0,
    interviewerReaction: "No problem, we will move to the next one.",
    feedback: "Skipped. No worries; move to the next question and keep the rhythm.",
    strengths: [],
    improvements: ["Revisit this topic and try a short answer before the next mock."],
    needsFollowUp: false,
    followUpQuestion: null,
    topicToRevise: null
  };
}

function isSkippedAnswer(answer: string) {
  const normalized = answer.trim().toLowerCase();
  return !normalized || skipAnswers.has(normalized);
}
