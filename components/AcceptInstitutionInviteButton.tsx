"use client";

import { CheckCircle2 } from "lucide-react";
import { useState } from "react";

export function AcceptInstitutionInviteButton({ token }: { token: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function accept() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/institution/invites/accept", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token })
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not accept this invitation.");
      window.location.reload();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not accept this invitation.");
      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <button type="button" onClick={() => void accept()} disabled={loading} className="lift-button inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 text-sm font-black text-white disabled:opacity-60 sm:w-auto">
        <CheckCircle2 aria-hidden="true" size={18} /> {loading ? "Joining..." : "Join college batch"}
      </button>
      {error ? <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
    </div>
  );
}
