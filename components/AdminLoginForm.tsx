"use client";

import { LockKeyhole } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function AdminLoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ password })
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Admin login failed.");
      }

      router.push("/admin");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Admin login failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="mx-auto max-w-md rounded-lg border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur"
    >
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-white">
          <LockKeyhole aria-hidden="true" size={20} />
        </span>
        <div>
          <p className="text-sm font-black uppercase text-emerald-700">
            Admin
          </p>
          <h1 className="text-2xl font-black text-slate-950">
            Enter admin password
          </h1>
        </div>
      </div>
      <label className="mt-6 block text-sm font-bold text-slate-700">
        Password
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950"
          required
        />
      </label>
      {error ? (
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={loading}
        className="lift-button mt-5 inline-flex h-12 w-full items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Checking..." : "Open Admin"}
      </button>
    </form>
  );
}

