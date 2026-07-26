import { Clock3, MessageSquare } from "lucide-react";

const evidenceMoments = [
  {
    time: "00:18",
    label: "Strong definition",
    speaker: "Candidate",
    text: "A process has its own memory space. Threads share memory within a process.",
    note: "Clear start; add an example before the interviewer asks."
  },
  {
    time: "01:04",
    label: "Missed risk",
    speaker: "Interviewer",
    text: "What can go wrong when multiple threads access the same data?",
    note: "The answer needed to name a race condition and a synchronization mechanism."
  },
  {
    time: "01:42",
    label: "Partial recovery",
    speaker: "Candidate",
    text: "Shared data can become inconsistent if two threads update it together.",
    note: "The idea is right, but mutexes or semaphores would show stronger depth."
  }
] as const;

export function InterviewEvidenceTimeline() {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <p className="text-sm font-black uppercase text-emerald-700">Transcript evidence</p>
      <h3 className="mt-1 text-2xl font-black text-slate-950">The exact answer moments behind this sample score</h3>
      <p className="mt-2 text-sm leading-7 text-slate-600">
        This is an illustrative transcript timeline, not playable audio. Live sessions
        retain answer text and timing for the final debrief.
      </p>
      <ol className="mt-5 grid gap-3">
        {evidenceMoments.map((moment) => (
          <li key={moment.time} className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[82px_1fr]">
            <div className="flex items-center gap-2 font-black text-emerald-700"><Clock3 size={16} />{moment.time}</div>
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-black text-slate-950"><MessageSquare size={15} />{moment.label} · {moment.speaker}</p>
              <p className="mt-2 text-sm leading-6 text-slate-700">{moment.text}</p>
              <p className="mt-2 text-xs font-semibold leading-5 text-slate-500">Scoring note: {moment.note}</p>
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}
