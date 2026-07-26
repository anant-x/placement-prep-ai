"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FormEvent, useState } from "react";

type FormState = {
  name: string;
  collegeName: string;
  designation: string;
  email: string;
  phone: string;
  batchSize: string;
};

const initialState: FormState = {
  name: "",
  collegeName: "",
  designation: "",
  email: "",
  phone: "",
  batchSize: ""
};

export function PilotRequestForm() {
  const [form, setForm] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/colleges/pilot-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, batchSize: Number(form.batchSize) })
      });
      const data = (await response.json()) as { error?: string; reference?: string };
      if (!response.ok || !data.reference) {
        throw new Error(data.error || "Could not submit the pilot request.");
      }
      setReference(data.reference);
      setForm(initialState);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not submit the pilot request.");
    } finally {
      setLoading(false);
    }
  }

  if (reference) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6" role="status">
        <CheckCircle2 aria-hidden="true" className="text-emerald-700" size={30} />
        <h3 className="mt-4 text-2xl font-black text-slate-950">Pilot request received</h3>
        <p className="mt-2 text-sm leading-7 text-slate-700">
          Your reference is <strong>{reference}</strong>. We will use the email and phone number you provided to discuss the batch and pilot setup.
        </p>
        <button
          type="button"
          onClick={() => setReference("")}
          className="mt-5 text-sm font-black text-emerald-800 underline underline-offset-4"
        >
          Submit another request
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" name="name" value={form.name} update={update} autoComplete="name" />
        <Field label="College name" name="collegeName" value={form.collegeName} update={update} autoComplete="organization" />
        <Field label="Designation" name="designation" value={form.designation} update={update} autoComplete="organization-title" />
        <Field label="Work email" name="email" value={form.email} update={update} type="email" autoComplete="email" />
        <Field label="Phone" name="phone" value={form.phone} update={update} type="tel" autoComplete="tel" />
        <Field label="Batch size" name="batchSize" value={form.batchSize} update={update} type="number" min="1" max="10000" />
      </div>
      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-800" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-sm font-black text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-fit"
      >
        {loading ? "Submitting..." : "Request a free pilot"}
        {!loading ? <ArrowRight aria-hidden="true" size={18} /> : null}
      </button>
      <p className="text-xs leading-5 text-slate-500">
        Submitting this form does not create a contract or student accounts. We review every pilot before onboarding.
      </p>
    </form>
  );

  function update(name: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }
}

function Field({
  label,
  name,
  value,
  update,
  type = "text",
  ...inputProps
}: {
  label: string;
  name: keyof FormState;
  value: string;
  update: (name: keyof FormState, value: string) => void;
  type?: string;
  autoComplete?: string;
  min?: string;
  max?: string;
}) {
  return (
    <label className="text-sm font-bold text-slate-700">
      {label}
      <input
        {...inputProps}
        type={type}
        name={name}
        value={value}
        onChange={(event) => update(name, event.target.value)}
        required
        className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-950 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
      />
    </label>
  );
}
