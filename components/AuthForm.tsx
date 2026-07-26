"use client";

import { ArrowRight, LockKeyhole, UserPlus } from "lucide-react";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type AuthMode = "login" | "signup";

export function AuthForm({ next = "/interview/setup" }: { next?: string }) {
  const [mode, setMode] = useState<AuthMode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Could not continue.");
      }

      window.location.assign(next);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not continue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-lg border border-white/70 bg-white/90 p-6 shadow-soft backdrop-blur sm:p-8">
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
        {(["signup", "login"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMode(item)}
            aria-pressed={mode === item}
            className={`h-10 rounded-md text-sm font-black transition ${
              mode === item
                ? "bg-white text-slate-950 shadow-sm"
                : "text-slate-600 hover:text-slate-950"
            }`}
          >
            {item === "signup" ? "Sign up" : "Log in"}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-4">
        {mode === "signup" ? (
          <label className="text-sm font-bold text-slate-700">
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950"
              placeholder="Your name"
              autoComplete="name"
            />
          </label>
        ) : null}
        <label className="text-sm font-bold text-slate-700">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950"
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>
        <label className="text-sm font-bold text-slate-700">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-950"
            placeholder="8-128 characters"
            minLength={8}
            maxLength={128}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            required
          />
        </label>

        {error ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-900" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={!ready || loading}
          aria-busy={loading}
          className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-black text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mode === "signup" ? <UserPlus aria-hidden="true" size={18} /> : <LockKeyhole aria-hidden="true" size={18} />}
          {loading ? "Working..." : mode === "signup" ? "Create Account" : "Log In"}
          <ArrowRight aria-hidden="true" size={18} />
        </button>
        {mode === "login" ? (
          <Link href="/contact?topic=account" className="text-center text-sm font-bold text-emerald-700 hover:underline">
            Cannot access your account? Create a support request
          </Link>
        ) : null}
      </form>
    </div>
  );
}
