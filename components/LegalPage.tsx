import type { ReactNode } from "react";
import { Reveal } from "@/components/Reveal";

export function LegalPage({
  title,
  updated,
  children
}: {
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="legal-content mx-auto max-w-3xl rounded-xl border border-white/70 bg-white/90 p-6 shadow-soft sm:p-10">
        <header className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold text-slate-950">{title}</h1>
          <p className="mt-2 text-sm text-slate-500">Last updated: {updated}</p>
        </header>
        <div className="mt-8 space-y-8">{children}</div>
      </Reveal>
    </main>
  );
}
