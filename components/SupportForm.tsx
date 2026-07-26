"use client";

import { CheckCircle2, Loader2, Send } from "lucide-react";
import { FormEvent, useState } from "react";
import type { SupportCategory } from "@/lib/supportRepository";

const categories: Array<{ value: SupportCategory; label: string }> = [
  { value: "product", label: "Product help" },
  { value: "billing", label: "Billing or refund" },
  { value: "account", label: "Account access" },
  { value: "college", label: "College partnership" },
  { value: "data-deletion", label: "Data deletion" }
];

export function SupportForm({
  initialEmail = "",
  initialCategory = "product"
}: {
  initialEmail?: string;
  initialCategory?: SupportCategory;
}) {
  const [email, setEmail] = useState(initialEmail);
  const [category, setCategory] = useState<SupportCategory>(initialCategory);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, category, subject, message })
      });
      const data = (await response.json()) as { error?: string; reference?: string };
      if (!response.ok || !data.reference) {
        throw new Error(data.error || "Could not send the request.");
      }

      setReference(data.reference);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send the request.");
    } finally {
      setLoading(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6" role="status">
        <CheckCircle2 aria-hidden="true" className="text-emerald-700" size={28} />
        <h2 className="mt-4 text-2xl font-black text-slate-950">Request received</h2>
        <p className="mt-2 text-sm leading-7 text-slate-700">
          Your reference is <strong>{reference}</strong>. Keep it with your payment or
          account details. We aim to respond within two business days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold text-slate-700">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
            className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-950"
          />
        </label>
        <label className="text-sm font-bold text-slate-700">
          Topic
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as SupportCategory)}
            className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-950"
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="text-sm font-bold text-slate-700">
        Subject
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          minLength={4}
          maxLength={120}
          required
          className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-950"
          placeholder="What do you need help with?"
        />
      </label>
      <label className="text-sm font-bold text-slate-700">
        Details
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          minLength={20}
          maxLength={4_000}
          required
          rows={7}
          className="mt-2 w-full resize-y rounded-lg border border-slate-300 bg-white p-3 leading-7 text-slate-950"
          placeholder="Include the affected page, payment reference or account email where relevant."
        />
      </label>
      {error ? <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-800" role="alert">{error}</p> : null}
      <button
        type="submit"
        disabled={loading}
        className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? <Loader2 aria-hidden="true" size={18} className="animate-spin" /> : <Send aria-hidden="true" size={18} />}
        {loading ? "Creating request..." : "Create support request"}
      </button>
    </form>
  );
}
