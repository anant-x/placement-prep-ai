"use client";

import { useEffect, useState } from "react";

const steps = [
  {
    role: "interviewer" as const,
    text: "Explain the difference between process and thread in operating systems."
  },
  {
    role: "candidate" as const,
    text: "A process is an independent program with its own memory space. Threads share memory within a process and are lighter to create."
  },
  {
    role: "interviewer" as const,
    text: "Good start. What problem can occur when multiple threads access shared data?"
  },
  {
    role: "system" as const,
    text: "Interview complete — Placement Readiness: 72/100"
  }
];

export function InterviewDemo() {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    const interval = setInterval(() => {
      setVisibleCount((current) => (current >= steps.length ? 1 : current + 1));
    }, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950 shadow-soft"
      aria-label="Mock interview demonstration"
    >
      <div className="flex flex-col gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-2 text-xs font-semibold uppercase text-white/58">
            Live mock interview
          </span>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-black text-emerald-100">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-300" />
          </span>
          AI listening
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-3 p-4 sm:p-6">
          {steps.slice(0, visibleCount).map((step, index) => (
            <div
              key={index}
              className={`animate-fade-in rounded-lg px-4 py-3 text-sm leading-6 ${
                step.role === "interviewer"
                  ? "mr-8 bg-white/8 text-white/82"
                  : step.role === "candidate"
                    ? "ml-8 border border-emerald-300/25 bg-emerald-300/10 text-emerald-50"
                    : "border border-amber-300/25 bg-amber-300/10 font-semibold text-amber-50"
              }`}
            >
              {step.role === "interviewer" ? (
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-white/46">
                  AI Interviewer
                </span>
              ) : null}
              {step.role === "candidate" ? (
                <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-emerald-200">
                  You
                </span>
              ) : null}
              {step.text}
            </div>
          ))}

          <div className="rounded-lg border border-dashed border-white/15 bg-white/[0.03] px-4 py-3">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300 [animation-delay:120ms]" />
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300 [animation-delay:240ms]" />
              <span className="ml-2 text-xs font-bold uppercase text-white/46">
                waiting for next answer
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3 text-sm text-white/52">
            Candidate answer box - practice mode keeps hints visible, real mode
            locks feedback until the end.
          </div>
        </div>

        <aside className="border-t border-white/10 bg-white/[0.03] p-4 sm:p-6 lg:border-l lg:border-t-0">
          <div className="grid grid-cols-2 gap-3">
            <Score label="Timer" value="08:42" />
            <Score label="Question" value="2/5" />
            <Score label="Technical" value={78} />
            <Score label="Follow-ups" value={69} />
          </div>
          <div className="mt-5 rounded-lg border border-emerald-300/20 bg-emerald-300/10 p-4">
            <p className="text-xs font-black uppercase text-emerald-100">
              Live readiness signal
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-emerald-400 to-amber-300" />
            </div>
            <p className="mt-3 text-sm leading-6 text-white/62">
              Strong definition. Add synchronization terms and an example to
              improve conceptual depth.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Score({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-3">
      <p className="text-lg font-black text-white">{value}</p>
      <p className="mt-1 text-xs font-bold uppercase text-white/46">{label}</p>
    </div>
  );
}
