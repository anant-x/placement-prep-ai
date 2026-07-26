import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { InterviewEvidenceTimeline } from "@/components/InterviewEvidenceTimeline";
import { ReadinessRing } from "@/components/ReadinessRing";
import { ReadinessSignal } from "@/components/ReadinessSignal";
import { ReportActions } from "@/components/ReportActions";
import { Reveal } from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sample Placement Report",
  description:
    "See what a PrepSetu placement-readiness report looks like — detailed scores, per-question feedback and a seven-day improvement plan."
};

const dimensions = [
  { label: "Technical accuracy", score: 78 },
  { label: "Conceptual depth", score: 68 },
  { label: "Communication", score: 74 },
  { label: "Confidence", score: 72 },
  { label: "Problem-solving", score: 71 },
  { label: "Follow-up performance", score: 69 }
];
const overallScore = Math.round(
  dimensions.reduce((total, dimension) => total + dimension.score, 0) / dimensions.length
);

const questionFeedback = {
  question: "Explain the difference between process and thread.",
  answer:
    "A process is an independent program with its own memory space. Threads share memory within a process and are lighter to create.",
  score: 4,
  evidence: [
    "You correctly said a process has its own memory space.",
    "Your answer did not mention synchronization risk when threads share data.",
    "No concrete example was included before the follow-up."
  ],
  correct: ["Defined process as independent memory space", "Mentioned threads share memory"],
  missing: ["Did not mention context switching overhead", "No example of race conditions"],
  incorrect: [],
  keywords: ["Address space", "Context switching", "Shared memory", "Race condition", "Mutex"],
  betterStructure:
    "Define both → compare memory & creation cost → give one real-world example → mention synchronization.",
  idealAnswer:
    "A process is an isolated execution unit with its own address space, file descriptors and PID. A thread is a lightweight unit of execution within a process that shares the process memory. Processes are heavier to create; threads enable parallelism but require synchronization (mutexes, semaphores) to avoid race conditions when accessing shared data.",
  followUpScore: 3,
  revisionTopic: "Operating Systems — concurrency"
};

const peerBenchmark = {
  studentScore: overallScore,
  cohortAverage: 68,
  company: "TCS",
  role: "Software Developer",
  percentile: 64,
  cohortLabel: "illustrative sample cohort"
};

export default function SampleReportPage() {
  return (
    <main className="min-h-screen px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-700">
            Sample report
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
            This is what you receive after every mock
          </h1>
          <p className="mt-3 text-lg leading-8 text-slate-700">
            A detailed placement-readiness report — not a generic &ldquo;good
            answer&rdquo; message. This sample shows the level of feedback a
            complete report should provide.
          </p>
        </Reveal>

        <article className="rounded-xl border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur sm:p-8">
          <header className="border-b border-slate-200 pb-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_260px] lg:items-center">
              <div>
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
                  <ReadinessSignal barClassName="bg-emerald-600" />
                  Placement Readiness Report - Sample
                </p>
                <h2 className="mt-2 text-4xl font-bold text-slate-950">
                  Overall Placement Readiness:{" "}
                  <span className="text-emerald-600">
                    <AnimatedCounter value={overallScore} suffix="/100" />
                  </span>
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Software Developer &bull; Service-based &bull; Technical round
                </p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <ReportChip label="Hiring recommendation" value="Developing" />
                  <ReportChip label="Strongest skill" value="OOP clarity" />
                  <ReportChip label="Weakest skill" value="DSA optimisation" />
                </div>
              </div>
              <div className="rounded-lg bg-slate-950 p-5">
                <ReadinessRing score={overallScore} average={peerBenchmark.cohortAverage} />
              </div>
            </div>
          </header>

          <section className="mt-6">
            <h3 className="text-lg font-bold text-slate-950">Score breakdown</h3>
            <p className="mt-1 text-sm text-slate-600">
              The six dimension scores average to the {overallScore}/100 overall score shown above.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {dimensions.map((dim) => (
                <div key={dim.label} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium text-slate-700">{dim.label}</span>
                  <span className="font-bold text-slate-950">{dim.score}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
            <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-sm font-black uppercase text-emerald-700">
                  Peer benchmark
                </p>
                <h3 className="mt-2 text-2xl font-black text-slate-950">
                  Example: you scored {peerBenchmark.studentScore}; students
                  targeting {peerBenchmark.company} average{" "}
                  {peerBenchmark.cohortAverage}.
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-700">
                  Benchmark preview: {peerBenchmark.role} practice,{" "}
                  {peerBenchmark.cohortLabel}. This is sample data, not a public
                  rank or live cohort metric.
                </p>
              </div>
              <div className="grid gap-4">
                <BenchmarkBar label="You" value={peerBenchmark.studentScore} strong />
                <BenchmarkBar
                  label={`${peerBenchmark.company} target average`}
                  value={peerBenchmark.cohortAverage}
                />
                <div className="rounded-lg bg-white px-4 py-3 text-sm">
                  <span className="font-bold text-slate-600">Estimated percentile</span>
                  <span className="float-right font-black text-slate-950">
                    <AnimatedCounter value={peerBenchmark.percentile} suffix="th" />
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-8">
            <h3 className="text-lg font-bold text-slate-950">Question analysis</h3>
            <div className="mt-4 rounded-lg border border-slate-200 p-4">
              <p className="text-sm font-semibold text-slate-500">Question</p>
              <p className="mt-1 font-medium text-slate-900">{questionFeedback.question}</p>

              <p className="mt-4 text-sm font-semibold text-slate-500">Your answer</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{questionFeedback.answer}</p>

              <p className="mt-4 text-sm font-semibold text-slate-500">
                Score: {questionFeedback.score}/5
              </p>

              <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-semibold text-slate-950">
                  Evidence behind the score
                </p>
                <ul className="mt-2 list-inside list-disc text-sm leading-6 text-slate-700">
                  {questionFeedback.evidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <FeedbackList title="What was correct" items={questionFeedback.correct} positive />
                <FeedbackList title="What was missing" items={questionFeedback.missing} />
              </div>

              <p className="mt-4 text-sm font-semibold text-slate-500">Better answer structure</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {questionFeedback.betterStructure}
              </p>

              <p className="mt-4 text-sm font-semibold text-slate-500">Ideal answer</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {questionFeedback.idealAnswer}
              </p>

              <p className="mt-4 text-sm font-semibold text-slate-500">
                Important keywords
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {questionFeedback.keywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    {keyword}
                  </span>
                ))}
              </div>

              <p className="mt-4 text-sm font-semibold text-slate-500">
                Follow-up performance: {questionFeedback.followUpScore}/5
              </p>
              <p className="mt-1 text-sm text-emerald-700">
                Recommended revision: {questionFeedback.revisionTopic}
              </p>
            </div>
          </section>

          <section className="mt-8">
            <InterviewEvidenceTimeline />
          </section>

          <section className="mt-8 grid gap-6 sm:grid-cols-2">
            <div>
              <h3 className="font-bold text-slate-950">Top strengths</h3>
              <ul className="mt-2 list-inside list-disc text-sm leading-7 text-slate-700">
                <li>Clear communication style</li>
                <li>Good grasp of OOP fundamentals</li>
                <li>Confident project explanations</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-slate-950">Top weaknesses</h3>
              <ul className="mt-2 list-inside list-disc text-sm leading-7 text-slate-700">
                <li>DBMS normalization depth</li>
                <li>DSA time-complexity analysis</li>
                <li>Follow-up handling under pressure</li>
              </ul>
            </div>
          </section>

          <section className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <h3 className="font-bold text-slate-950">Seven-day improvement plan</h3>
            <ol className="mt-2 list-inside list-decimal text-sm leading-7 text-slate-700">
              <li>Day 1–2: Revise DBMS normalization with 10 practice questions</li>
              <li>Day 3–4: Solve 5 medium DSA problems with complexity analysis</li>
              <li>Day 5: Mock HR round focusing on &ldquo;tell me about yourself&rdquo;</li>
              <li>Day 6: Retry OS concurrency questions from this report</li>
              <li>Day 7: Full 5-question technical mock</li>
            </ol>
          </section>

          <section className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4">
            <h3 className="font-bold text-slate-950">
              Top three actions before the next attempt
            </h3>
            <ul className="mt-2 list-inside list-disc text-sm leading-7 text-slate-700">
              <li>Retry one OS concurrency answer with a race-condition example.</li>
              <li>Write time and space complexity for five DSA problems.</li>
              <li>Record a one-minute project explanation and remove vague phrases.</li>
            </ul>
          </section>

          <div className="mt-8">
            <ReportActions />
          </div>
        </article>

        <div className="mt-10 text-center">
          <Link
            href="/interview/setup"
            className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Start Your Mock
            <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </main>
  );
}

function ReportChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-1 font-bold text-slate-950">{value}</p>
    </div>
  );
}

function BenchmarkBar({
  label,
  value,
  strong
}: {
  label: string;
  value: number;
  strong?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-bold text-slate-700">{label}</span>
        <span className="font-black text-slate-950">{value}</span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-white">
        <div
          className={`h-full rounded-full ${
            strong ? "bg-emerald-600" : "bg-amber-400"
          }`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function FeedbackList({
  title,
  items,
  positive
}: {
  title: string;
  items: string[];
  positive?: boolean;
}) {
  return (
    <div>
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <ul className="mt-1 list-inside list-disc text-sm leading-6 text-slate-700">
        {items.map((item) => (
          <li key={item} className={positive ? "text-emerald-800" : undefined}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
