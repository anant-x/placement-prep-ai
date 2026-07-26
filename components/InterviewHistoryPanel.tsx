"use client";

import { BarChart3, ChevronDown, Clock3, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { SessionLogEntry } from "@/lib/types";
import { INTERVIEW_ROUND_LABELS, TARGET_ROLE_LABELS } from "@/lib/types";

export function InterviewHistoryPanel() {
  const [sessions, setSessions] = useState<SessionLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/student/history", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const data = (await response.json()) as { sessions?: SessionLogEntry[]; error?: string };
        if (!response.ok) throw new Error(data.error || "Could not load history.");
        setSessions(data.sessions || []);
      })
      .catch((caught) => {
        if (!controller.signal.aborted) setError(caught instanceof Error ? caught.message : "Could not load history.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <p className="inline-flex items-center gap-2 text-sm font-black uppercase text-emerald-700"><BarChart3 size={18} /> Interview history</p>
      <h2 className="mt-2 text-2xl font-black text-slate-950">Completed mocks saved to your account</h2>
      {loading ? <p className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-slate-500"><Loader2 size={17} className="animate-spin" /> Loading history...</p> : null}
      {error ? <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-900">{error}</p> : null}
      {!loading && !error && sessions.length === 0 ? <p className="mt-5 text-sm leading-7 text-slate-600">Complete your diagnostic mock to create the first history entry.</p> : null}
      <div className="mt-5 grid gap-3">
        {sessions.map((session) => (
          <details key={session.id} className="rounded-lg border border-slate-200 bg-slate-50">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="font-black text-slate-950">{session.interviewRound ? INTERVIEW_ROUND_LABELS[session.interviewRound] : "Mock interview"}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{session.targetRole ? TARGET_ROLE_LABELS[session.targetRole] : "Placement role"} · {formatDate(session.timestamp)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3"><span className="rounded-lg bg-slate-950 px-3 py-1 text-sm font-black text-white">{Math.round(session.averageScore * 20)}/100</span><ChevronDown size={17} /></div>
            </summary>
            <div className="border-t border-slate-200 p-4">
              <div className="grid gap-3">
                {session.questionsAsked.map((question) => (
                  <div key={question.id} className="rounded-lg bg-white p-3 text-sm">
                    <div className="flex items-start justify-between gap-3"><p className="font-bold text-slate-950">{question.text}</p><span className="shrink-0 font-black text-emerald-700">{question.score}/5</span></div>
                    <p className="mt-1 text-xs font-semibold text-slate-500">{question.topic}{question.timeSpentSeconds ? ` · ${formatDuration(question.timeSpentSeconds)}` : ""}</p>
                    {question.answer ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600"><strong>Your answer:</strong> {question.answer}</p> : null}
                  </div>
                ))}
              </div>
            </div>
          </details>
        ))}
      </div>
    </article>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function formatDuration(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
