"use client";

import {
  Clock3,
  RotateCcw,
  Volume2,
  VolumeX
} from "lucide-react";

type InterviewerPresenceProps = {
  status: string;
  elapsedSeconds: number;
  isListening: boolean;
  isSpeaking: boolean;
  voiceEnabled: boolean;
  canReplay: boolean;
  onToggleVoice: () => void;
  onReplayQuestion: () => void;
};

export function InterviewerPresence({
  status,
  elapsedSeconds,
  isListening,
  isSpeaking,
  voiceEnabled,
  canReplay,
  onToggleVoice,
  onReplayQuestion
}: InterviewerPresenceProps) {
  return (
    <aside className="border-b border-slate-200 bg-slate-950 px-4 py-5 text-white lg:border-b-0 lg:border-r lg:px-5 lg:py-6">
      <div className="flex items-center gap-3 lg:block">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-white/20 bg-emerald-500 text-lg font-black text-slate-950 lg:h-16 lg:w-16">
          AS
        </div>
        <div className="min-w-0 lg:mt-4">
          <p className="text-lg font-black">Asha</p>
          <p className="text-sm text-slate-300">Mock interviewer</p>
          <span className="mt-1 inline-flex rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-bold text-slate-300">
            Practice simulation
          </span>
        </div>
      </div>

      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isListening
                  ? "animate-pulse bg-rose-400"
                  : isSpeaking
                    ? "animate-pulse bg-emerald-400"
                    : "bg-emerald-400"
              }`}
            />
            <p className="truncate text-sm font-bold text-white">{status}</p>
          </div>
          {(isListening || isSpeaking) && <AudioBars />}
        </div>

        <div className="mt-4 flex items-center gap-2 text-sm text-slate-300">
          <Clock3 aria-hidden="true" size={16} />
          <span>{formatDuration(elapsedSeconds)} in this question</span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 lg:grid-cols-1">
        <button
          type="button"
          onClick={onToggleVoice}
          className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-bold transition ${
            voiceEnabled
              ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-100 hover:bg-emerald-400/20"
              : "border-white/15 bg-white/5 text-slate-200 hover:bg-white/10"
          }`}
        >
          {voiceEnabled ? (
            <Volume2 aria-hidden="true" size={16} />
          ) : (
            <VolumeX aria-hidden="true" size={16} />
          )}
          Voice {voiceEnabled ? "on" : "off"}
        </button>
        <button
          type="button"
          onClick={onReplayQuestion}
          disabled={!canReplay}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 text-sm font-bold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw aria-hidden="true" size={16} />
          Repeat question
        </button>
      </div>
    </aside>
  );
}

function AudioBars() {
  return (
    <span className="flex h-5 items-end gap-0.5" aria-hidden="true">
      {[10, 16, 12, 18, 9].map((height, index) => (
        <span
          key={height}
          className="w-0.5 animate-pulse rounded-full bg-emerald-300"
          style={{ height, animationDelay: `${index * 90}ms` }}
        />
      ))}
    </span>
  );
}

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
