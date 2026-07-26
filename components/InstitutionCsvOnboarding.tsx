"use client";

import { Check, Copy, Download, Upload } from "lucide-react";
import { ChangeEvent, FormEvent, useState } from "react";

type InviteResult = {
  email: string;
  url: string | null;
  status: "invited" | "joined";
  expiresAt: string | null;
};

export function InstitutionCsvOnboarding({ institutionId }: { institutionId: string }) {
  const [csv, setCsv] = useState("email\nstudent@example.com");
  const [results, setResults] = useState<InviteResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function loadFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setCsv(await file.text());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setCopied(false);
    try {
      const response = await fetch(`/api/admin/institutions/${institutionId}/students`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ csv })
      });
      const data = (await response.json()) as { error?: string; invites?: InviteResult[] };
      if (!response.ok || !data.invites) throw new Error(data.error || "Could not create invitations.");
      setResults(data.invites);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create invitations.");
    } finally {
      setLoading(false);
    }
  }

  const exportRows = results.filter((result) => result.url);

  async function copyAll() {
    await navigator.clipboard.writeText(exportRows.map((result) => `${result.email},${result.url}`).join("\n"));
    setCopied(true);
  }

  function downloadCsv() {
    const body = ["email,invite_url", ...exportRows.map((result) => `${csvCell(result.email)},${csvCell(result.url || "")}`)].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "prepsetu-student-invites.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <form onSubmit={submit} className="grid gap-4">
        <label className="text-sm font-black text-slate-700">
          Student email CSV
          <textarea value={csv} onChange={(event) => setCsv(event.target.value)} rows={9} className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-950" required />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-black text-slate-800">
            <Upload aria-hidden="true" size={17} /> Upload CSV
            <input type="file" accept=".csv,text/csv" onChange={(event) => void loadFile(event)} className="sr-only" />
          </label>
          <button type="submit" disabled={loading} className="lift-button h-11 rounded-lg bg-slate-950 px-5 text-sm font-black text-white disabled:opacity-60">
            {loading ? "Generating..." : "Generate invite links"}
          </button>
        </div>
        {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
      </form>

      {results.length ? (
        <div className="mt-7 border-t border-slate-200 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div><h3 className="text-xl font-black">Invite results</h3><p className="mt-1 text-sm text-slate-600">{exportRows.length} links generated; joined students were left unchanged.</p></div>
            {exportRows.length ? <div className="flex gap-2"><button type="button" onClick={() => void copyAll()} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-black">{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy"}</button><button type="button" onClick={downloadCsv} className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 px-3 text-sm font-black"><Download size={16} /> CSV</button></div> : null}
          </div>
          <div className="mt-4 grid gap-3">
            {results.map((result) => <div key={result.email} className="rounded-lg border border-slate-200 p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><span className="font-black text-slate-950">{result.email}</span><span className={`rounded-full px-2 py-1 text-xs font-black ${result.status === "joined" ? "bg-slate-100 text-slate-700" : "bg-emerald-50 text-emerald-800"}`}>{result.status}</span></div>{result.url ? <p className="mt-2 break-all font-mono text-xs text-slate-600">{result.url}</p> : null}</div>)}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}
