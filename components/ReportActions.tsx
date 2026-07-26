"use client";

import { Download, Share2 } from "lucide-react";
import { useState } from "react";

export function ReportActions() {
  const [shareState, setShareState] = useState<"idle" | "copied" | "failed">("idle");

  async function shareReport() {
    if (typeof window === "undefined") {
      return;
    }

    const shareData = {
      title: document.title,
      text: "PrepSetu sample placement-readiness report",
      url: window.location.href
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
        setShareState("copied");
        return;
      }

      await navigator.clipboard.writeText(window.location.href);
      setShareState("copied");
    } catch {
      setShareState("failed");
    }
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <button
        type="button"
        onClick={() => window.print()}
        className="lift-button inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-4 text-sm font-black text-white print:hidden"
      >
        <Download aria-hidden="true" size={16} />
        Download as PDF
      </button>
      <button
        type="button"
        onClick={() => void shareReport()}
        className="lift-button inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-black text-slate-800 print:hidden"
      >
        <Share2 aria-hidden="true" size={16} />
        Share report
      </button>
      {shareState === "copied" ? (
        <span className="text-sm font-semibold text-emerald-700 print:hidden">
          Link ready to share.
        </span>
      ) : null}
      {shareState === "failed" ? (
        <span className="text-sm font-semibold text-amber-700 print:hidden">
          Could not share automatically. Copy the page URL.
        </span>
      ) : null}
    </div>
  );
}

