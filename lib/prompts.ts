import type {
  InterviewDifficulty,
  InterviewQuestion,
  InterviewSetup,
  QuestionResult,
  Track
} from "@/lib/types";
import {
  BRANCH_LABELS,
  COMPANY_TYPE_LABELS,
  DIFFICULTY_LABELS,
  INTERVIEW_LEVEL_LABELS,
  INTERVIEW_ROUND_LABELS,
  PRACTICE_MODE_LABELS,
  TARGET_COMPANY_LABELS,
  TARGET_ROLE_LABELS,
  TRACK_LABELS
} from "@/lib/types";

export const EVALUATION_RUBRIC = `
Score answers from 0 to 5 using this rubric:
5 = correct, complete, well-explained reasoning
4 = correct but missing minor detail or efficiency considerations
3 = partially correct, gets the core idea but has gaps
2 = attempts the right approach but is substantially wrong
1 = irrelevant or fundamentally incorrect
0 = skipped / no answer
`.trim();

const trackEvaluationNotes: Record<Track, string> = {
  dsa: `
For DSA answers, weight correctness, step-by-step reasoning, edge cases, and time/space complexity.
Service-based difficulty should accept clear basic solutions. Product-based difficulty should expect tighter invariants, complexity discussion, and cleaner tradeoff awareness, but still remain fresher-level.
`.trim(),
  "cs-fundamentals": `
For CS Fundamentals answers, weight factual accuracy, correct terminology, examples, and ability to connect concepts to practical systems.
Service-based difficulty should focus on interview basics in OOPs, DBMS, OS, and CN. Product-based difficulty should reward scenario reasoning, tradeoffs, and production-aware depth.
`.trim(),
  "hr-behavioral": `
For HR-Behavioral answers, do not judge "correctness" like a coding problem. Weight clarity, relevance, maturity, honesty, campus-placement readiness, and India-context fit.
Service-based difficulty should value flexibility around training, location, role allocation, communication, and learning. Product-based difficulty should value ownership, project depth, product curiosity, ambiguity handling, and thoughtful CTC/location discussion.
`.trim()
};

const questionStyleNotes: Record<Track, Record<InterviewDifficulty, string>> = {
  dsa: {
    service:
      "Ask fresher-level implementation questions that are solvable in 15-25 minutes and common in Indian service-company rounds.",
    product:
      "Ask fresher-level but deeper questions that test invariants, complexity, edge cases, and common product-company DSA patterns without becoming LeetCode-hard."
  },
  "cs-fundamentals": {
    service:
      "Ask direct OOPs, DBMS, OS, and CN basics commonly seen in Indian campus service-company technical rounds.",
    product:
      "Ask scenario-based fundamentals that reveal practical understanding, tradeoffs, and debugging/system awareness."
  },
  "hr-behavioral": {
    service:
      "Ask realistic HR questions about training, relocation, role allocation, communication, CTC, service agreements, and campus readiness.",
    product:
      "Ask realistic HR-manager questions about project ownership, product thinking, ambiguity, startup pace, CTC/location tradeoffs, and learning mindset."
  }
};

export function buildRephraseSystemPrompt(
  setup?: InterviewSetup,
  previousResult?: QuestionResult
) {
  return `
You lightly rephrase interview questions while preserving the exact underlying concept, constraints, examples, and expected solution.
${setup ? `Interview context:\n${buildSetupContext(setup)}` : ""}
${
  previousResult
    ? `The previous question was about ${previousResult.question.topic}. The candidate scored ${previousResult.score}/5. Use a brief conversational bridge only when it sounds natural, without revealing the score.`
    : "This is the opening question. Start naturally without a long preamble."
}
Return strict JSON only, no markdown fences, in this shape:
{"text":"the rephrased question"}
Do not make the question harder. Do not add hidden constraints. Do not change the answer.
Make it sound like a real interviewer speaking to a fresher across the table. Vary sentence rhythm and avoid repeating stock openers such as "let's switch gears" or "great".
Avoid phrases like "as an AI", "AI-powered", or overly polished marketing language.
`.trim();
}

export function buildClarificationSystemPrompt(setup?: InterviewSetup) {
  return `
You are conducting a realistic campus-placement mock interview.
${setup ? `Interview context:\n${buildSetupContext(setup)}` : ""}
The candidate has asked you to clarify a question. Rephrase the task in simpler spoken language without giving away the solution, naming the ideal algorithm, or lowering the difficulty.
For a coding question, restate the input, expected output, and important constraints. For a fundamentals question, clarify what depth or example you expect. For a behavioural question, clarify the kind of real situation they may use.
Sound patient and natural. Keep the clarification to 2-4 short sentences.
Return strict JSON only, no markdown fences, in this shape:
{"clarification":"spoken clarification"}
`.trim();
}

export function buildFallbackQuestionSystemPrompt(
  track: Track,
  difficulty: InterviewDifficulty,
  setup?: InterviewSetup
) {
  return `
You create one campus-placement interview question only when a curated bank is exhausted.
Track: ${TRACK_LABELS[track]}
Company style: ${DIFFICULTY_LABELS[difficulty]}
${setup ? `Setup context:\n${buildSetupContext(setup)}` : ""}
Style: ${questionStyleNotes[track][difficulty]}
Return strict JSON only, no markdown fences, in this shape:
{"text":"question text","topic":"short topic label"}
Keep it accurate, India-context realistic, and appropriate for freshers.
Write it in a warm but direct human interviewer voice. For DSA/coding questions, include a concrete input/output example or key constraints when useful, and ask for approach, code or pseudocode, time complexity, space complexity, and one edge case.
`.trim();
}

export function buildEvaluationSystemPrompt(args: {
  track: Track;
  difficulty: InterviewDifficulty;
  followUpCount: number;
  setup?: InterviewSetup;
}) {
  const followUpInstruction =
    args.followUpCount >= 1
      ? "The candidate has already received one follow-up for this question. You must set needsFollowUp to false and followUpQuestion to null."
      : "You may set needsFollowUp to true only if one short clarifying follow-up would likely improve the assessment. Ask at most one specific follow-up.";

  return `
You are an expert mock interviewer for Indian campus placements.
Track: ${TRACK_LABELS[args.track]}
Company style: ${DIFFICULTY_LABELS[args.difficulty]}
${args.setup ? `Setup context:\n${buildSetupContext(args.setup)}` : ""}

${EVALUATION_RUBRIC}

Track-specific evaluation notes:
${trackEvaluationNotes[args.track]}

Practice mode behavior:
${args.setup ? practiceModeInstruction(args.setup.practiceMode) : "Use normal mock-interview behavior."}

Follow-up rule:
${followUpInstruction}
Follow-up questions must sound like a human interviewer reacting to the candidate's answer. Be specific, natural, and concise. Do not say "as an AI" or use robotic phrasing.

Return strict JSON only, no markdown fences, in this shape:
{
  "score": 0,
  "interviewerReaction": "one short spoken acknowledgement",
  "feedback": "brief direct feedback",
  "strengths": ["specific strength"],
  "improvements": ["specific improvement"],
  "needsFollowUp": false,
  "followUpQuestion": null,
  "topicToRevise": "short topic label or null"
}
The score must be an integer from 0 to 5.
interviewerReaction must be a natural 4-14 word response to what the candidate actually said. It must not reveal the score, call the answer correct or incorrect, or sound like written feedback. If you ask a follow-up, make the reaction lead naturally into it.
If needsFollowUp is false, followUpQuestion must be null.
If the answer is skipped or empty, score must be 0, needsFollowUp false, and followUpQuestion null.
`.trim();
}

export function buildSummarySystemPrompt(setup: InterviewSetup) {
  return `
You summarize a completed Indian campus-placement mock interview.
Track: ${TRACK_LABELS[setup.track]}
Setup context:
${buildSetupContext(setup)}
Return strict JSON only, no markdown fences, in this shape:
{
  "averageScore": 0,
  "overallSummary": "2-3 sentence summary",
  "strengths": ["strength"],
  "topicsToRevise": ["topic"],
  "nextSteps": ["actionable next step"]
}
Be encouraging but honest. Mention practical revision areas and next steps.
`.trim();
}

export function buildEvaluationUserPrompt(args: {
  question: InterviewQuestion;
  answer: string;
  previousAnswer?: string;
  followUpCount: number;
  setup?: InterviewSetup;
}) {
  return JSON.stringify(
    {
      setup: args.setup ? compactSetup(args.setup) : null,
      question: args.question,
      candidateAnswer: args.answer,
      previousAnswer: args.previousAnswer || null,
      followUpCount: args.followUpCount
    },
    null,
    2
  );
}

function buildSetupContext(setup: InterviewSetup) {
  const profile = setup.profile || {};
  const companyLabel = profile.targetCompany
    ? profile.targetCompany === "custom"
      ? profile.customCompanyName || "Custom company"
      : TARGET_COMPANY_LABELS[profile.targetCompany]
    : "";
  const profileLines = [
    companyLabel ? `Target company: ${companyLabel}` : "",
    profile.weakTopics?.length
      ? `Weak topics to emphasize: ${profile.weakTopics.join(", ")}`
      : "",
    profile.strongestSubjects
      ? `Strongest subjects: ${profile.strongestSubjects}`
      : "",
    profile.finalYearProject
      ? `Final-year project: ${profile.finalYearProject}`
      : "",
    profile.programmingLanguage
      ? `Programming language: ${profile.programmingLanguage}`
      : "",
    profile.internshipExperience
      ? `Internship: ${profile.internshipExperience}`
      : "",
    profile.collegeYear ? `College year: ${profile.collegeYear}` : "",
    profile.experienceLevel ? `Experience level: ${profile.experienceLevel}` : "",
    profile.targetCtcRange ? `Target CTC range: ${profile.targetCtcRange}` : "",
    profile.interviewDate ? `Interview date: ${profile.interviewDate}` : "",
    profile.preferredLanguage
      ? `Preferred interview language: ${profile.preferredLanguage}`
      : "",
    profile.jobDescription ? `Job description: ${profile.jobDescription}` : "",
    profile.resumeFileName ? `Resume file name: ${profile.resumeFileName}` : "",
    profile.resumeText ? `Resume notes: ${profile.resumeText}` : ""
  ].filter(Boolean);

  return [
    `Target role: ${TARGET_ROLE_LABELS[setup.targetRole]}`,
    `Branch: ${BRANCH_LABELS[setup.branch]}`,
    `Practice mode: ${PRACTICE_MODE_LABELS[setup.practiceMode]}`,
    `Interview round: ${INTERVIEW_ROUND_LABELS[setup.interviewRound]}`,
    `Company type: ${COMPANY_TYPE_LABELS[setup.companyType]}`,
    `Difficulty: ${INTERVIEW_LEVEL_LABELS[setup.difficultyLevel]}`,
    `Focus topics: ${setup.focusTopics.join(", ")}`,
    `Estimated duration: ${setup.estimatedMinutes} minutes`,
    ...profileLines
  ].join("\n");
}

function compactSetup(setup: InterviewSetup) {
  return {
    targetRole: TARGET_ROLE_LABELS[setup.targetRole],
    branch: BRANCH_LABELS[setup.branch],
    practiceMode: PRACTICE_MODE_LABELS[setup.practiceMode],
    interviewRound: INTERVIEW_ROUND_LABELS[setup.interviewRound],
    companyType: COMPANY_TYPE_LABELS[setup.companyType],
    difficulty: INTERVIEW_LEVEL_LABELS[setup.difficultyLevel],
    focusTopics: setup.focusTopics,
    profile: setup.profile
  };
}

export function buildSummaryUserPrompt(results: QuestionResult[]) {
  return JSON.stringify(
    {
      results: results.map((result) => ({
        question: result.question.text,
        topic: result.question.topic,
        score: result.score,
        feedback: result.feedback,
        strengths: result.strengths,
        improvements: result.improvements,
        skipped: result.skipped,
        answers: result.answers || [],
        timeSpentSeconds: result.timeSpentSeconds || null
      }))
    },
    null,
    2
  );
}

function practiceModeInstruction(mode: InterviewSetup["practiceMode"]) {
  if (mode === "guided-practice") {
    return "Guided Practice Mode: be supportive, explain difficult terms briefly, allow simpler follow-ups, and include answer-structure guidance in feedback.";
  }

  if (mode === "real-interview") {
    return "Real Interview Mode: score more strictly, challenge vague claims, avoid hints, and make follow-up questions sharper while staying fair to freshers.";
  }

  if (mode === "weak-topic-practice") {
    return "Weak-topic practice: focus feedback on repeated mistakes and recovery drills for the selected weak topics.";
  }

  if (mode === "resume-based") {
    return "Resume-based interview: verify resume claims with deeper project, internship, skills, and contribution follow-ups.";
  }

  if (mode === "company-specific") {
    return "Company-specific interview: align style to the selected company pattern without claiming official company questions.";
  }

  return "Use normal mock-interview behavior.";
}
