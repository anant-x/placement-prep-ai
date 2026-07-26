"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PrepSetu page error", error);
  }, [error]);

  return (
    <main className="grid min-h-[65vh] place-items-center px-4 py-16">
      <div className="max-w-lg rounded-lg border border-amber-200 bg-white p-8 text-center shadow-soft">
        <p className="text-sm font-black uppercase text-amber-700">Something went wrong</p>
        <h1 className="mt-3 text-3xl font-black text-slate-950">This page could not finish loading.</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Your saved preparation data is still safe. Retry the page, and contact support if the problem continues.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 h-11 rounded-lg bg-slate-950 px-5 text-sm font-black text-white"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
