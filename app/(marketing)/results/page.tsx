import type { Metadata } from "next";
import { BarChart3, FileCheck2, Quote, TrendingUp } from "lucide-react";
import { ReadinessSignal } from "@/components/ReadinessSignal";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "College Pilot Results",
  description: "PrepSetu's evidence-ready structure for publishing verified college pilot outcomes."
};

const evidenceSlots = [
  { icon: BarChart3, label: "Cohort", value: "Add verified student count", detail: "Invited, joined and assessed counts with the measurement dates." },
  { icon: TrendingUp, label: "Readiness change", value: "Add verified score movement", detail: "Compare like-for-like mock stages, not unrelated self-assessments." },
  { icon: FileCheck2, label: "Practice completed", value: "Add verified mock count", detail: "Report completed mocks and the time window used for the case study." }
];

export default function ResultsPage() {
  return (
    <main className="min-h-screen text-slate-950">
      <section className="bg-slate-950 px-4 py-16 text-white sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-6xl">
          <p className="inline-flex items-center gap-2 text-sm font-black uppercase text-teal-100"><ReadinessSignal barClassName="bg-teal-200" /> Pilot outcomes</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-black leading-tight sm:text-5xl">A case-study structure ready for verified placement-readiness data.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/72">This page intentionally avoids invented results. Each slot below is ready for a real pilot baseline, follow-up measurement and college-approved testimonial.</p>
        </Reveal>
      </section>
      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-5 md:grid-cols-3">
            {evidenceSlots.map((slot, index) => (
              <Reveal key={slot.label} delay={index * 0.04}>
                <article className="h-full rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
                  <slot.icon aria-hidden="true" className="text-emerald-700" size={24} />
                  <p className="mt-6 text-xs font-black uppercase text-emerald-700">{slot.label}</p>
                  <h2 className="mt-2 text-2xl font-black">{slot.value}</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{slot.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
          <Reveal className="mt-12 grid gap-8 bg-slate-50 p-6 sm:p-8 lg:grid-cols-[0.38fr_0.62fr]">
            <div>
              <p className="text-sm font-black uppercase text-emerald-700">Case-study narrative</p>
              <h2 className="mt-3 text-3xl font-black">What changed, for whom, and over what period?</h2>
            </div>
            <div className="space-y-5 text-base leading-8 text-slate-600">
              <p>Document the batch profile, intervention, baseline method and final measurement so readers can judge the result in context.</p>
              <p>Pair the aggregate result with category changes such as DBMS, DSA or communication, plus the placement team’s next action.</p>
              <div className="flex items-start gap-3 border-l-4 border-emerald-600 pl-4 text-slate-800"><Quote aria-hidden="true" className="mt-1 shrink-0 text-emerald-700" size={20} /><p><strong>Testimonial slot:</strong> add an approved quote, speaker name, designation and college only after the pilot is complete.</p></div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
