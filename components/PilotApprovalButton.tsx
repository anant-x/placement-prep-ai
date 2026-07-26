"use client";

import Link from "next/link";
import { Check, Copy, ExternalLink } from "lucide-react";
import { useState } from "react";

export function PilotApprovalButton({ pilotId }: { pilotId: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    institutionId: string;
    accessCode: string | null;
    accessUrl: string;
    alreadyApproved: boolean;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  async function approve() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/pilot-requests/${pilotId}/approve`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: "{}"
      });
      const data = (await response.json()) as typeof result & { error?: string };
      if (!response.ok || !data?.institutionId) throw new Error(data?.error || "Could not approve this pilot.");
      setResult(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not approve this pilot.");
    } finally {
      setLoading(false);
    }
  }

  async function copyAccess() {
    if (!result?.accessCode) return;
    await navigator.clipboard.writeText(`Dashboard: ${result.accessUrl}\nAccess code: ${result.accessCode}`);
    setCopied(true);
  }

  if (result) {
    return (
      <div className="min-w-72 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm">
        <p className="font-black text-emerald-900">{result.alreadyApproved ? "Already approved" : "Institution created"}</p>
        {result.accessCode ? (
          <>
            <p className="mt-2 text-xs leading-5 text-emerald-900">This access code is shown once. Send it through a secure channel.</p>
            <code className="mt-2 block break-all rounded bg-white p-2 text-xs text-slate-950">{result.accessCode}</code>
            <button type="button" onClick={() => void copyAccess()} className="mt-2 inline-flex items-center gap-2 font-black text-emerald-800">
              {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? "Copied" : "Copy access details"}
            </button>
          </>
        ) : (
          <p className="mt-2 text-xs text-amber-800">The original code cannot be recovered. Create a rotation workflow before issuing a replacement.</p>
        )}
        <Link href={`/admin/institutions/${result.institutionId}`} className="mt-3 flex items-center gap-2 font-black text-slate-950">
          Open institution <ExternalLink size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div>
      <button type="button" onClick={() => void approve()} disabled={loading} className="lift-button inline-flex h-10 items-center justify-center rounded-lg bg-emerald-600 px-4 text-sm font-black text-white disabled:opacity-60">
        {loading ? "Approving..." : "Approve pilot"}
      </button>
      {error ? <p className="mt-2 max-w-xs text-xs font-bold text-red-700" role="alert">{error}</p> : null}
    </div>
  );
}
