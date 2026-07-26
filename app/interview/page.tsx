"use client";

import {
  ArrowLeft,
  CheckCircle2,
  CircleHelp,
  Clock3,
  Home,
  Loader2,
  Mic,
  MicOff,
  Send,
  SkipForward
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { CodingAnswerWorkspace } from "@/components/CodingAnswerWorkspace";
import { InterviewerPresence } from "@/components/InterviewerPresence";
import type {
  ClarifyQuestionResponse,
  EvaluateAnswerRequest,
  EvaluationResult,
  GetQuestionRequest,
  GetQuestionResponse,
  InterviewQuestion,
  InterviewSetup,
  QuestionResult,
  SessionSummary,
  SummarizeRequest,
  Track
} from "@/lib/types";
import {
  BRANCH_LABELS,
  COMPANY_TYPE_LABELS,
  INTERVIEW_LEVEL_LABELS,
  INTERVIEW_ROUND_LABELS,
  TARGET_COMPANY_LABELS,
  TARGET_ROLE_LABELS
} from "@/lib/types";

const storageKey = "placement-prep-ai:setup";
const skipAnswers = new Set(["skip", "pass", "i don't know", "i dont know", "idk"]);

type Phase =
  | "booting"
  | "loading_question"
  | "answering"
  | "clarifying"
  | "evaluating"
  | "summarizing"
  | "complete"
  | "error";

type ChatMessage = {
  id: string;
  role: "interviewer" | "candidate" | "system";
  text: string;
  score?: number;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  }
}

export default function InterviewPage() {
  const router = useRouter();
  const [setup, setSetup] = useState<InterviewSetup | null>(null);
  const [phase, setPhase] = useState<Phase>("booting");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(
    null
  );
  const [seenQuestionIds, setSeenQuestionIds] = useState<string[]>([]);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [answer, setAnswer] = useState("");
  const [codeAnswer, setCodeAnswer] = useState("");
  const [codeLanguage, setCodeLanguage] = useState("Java");
  const [followUpCount, setFollowUpCount] = useState(0);
  const [clarificationCount, setClarificationCount] = useState(0);
  const [answerTrail, setAnswerTrail] = useState<string[]>([]);
  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [error, setError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [speechError, setSpeechError] = useState("");
  const [requiresPlan, setRequiresPlan] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [questionStartedAt, setQuestionStartedAt] = useState(() => Date.now());
  const [questionElapsedSeconds, setQuestionElapsedSeconds] = useState(0);
  const hasBootstrapped = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceEnabledRef = useRef(false);
  const questionAudioRef = useRef<HTMLAudioElement | null>(null);
  const questionAudioUrlRef = useRef<string | null>(null);
  const questionSpeechAbortRef = useRef<AbortController | null>(null);
  const questionSpeechCacheRef = useRef<Map<string, Blob>>(new Map());
  const enhancedVoiceUnavailableRef = useRef(false);
  const conversationEndRef = useRef<HTMLDivElement | null>(null);
  const sessionIdRef = useRef(makeId());

  const currentQuestionNumber = setup
    ? Math.min(results.length + 1, setup.questionCount)
    : 1;
  const progressPercentage = setup
    ? Math.round((results.length / setup.questionCount) * 100)
    : 0;

  const averageSoFar = useMemo(() => {
    if (results.length === 0) {
      return "0.0";
    }

    const average =
      results.reduce((sum, result) => sum + result.score, 0) / results.length;
    return average.toFixed(1);
  }, [results]);

  const latestInterviewerQuestion = useMemo(() => {
    const latest = [...messages]
      .reverse()
      .find((message) => message.role === "interviewer");

    return latest?.text || currentQuestion?.text || "";
  }, [currentQuestion, messages]);

  const isCodingSession = Boolean(
    setup &&
      (currentQuestion?.track === "dsa" || setup.interviewRound === "coding")
  );
  const composedAnswer = useMemo(
    () =>
      buildSubmittedAnswer(answer, codeAnswer, codeLanguage, isCodingSession),
    [answer, codeAnswer, codeLanguage, isCodingSession]
  );
  const canSubmitAnswer = phase === "answering" && Boolean(composedAnswer.trim());
  const hidesLiveScores = Boolean(
    setup &&
      ["real-interview", "full-placement-simulation"].includes(
        setup.practiceMode
      )
  );

  const interviewerStatus = isListening
    ? "Listening to your answer"
    : isSpeakingQuestion
      ? "Asking the question"
      : phase === "evaluating"
        ? "Reviewing your answer"
        : phase === "clarifying"
          ? "Clarifying the question"
          : phase === "loading_question" || phase === "booting"
            ? "Preparing the next question"
            : phase === "summarizing"
              ? "Preparing your debrief"
              : phase === "error"
                ? "Session paused"
                : "Waiting for your response";

  const clearQuestionAudio = useCallback((expectedAudio?: HTMLAudioElement) => {
    if (expectedAudio && questionAudioRef.current !== expectedAudio) {
      return;
    }

    const activeAudio = questionAudioRef.current;
    if (activeAudio) {
      activeAudio.pause();
      activeAudio.removeAttribute("src");
      questionAudioRef.current = null;
    }

    if (questionAudioUrlRef.current) {
      URL.revokeObjectURL(questionAudioUrlRef.current);
      questionAudioUrlRef.current = null;
    }
  }, []);

  const stopQuestionVoice = useCallback(() => {
    questionSpeechAbortRef.current?.abort();
    questionSpeechAbortRef.current = null;
    clearQuestionAudio();

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setIsSpeakingQuestion(false);
  }, [clearQuestionAudio]);

  const playQuestionSpeech = useCallback(
    async (text: string, preferredLanguage?: string) => {
      if (typeof window === "undefined") {
        return;
      }

      stopQuestionVoice();
      setSpeechError("");

      const playFallbackVoice = () => {
        playBrowserQuestionSpeech({
          text,
          preferredLanguage,
          onStart: () => setIsSpeakingQuestion(true),
          onEnd: () => setIsSpeakingQuestion(false),
          onError: () => {
            setSpeechError(
              "Could not play the question aloud. You can read it on screen."
            );
            setIsSpeakingQuestion(false);
          }
        });
      };

      if (enhancedVoiceUnavailableRef.current) {
        playFallbackVoice();
        return;
      }

      const language = preferredLanguage?.toLowerCase().includes("hindi")
        ? "hindi"
        : "english";
      const cacheKey = `${language}:${text}`;
      const abortController = new AbortController();
      questionSpeechAbortRef.current = abortController;
      let receivedEnhancedAudio = false;

      try {
        let audioBlob = questionSpeechCacheRef.current.get(cacheKey);
        receivedEnhancedAudio = Boolean(audioBlob);
        if (!audioBlob) {
          const response = await fetch("/api/interview/speech", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ text, preferredLanguage: language }),
            signal: abortController.signal
          });

          if (!response.ok) {
            throw new Error("Enhanced question voice unavailable.");
          }

          audioBlob = await response.blob();
          if (!audioBlob.size) {
            throw new Error("Question voice returned empty audio.");
          }
          receivedEnhancedAudio = true;

          questionSpeechCacheRef.current.set(cacheKey, audioBlob);
          if (questionSpeechCacheRef.current.size > 12) {
            const oldestKey = questionSpeechCacheRef.current.keys().next().value;
            if (oldestKey) {
              questionSpeechCacheRef.current.delete(oldestKey);
            }
          }
        }

        if (abortController.signal.aborted) {
          return;
        }

        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        questionAudioRef.current = audio;
        questionAudioUrlRef.current = audioUrl;
        audio.preload = "auto";
        audio.onplay = () => setIsSpeakingQuestion(true);
        audio.onended = () => {
          clearQuestionAudio(audio);
          setIsSpeakingQuestion(false);
        };
        audio.onerror = () => {
          clearQuestionAudio(audio);
          setIsSpeakingQuestion(false);
          setSpeechError(
            "Could not play the question aloud. You can read it on screen."
          );
        };

        await audio.play();
      } catch (caught) {
        if (caught instanceof DOMException && caught.name === "AbortError") {
          return;
        }

        clearQuestionAudio();
        questionSpeechAbortRef.current = null;
        if (!receivedEnhancedAudio) {
          enhancedVoiceUnavailableRef.current = true;
        }
        playFallbackVoice();
      }
    },
    [clearQuestionAudio, stopQuestionVoice]
  );

  const finishSession = useCallback(async (activeSetup: InterviewSetup, finalResults: QuestionResult[]) => {
    setPhase("summarizing");
    setError("");

    const requestBody: SummarizeRequest = {
      action: "summarize",
      sessionId: sessionIdRef.current,
      setup: activeSetup,
      results: finalResults
    };

    try {
      const response = await fetch("/api/interview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error("Summary request failed.");
      }

      const data = (await response.json()) as SessionSummary;
      setSummary(data);
    } catch {
      setSummary(buildLocalSummary(finalResults));
      setError("");
    } finally {
      setPhase("complete");
    }
  }, []);

  const loadNextQuestion = useCallback(
    async (
      activeSetup: InterviewSetup,
      activeSeenIds: string[],
      previousResults: QuestionResult[] = []
    ) => {
      stopQuestionVoice();

      setPhase("loading_question");
      setCurrentQuestion(null);
      setAnswer("");
      setCodeAnswer("");
      setAnswerTrail([]);
      setFollowUpCount(0);
      setClarificationCount(0);
      setQuestionElapsedSeconds(0);
      setError("");
      setSpeechError("");
      setIsSpeakingQuestion(false);

      const requestBody: GetQuestionRequest = {
        action: "get_question",
        sessionId: sessionIdRef.current,
        track: selectQuestionTrack(activeSetup, previousResults.length),
        difficulty: activeSetup.difficulty,
        setup: activeSetup,
        seenQuestionIds: activeSeenIds,
        previousResults
      };

      try {
        const response = await fetch("/api/interview", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
          const failure = (await response.json().catch(() => ({}))) as { error?: string; code?: string };
          if (response.status === 402 || failure.code === "PLAN_REQUIRED") {
            setRequiresPlan(true);
            throw new Error(failure.error || "Choose a plan to continue practising.");
          }
          throw new Error(failure.error || "Question request failed.");
        }

        const data = (await response.json()) as GetQuestionResponse;
        setCurrentQuestion(data.question);
        setSeenQuestionIds((previous) =>
          Array.from(new Set([...previous, data.question.id]))
        );
        setMessages((previous) => [
          ...previous,
          {
            id: makeId(),
            role: "interviewer",
            text: data.question.text
          }
        ]);
        setQuestionStartedAt(Date.now());
        setPhase("answering");

        if (voiceEnabledRef.current) {
          window.setTimeout(() => {
            void playQuestionSpeech(
              data.question.text,
              activeSetup.profile.preferredLanguage
            );
          }, 220);
        }
      } catch (caught) {
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load the next question. Please retry."
        );
        setPhase("error");
      }
    },
    [playQuestionSpeech, stopQuestionVoice]
  );

  useEffect(() => {
    if (hasBootstrapped.current) {
      return;
    }

    hasBootstrapped.current = true;

    if (typeof window === "undefined") {
      return;
    }

    const rawSetup = window.sessionStorage.getItem(storageKey);

    if (!rawSetup) {
      setError("No active interview setup was found.");
      setPhase("error");
      return;
    }

    try {
      const parsed = JSON.parse(rawSetup) as InterviewSetup;

      if (!isValidSetup(parsed)) {
        throw new Error("Invalid setup.");
      }

      const savedVoicePreference = window.localStorage.getItem(
        "placement-prep-ai:interviewer-voice"
      );
      const shouldEnableVoice = savedVoicePreference === "on";

      voiceEnabledRef.current = shouldEnableVoice;
      setVoiceEnabled(shouldEnableVoice);
      setCodeLanguage(parsed.profile.programmingLanguage || "Java");
      setSetup(parsed);
      setMessages([
        {
          id: makeId(),
          role: "interviewer",
          text: buildOpeningMessage(parsed)
        }
      ]);
      void loadNextQuestion(parsed, []);
    } catch {
      setError("The saved interview setup is invalid. Please start again.");
      setPhase("error");
    }
  }, [loadNextQuestion]);

  useEffect(() => {
    const speechCache = questionSpeechCacheRef.current;

    return () => {
      recognitionRef.current?.stop();
      stopQuestionVoice();
      speechCache.clear();
    };
  }, [stopQuestionVoice]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    if (phase !== "answering") {
      return;
    }

    const updateElapsed = () => {
      setQuestionElapsedSeconds(
        Math.max(0, Math.floor((Date.now() - questionStartedAt) / 1000))
      );
    };
    const intervalId = window.setInterval(updateElapsed, 1000);
    updateElapsed();

    return () => window.clearInterval(intervalId);
  }, [phase, questionStartedAt]);

  useEffect(() => {
    conversationEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  }, [messages, phase]);

  async function submitAnswer(overrideAnswer?: string) {
    if (!setup || !currentQuestion || phase !== "answering") {
      return;
    }

    stopQuestionVoice();
    recognitionRef.current?.stop();
    setIsListening(false);
    const submittedAnswer = (overrideAnswer ?? composedAnswer).trim();

    if (isSkippedAnswer(submittedAnswer)) {
      const skippedResult = skippedEvaluation(
        currentQuestion,
        followUpCount,
        Math.max(1, Math.floor((Date.now() - questionStartedAt) / 1000))
      );
      const finalResults = [...results, skippedResult];

      setMessages((previous) => [
        ...previous,
        {
          id: makeId(),
          role: "candidate",
          text: "Skipped"
        },
        {
          id: makeId(),
          role: "interviewer",
          text: "No problem. We will leave that one and move forward."
        }
      ]);

      setResults(finalResults);

      if (finalResults.length >= setup.questionCount) {
        await finishSession(setup, finalResults);
      } else {
        await loadNextQuestion(
          setup,
          Array.from(new Set([...seenQuestionIds, currentQuestion.id])),
          finalResults
        );
      }

      return;
    }

    const currentFollowUpCount = followUpCount;
    const nextAnswerTrail = [...answerTrail, submittedAnswer];
    setMessages((previous) => [
      ...previous,
      {
        id: makeId(),
        role: "candidate",
        text: submittedAnswer
      }
    ]);
    setPhase("evaluating");
    setError("");

    const requestBody: EvaluateAnswerRequest = {
      action: "evaluate_answer",
      sessionId: sessionIdRef.current,
      track: currentQuestion.track,
      difficulty: setup.difficulty,
      setup,
      question: currentQuestion,
      answer: submittedAnswer,
      previousAnswer: answerTrail.join("\n\n"),
      followUpCount: currentFollowUpCount
    };

    try {
      const response = await fetch("/api/interview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error("Evaluation request failed.");
      }

      const evaluation = enforceFollowUpLimit(
        (await response.json()) as EvaluationResult,
        currentFollowUpCount
      );
      const shouldAskFollowUp =
        evaluation.needsFollowUp &&
        currentFollowUpCount < 1 &&
        Boolean(evaluation.followUpQuestion);
      const showLiveFeedback = ![
        "real-interview",
        "full-placement-simulation"
      ].includes(setup.practiceMode);

      setAnswerTrail(nextAnswerTrail);
      setMessages((previous) => [
        ...previous,
        {
          id: makeId(),
          role: "interviewer",
          text: evaluation.interviewerReaction
        },
        ...(shouldAskFollowUp
          ? [
              {
                id: makeId(),
                role: "interviewer" as const,
                text: evaluation.followUpQuestion || ""
              }
            ]
          : showLiveFeedback
            ? [
                {
                  id: makeId(),
                  role: "system" as const,
                  text: evaluation.feedback,
                  score: evaluation.score
                }
              ]
            : [])
      ]);

      if (shouldAskFollowUp) {
        setFollowUpCount(currentFollowUpCount + 1);
        setAnswer("");
        setCodeAnswer("");
        setPhase("answering");

        if (voiceEnabledRef.current && evaluation.followUpQuestion) {
          window.setTimeout(() => {
            void playQuestionSpeech(
              evaluation.followUpQuestion || "",
              setup.profile.preferredLanguage
            );
          }, 220);
        }
        return;
      }

      const finalResults = [
        ...results,
        toQuestionResult(
          currentQuestion,
          evaluation,
          false,
          currentFollowUpCount,
          nextAnswerTrail,
          Math.max(1, Math.floor((Date.now() - questionStartedAt) / 1000))
        )
      ];
      setResults(finalResults);

      if (finalResults.length >= setup.questionCount) {
        await finishSession(setup, finalResults);
      } else {
        await loadNextQuestion(
          setup,
          Array.from(new Set([...seenQuestionIds, currentQuestion.id])),
          finalResults
        );
      }
    } catch {
      setError("Could not evaluate that answer. Please retry or skip.");
      setPhase("answering");
    }
  }

  function restart() {
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(storageKey);
    }

    router.push("/interview/setup");
  }

  async function requestClarification() {
    if (
      !setup ||
      !currentQuestion ||
      phase !== "answering" ||
      clarificationCount >= 1
    ) {
      return;
    }

    stopQuestionVoice();
    setPhase("clarifying");
    setError("");
    setMessages((previous) => [
      ...previous,
      {
        id: makeId(),
        role: "candidate",
        text: "Could you clarify what you would like me to cover?"
      }
    ]);

    try {
      const response = await fetch("/api/interview", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "clarify_question",
          sessionId: sessionIdRef.current,
          setup,
          question: currentQuestion,
          clarificationCount
        })
      });

      if (!response.ok) {
        throw new Error("Clarification request failed.");
      }

      const data = (await response.json()) as ClarifyQuestionResponse;
      setClarificationCount((current) => current + 1);
      setMessages((previous) => [
        ...previous,
        {
          id: makeId(),
          role: "interviewer",
          text: data.clarification
        }
      ]);
      setPhase("answering");

      if (voiceEnabledRef.current) {
        void playQuestionSpeech(
          data.clarification,
          setup.profile.preferredLanguage
        );
      }
    } catch {
      setError("The clarification was unavailable. You can continue answering.");
      setPhase("answering");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitAnswer();
  }

  function toggleVoiceAnswer() {
    if (phase !== "answering") {
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognitionCtor =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : undefined;

    if (!SpeechRecognitionCtor) {
      setVoiceError("Voice answers need a browser with speech recognition support.");
      return;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = setup?.profile.preferredLanguage?.toLowerCase().includes("hindi")
      ? "hi-IN"
      : "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;
    setVoiceError("");
    setIsListening(true);

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || "")
        .join(" ")
        .trim();

      setAnswer(transcript);
    };
    recognition.onerror = () => {
      setVoiceError("Could not capture voice clearly. You can keep typing.");
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    try {
      recognition.start();
    } catch {
      setVoiceError("Could not start voice capture. You can keep typing.");
      setIsListening(false);
    }
  }

  function speakCurrentQuestion() {
    if (phase !== "answering" || !latestInterviewerQuestion) {
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    if (isSpeakingQuestion) {
      stopQuestionVoice();
      return;
    }

    setSpeechError("");
    void playQuestionSpeech(
      latestInterviewerQuestion,
      setup?.profile.preferredLanguage
    );
  }

  function toggleInterviewerVoice() {
    const nextValue = !voiceEnabled;
    setVoiceEnabled(nextValue);
    voiceEnabledRef.current = nextValue;

    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        "placement-prep-ai:interviewer-voice",
        nextValue ? "on" : "off"
      );
    }

    if (nextValue) {
      speakCurrentQuestion();
    } else {
      stopQuestionVoice();
    }
  }

  if (phase === "complete" && setup && summary) {
    return (
      <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <button
            type="button"
            onClick={restart}
            className="mb-5 inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Home aria-hidden="true" size={17} />
            Setup
          </button>

          <section className="rounded-lg border border-white/70 bg-white/88 p-5 shadow-soft backdrop-blur sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
                  Session Summary
                </p>
                <h1 className="mt-2 text-3xl font-bold tracking-normal text-slate-950">
                  {TARGET_ROLE_LABELS[setup.targetRole]} /{" "}
                  {INTERVIEW_ROUND_LABELS[setup.interviewRound]}
                </h1>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-slate-600">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">
                    {BRANCH_LABELS[setup.branch]}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">
                    {COMPANY_TYPE_LABELS[setup.companyType]}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">
                    {INTERVIEW_LEVEL_LABELS[setup.difficultyLevel]}
                  </span>
                </div>
                <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
                  {summary.overallSummary}
                </p>
                {error ? (
                  <p className="mt-3 text-sm font-medium text-amber-700">{error}</p>
                ) : null}
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-5 py-4 text-center">
                <p className="text-sm font-semibold text-slate-500">Average</p>
                <p className="mt-1 text-4xl font-bold text-slate-950">
                  {summary.averageScore.toFixed(1)}
                </p>
                <p className="text-sm text-slate-500">out of 5</p>
              </div>
            </div>

            <div className="mt-7 grid gap-4 lg:grid-cols-3">
              <SummaryList title="Strengths" items={summary.strengths} tone="green" />
              <SummaryList
                title="Topics to revise"
                items={summary.topicsToRevise}
                tone="amber"
              />
              <SummaryList title="Next steps" items={summary.nextSteps} tone="blue" />
            </div>

            <div className="mt-7 space-y-3">
              <h2 className="text-xl font-black text-slate-950">Question debrief</h2>
              {results.map((result, index) => (
                <QuestionReview
                  key={result.question.id}
                  result={result}
                  index={index}
                />
              ))}
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-5xl flex-col gap-4">
        <header className="rounded-lg border border-white/70 bg-white/88 p-4 shadow-soft backdrop-blur">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 w-full">
              <button
                type="button"
                onClick={restart}
                className="mb-3 inline-flex h-9 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowLeft aria-hidden="true" size={16} />
                Setup
              </button>
              <h1 className="text-2xl font-bold tracking-normal text-slate-950">
                {setup ? TARGET_ROLE_LABELS[setup.targetRole] : "Interview"}
              </h1>
              {setup ? (
                <div className="mt-2 flex flex-wrap gap-2 text-xs font-bold text-slate-600">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">
                    {INTERVIEW_ROUND_LABELS[setup.interviewRound]}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">
                    {COMPANY_TYPE_LABELS[setup.companyType]}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2.5 py-1">
                    {INTERVIEW_LEVEL_LABELS[setup.difficultyLevel]}
                  </span>
                </div>
              ) : (
                <p className="mt-1 text-sm text-slate-600">Loading</p>
              )}
              {setup ? (
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {BRANCH_LABELS[setup.branch]} topics: {setup.focusTopics.join(", ")}
                </p>
              ) : null}
            </div>
            <div className="w-full sm:min-w-56 sm:w-auto">
              <div className="flex items-center justify-between text-sm font-semibold text-slate-700">
                <span>
                  Question {currentQuestionNumber} of {setup?.questionCount ?? "-"}
                </span>
                <span>{hidesLiveScores ? "Score after session" : `${averageSoFar}/5 avg`}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </div>
        </header>

        <section className="grid flex-1 overflow-hidden rounded-lg border border-white/70 bg-white/88 shadow-soft backdrop-blur lg:grid-cols-[15.5rem_minmax(0,1fr)]">
          <InterviewerPresence
            status={interviewerStatus}
            elapsedSeconds={questionElapsedSeconds}
            isListening={isListening}
            isSpeaking={isSpeakingQuestion}
            voiceEnabled={voiceEnabled}
            canReplay={phase === "answering" && Boolean(latestInterviewerQuestion)}
            onToggleVoice={toggleInterviewerVoice}
            onReplayQuestion={speakCurrentQuestion}
          />
          <div className="flex min-h-[38rem] min-w-0 flex-col lg:min-h-[42rem]">
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.length === 0 && phase !== "error" ? (
              <StatusLine text="Preparing your first question..." />
            ) : null}

            {messages.map((message) => (
              <ChatBubble key={message.id} message={message} />
            ))}

            {phase === "loading_question" ? (
              <StatusLine text="Asha is choosing the next question" />
            ) : null}
            {phase === "evaluating" ? (
              <StatusLine text="Asha is reviewing your response" />
            ) : null}
            {phase === "clarifying" ? (
              <StatusLine text="Asha is clarifying the question" />
            ) : null}
            {phase === "summarizing" ? (
              <StatusLine text="Preparing your summary..." />
            ) : null}
            {phase === "error" ? (
              <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
                {error}
                <div className="mt-3 flex gap-2">
                  {setup && !requiresPlan ? (
                    <button
                      type="button"
                      onClick={() => void loadNextQuestion(setup, seenQuestionIds)}
                      className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-white hover:bg-red-800"
                    >
                      Retry
                    </button>
                  ) : null}
                  {requiresPlan ? (
                    <Link href="/pricing" className="rounded-lg bg-red-700 px-3 py-2 font-semibold text-white">
                      View plans
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={restart}
                    className="rounded-lg border border-red-300 bg-white px-3 py-2 font-semibold text-red-800 hover:bg-red-100"
                  >
                    Start again
                  </button>
                </div>
              </div>
            ) : null}
            <div ref={conversationEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-slate-50 p-3 sm:p-4"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleVoiceAnswer}
                disabled={phase !== "answering"}
                className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-55 ${
                  isListening
                    ? "bg-rose-600 text-white hover:bg-rose-700"
                    : "border border-slate-300 bg-white text-slate-800 hover:border-slate-500"
                }`}
              >
                {isListening ? (
                  <MicOff aria-hidden="true" size={17} />
                ) : (
                  <Mic aria-hidden="true" size={17} />
                )}
                {isListening ? "Stop listening" : "Answer by voice"}
              </button>
              <button
                type="button"
                onClick={() => void requestClarification()}
                disabled={phase !== "answering" || clarificationCount >= 1}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-slate-800 transition hover:border-slate-500 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <CircleHelp aria-hidden="true" size={17} />
                {clarificationCount >= 1 ? "Clarified" : "Ask to clarify"}
              </button>
              <div className="ml-auto flex items-center gap-2 text-xs font-bold text-slate-500">
                <Clock3 aria-hidden="true" size={15} />
                {formatDuration(questionElapsedSeconds)}
              </div>
            </div>

            {isCodingSession ? (
              <CodingAnswerWorkspace
                approach={answer}
                code={codeAnswer}
                language={codeLanguage}
                disabled={phase !== "answering"}
                onApproachChange={setAnswer}
                onCodeChange={setCodeAnswer}
                onLanguageChange={setCodeLanguage}
              />
            ) : (
              <>
                <label htmlFor="answer" className="sr-only">
                  Answer
                </label>
                <textarea
                  id="answer"
                  value={answer}
                  onChange={(event) => setAnswer(event.target.value)}
                  disabled={phase !== "answering"}
                  rows={5}
                  className="min-h-36 w-full resize-y rounded-lg border border-slate-300 bg-white p-3 text-sm leading-6 text-slate-950 shadow-sm disabled:cursor-not-allowed disabled:bg-slate-100"
                  placeholder={
                    isListening
                      ? "Listening..."
                      : phase === "answering"
                        ? "Answer as you would in the actual interview..."
                        : "Please wait..."
                  }
                />
              </>
            )}

            {voiceError || speechError || error ? (
              <p className="mt-2 text-xs font-semibold text-amber-700">
                {voiceError || speechError || error}
              </p>
            ) : null}

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold text-slate-500">
                {wordCount(composedAnswer)} words
                {followUpCount ? ` / Follow-up ${followUpCount} of 1` : ""}
              </p>
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => void submitAnswer("skip")}
                  disabled={phase !== "answering"}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <SkipForward aria-hidden="true" size={17} />
                  Skip
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitAnswer}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <Send aria-hidden="true" size={17} />
                  Submit answer
                </button>
              </div>
            </div>
          </form>
          </div>
        </section>
      </div>
    </main>
  );
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isCandidate = message.role === "candidate";
  const isSystem = message.role === "system";

  return (
    <div
      className={`flex items-end gap-2 ${isCandidate ? "justify-end" : "justify-start"}`}
    >
      {!isCandidate && !isSystem ? (
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-[11px] font-black text-slate-950">
          AS
        </div>
      ) : null}
      <div
        className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-6 sm:max-w-[78%] ${
          isCandidate
            ? "bg-slate-950 text-white"
            : isSystem
              ? "ml-10 border border-blue-200 bg-blue-50 text-slate-900"
              : "border border-slate-200 bg-white text-slate-900"
        }`}
      >
        {isSystem && typeof message.score === "number" ? (
          <div className="mb-2 inline-flex items-center gap-2 text-xs font-black uppercase text-blue-800">
            <CheckCircle2 aria-hidden="true" size={14} />
            Coach note / {message.score}/5
          </div>
        ) : null}
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
      </div>
    </div>
  );
}

function StatusLine({ text }: { text: string }) {
  return (
    <div className="ml-10 flex max-w-sm items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600">
      <Loader2 aria-hidden="true" size={16} className="animate-spin text-emerald-600" />
      {text}
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className="h-1 w-1 animate-pulse rounded-full bg-slate-400"
            style={{ animationDelay: `${index * 120}ms` }}
          />
        ))}
      </span>
    </div>
  );
}

function SummaryList({
  title,
  items,
  tone
}: {
  title: string;
  items: string[];
  tone: "green" | "amber" | "blue";
}) {
  const toneClass =
    tone === "green"
      ? "border-emerald-200 bg-emerald-50"
      : tone === "amber"
        ? "border-amber-200 bg-amber-50"
        : "border-blue-200 bg-blue-50";

  return (
    <div className={`rounded-lg border p-4 ${toneClass}`}>
      <h2 className="text-base font-bold text-slate-950">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
        {items.map((item) => (
          <li key={item}>- {item}</li>
        ))}
      </ul>
    </div>
  );
}

function QuestionReview({
  result,
  index
}: {
  result: QuestionResult;
  index: number;
}) {
  return (
    <details className="group rounded-lg border border-slate-200 bg-white">
      <summary className="flex cursor-pointer list-none items-start justify-between gap-4 p-4">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase text-emerald-700">
            Question {index + 1} / {result.question.topic}
          </p>
          <p className="mt-1 line-clamp-2 text-sm font-bold leading-6 text-slate-900">
            {result.question.text}
          </p>
          {typeof result.timeSpentSeconds === "number" ? (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <Clock3 aria-hidden="true" size={14} />
              {formatDuration(result.timeSpentSeconds)}
            </p>
          ) : null}
        </div>
        <span className="shrink-0 rounded-md bg-slate-950 px-2.5 py-1 text-sm font-black text-white">
          {result.score}/5
        </span>
      </summary>
      <div className="grid gap-4 border-t border-slate-200 p-4 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-black text-slate-950">Interviewer feedback</h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">{result.feedback}</p>
          {result.improvements.length ? (
            <ul className="mt-3 space-y-1 text-sm leading-6 text-slate-600">
              {result.improvements.map((item) => (
                <li key={item}>- {item}</li>
              ))}
            </ul>
          ) : null}
        </div>
        <div>
          <h3 className="text-sm font-black text-slate-950">Your response</h3>
          <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md bg-slate-950 p-3 font-mono text-xs leading-5 text-slate-200">
            {result.answers?.join("\n\nFollow-up:\n") || "No answer recorded."}
          </pre>
        </div>
      </div>
    </details>
  );
}

function enforceFollowUpLimit(
  evaluation: EvaluationResult,
  followUpCount: number
): EvaluationResult {
  if (followUpCount < 1) {
    return evaluation;
  }

  return {
    ...evaluation,
    needsFollowUp: false,
    followUpQuestion: null
  };
}

function toQuestionResult(
  question: InterviewQuestion,
  evaluation: EvaluationResult,
  skipped: boolean,
  followUpCount: number,
  answers: string[],
  timeSpentSeconds: number
): QuestionResult {
  return {
    question,
    score: evaluation.score,
    feedback:
      answers.length > 1
        ? `${evaluation.feedback} Follow-up answered.`
        : evaluation.feedback,
    strengths: evaluation.strengths,
    improvements: evaluation.improvements,
    topicToRevise: evaluation.topicToRevise,
    skipped,
    followUpCount,
    answers,
    timeSpentSeconds
  };
}

function skippedEvaluation(
  question: InterviewQuestion,
  followUpCount: number,
  timeSpentSeconds = 0
): QuestionResult {
  return {
    question,
    score: 0,
    feedback: "Skipped. Revisit this topic and try a short answer later.",
    strengths: [],
    improvements: ["Attempt a basic answer before moving to advanced practice."],
    topicToRevise: question.topic,
    skipped: true,
    followUpCount,
    answers: [],
    timeSpentSeconds
  };
}

function isSkippedAnswer(value: string) {
  const normalized = value.trim().toLowerCase();
  return !normalized || skipAnswers.has(normalized);
}

function isValidSetup(value: unknown): value is InterviewSetup {
  if (!value || typeof value !== "object") {
    return false;
  }

  const setup = value as InterviewSetup;

  return (
    [
      "software-developer",
      "data-analyst",
      "data-scientist",
      "frontend-developer",
      "backend-developer",
      "qa-engineer",
      "support-engineer",
      "devops-engineer",
      "core-engineer"
    ].includes(setup.targetRole) &&
    ["cse-it", "ece", "eee", "mechanical", "civil", "other"].includes(
      setup.branch
    ) &&
    [
      "full-mock",
      "technical",
      "hr",
      "resume-projects",
      "coding",
      "aptitude",
      "oop",
      "dbms",
      "operating-systems",
      "computer-networks",
      "sql",
      "managerial"
    ].includes(setup.interviewRound) &&
    ["service", "product", "startup", "company-specific", "core"].includes(
      setup.companyType
    ) &&
    ["beginner", "intermediate", "advanced"].includes(setup.difficultyLevel) &&
    [
      "guided-practice",
      "real-interview",
      "quick-practice",
      "weak-topic-practice",
      "resume-based",
      "company-specific",
      "full-placement-simulation"
    ].includes(setup.practiceMode) &&
    Array.isArray(setup.focusTopics) &&
    ["dsa", "cs-fundamentals", "hr-behavioral"].includes(setup.track) &&
    ["service", "product"].includes(setup.difficulty) &&
    [3, 5, 10].includes(setup.questionCount)
  );
}

function makeId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function buildLocalSummary(results: QuestionResult[]): SessionSummary {
  if (results.length === 0) {
    return {
      averageScore: 0,
      overallSummary: "No completed answers were available for summary.",
      strengths: ["You opened the practice session."],
      topicsToRevise: ["Interview rhythm"],
      nextSteps: ["Start a fresh 3-question session."]
    };
  }

  const averageScore = Number(
    (
      results.reduce((sum, result) => sum + result.score, 0) / results.length
    ).toFixed(1)
  );
  const topics = Array.from(
    new Set(
      results
        .filter((result) => result.score <= 3 || result.skipped)
        .map((result) => result.topicToRevise || result.question.topic)
    )
  ).slice(0, 5);

  return {
    averageScore,
    overallSummary:
      "You completed the mock interview. Use the score table and revision topics to tighten your next attempt.",
    strengths: ["You completed the session and captured measurable scores."],
    topicsToRevise: topics.length ? topics : ["Answer depth", "Examples"],
    nextSteps: [
      "Revise one weak topic.",
      "Answer out loud with a timer.",
      "Run another short session."
    ]
  };
}

function buildOpeningMessage(setup: InterviewSetup) {
  const company = setup.profile.targetCompany
    ? setup.profile.targetCompany === "custom"
      ? setup.profile.customCompanyName || "your target company"
      : TARGET_COMPANY_LABELS[setup.profile.targetCompany]
    : "your target company";

  return `Hi, I am Asha. I will be your interviewer for this ${
    INTERVIEW_ROUND_LABELS[setup.interviewRound].toLowerCase()
  } for a ${TARGET_ROLE_LABELS[setup.targetRole]} role targeting ${company}. I may ask a follow-up if I want to understand your reasoning better. Take a breath, and let us begin.`;
}

function selectQuestionTrack(
  setup: InterviewSetup,
  completedQuestionCount: number
): Track {
  if (setup.interviewRound === "coding") {
    return "dsa";
  }

  if (
    ["hr", "resume-projects", "managerial"].includes(setup.interviewRound)
  ) {
    return "hr-behavioral";
  }

  if (
    [
      "oop",
      "dbms",
      "operating-systems",
      "computer-networks",
      "sql",
      "aptitude"
    ].includes(setup.interviewRound)
  ) {
    return "cs-fundamentals";
  }

  if (
    setup.interviewRound === "full-mock" ||
    setup.practiceMode === "full-placement-simulation"
  ) {
    const fullMockSequence: Track[] = [
      "dsa",
      "cs-fundamentals",
      "hr-behavioral",
      "cs-fundamentals",
      "dsa"
    ];
    return fullMockSequence[completedQuestionCount % fullMockSequence.length];
  }

  if (setup.interviewRound === "technical") {
    const technicalSequence: Track[] = [
      "dsa",
      "cs-fundamentals",
      "cs-fundamentals"
    ];
    return technicalSequence[completedQuestionCount % technicalSequence.length];
  }

  return setup.track;
}

function buildSubmittedAnswer(
  explanation: string,
  code: string,
  language: string,
  isCodingSession: boolean
) {
  if (!isCodingSession) {
    return explanation.trim();
  }

  return [
    explanation.trim() ? `Approach:\n${explanation.trim()}` : "",
    code.trim() ? `Solution (${language}):\n${code.trim()}` : ""
  ]
    .filter(Boolean)
    .join("\n\n");
}

function wordCount(value: string) {
  return value.trim() ? value.trim().split(/\s+/).length : 0;
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function playBrowserQuestionSpeech({
  text,
  preferredLanguage,
  onStart,
  onEnd,
  onError
}: {
  text: string;
  preferredLanguage?: string;
  onStart: () => void;
  onEnd: () => void;
  onError: () => void;
}) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onError();
    return;
  }

  const language = preferredLanguage?.toLowerCase().includes("hindi")
    ? "hi-IN"
    : "en-IN";
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice =
    voices.find((voice) => voice.lang === language) ||
    voices.find((voice) => voice.lang.startsWith(language.split("-")[0]));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.lang = language;
  utterance.rate = 0.94;
  utterance.pitch = 0.98;
  utterance.onstart = onStart;
  utterance.onend = onEnd;
  utterance.onerror = onError;

  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
