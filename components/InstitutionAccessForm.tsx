"use client";

import { KeyRound } from "lucide-react";
import { FormEvent, useState } from "react";

export function InstitutionAccessForm({ institutionId, next }: { institutionId: string; next: string }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/institutions/${institutionId}/access`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code })
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not open this dashboard.");
      window.location.assign(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not open this dashboard.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 grid gap-4">
      <label className="text-sm font-black text-slate-700">
        Institution access code
        <div className="relative mt-2">
          <KeyRound aria-hidden="true" className="absolute left-3 top-3.5 text-slate-400" size={19} />
          <input type="password" value={code} onChange={(event) => setCode(event.target.value)} autoComplete="current-password" className="h-12 w-full rounded-lg border border-slate-300 bg-white pl-11 pr-3 text-base text-slate-950" required />
        </div>
      </label>
      {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
      <button type="submit" disabled={loading} className="lift-button h-12 rounded-lg bg-slate-950 px-5 text-sm font-black text-white disabled:opacity-60">{loading ? "Checking..." : "Open batch dashboard"}</button>
    </form>
  );
}
