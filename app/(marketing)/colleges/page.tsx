import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, FileText, ShieldCheck, Upload, Users } from "lucide-react";
import { PilotRequestForm } from "@/components/PilotRequestForm";
import { ReadinessSignal } from "@/components/ReadinessSignal";
import { Reveal } from "@/components/Reveal";
import { formatInstitutionAnnualPrice, INSTITUTION_CONFIG } from "@/lib/institutionConfig";

export const metadata: Metadata = {
  title: "For Colleges",
  description: "Bulk mock interview access and aggregate placement-readiness tracking for college placement teams."
};

const workflow = [
  { icon: Upload, title: "Bulk onboarding", body: "Upload the approved batch email list and issue expiring student invite links from one admin screen." },
  { icon: Users, title: "Structured student practice", body: "Students use the existing PrepSetu login and interview flow, with a college-funded mock allowance." },
  { icon: BarChart3, title: "Aggregate readiness view", body: "Track the latest score per student and topic averages without letting frequent users skew the batch." }
];

export default function CollegesPage() {
  return (
    <main className="min-h-screen text-slate-950">
      <section className="bg-slate-950 px-4 py-16 text-white sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_0.72fr] lg:items-center">
          <Reveal>
            <p className="inline-flex items-center gap-2 text-sm font-black uppercase text-teal-100">
              <ReadinessSignal barClassName="bg-teal-200" /> For placement teams
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
              Track placement readiness across your batch, with less TPO follow-up.
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-white/72">
              Give students realistic technical, coding and HR mocks, then see who has practised, where the batch is weak and who needs focused support.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#pilot" className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-sm font-black text-white hover:bg-emerald-700">
                Request a free pilot <ArrowRight aria-hidden="true" size={18} />
              </a>
              <Link href="/results" className="lift-button inline-flex h-12 items-center justify-center rounded-lg border border-white/40 px-6 text-sm font-black text-white hover:bg-white/10">
                View results framework
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-lg border border-white/10 bg-white/[0.06] p-6">
              <p className="text-sm font-black uppercase text-teal-100">Coordinator view</p>
              <h2 className="mt-2 text-2xl font-black">Decisions backed by the latest completed mock</h2>
              <div className="mt-6 space-y-4">
                {["Onboarded and invited student counts", "Latest readiness score per student", "DBMS, OS, DSA and communication averages", "Individual reports for targeted mentoring"].map((item) => (
                  <div key={item} className="flex items-start gap-3 border-t border-white/10 pt-4 text-sm leading-6 text-white/75">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0 text-teal-200" size={18} /> {item}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-emerald-700">How it works</p>
            <h2 className="mt-3 text-4xl font-black leading-tight">One batch setup. Individual practice. Useful placement-cell signals.</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {workflow.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.04}>
                <article className="lift-card h-full rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
                  <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><item.icon aria-hidden="true" size={22} /></span>
                  <h3 className="mt-6 text-xl font-black">{item.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{item.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.62fr_0.38fr] lg:items-start">
          <Reveal>
            <p className="text-sm font-black uppercase text-emerald-700">Annual institution access</p>
            <h2 className="mt-3 text-4xl font-black leading-tight">A flat batch plan with limits your team can explain.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">Pilot pricing is reviewed with each college before activation. The amount and limits below live in one configuration module, so they can be updated without touching student pricing.</p>
          </Reveal>
          <Reveal delay={0.08}>
            <article className="rounded-lg border border-emerald-300 bg-white p-6 shadow-soft">
              <p className="text-sm font-black uppercase text-emerald-700">Up to {INSTITUTION_CONFIG.annualStudentLimit} students</p>
              <p className="mt-3 text-4xl font-black">{formatInstitutionAnnualPrice()}<span className="text-sm font-bold text-slate-500"> / year</span></p>
              <p className="mt-2 text-xs font-semibold text-slate-500">Pilot list price, plus applicable taxes</p>
              <ul className="mt-6 space-y-3 text-sm leading-6 text-slate-700">
                <li>{INSTITUTION_CONFIG.perStudentMockLimit} institution-funded mocks per student</li>
                <li>Aggregate category and student readiness views</li>
                <li>Bulk email onboarding with expiring invitations</li>
              </ul>
            </article>
          </Reveal>
        </div>
      </section>

      <section id="pilot" className="scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.42fr_0.58fr]">
          <Reveal>
            <p className="text-sm font-black uppercase text-emerald-700">Free pilot request</p>
            <h2 className="mt-3 text-4xl font-black leading-tight">Start with one approved batch.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">Share the batch context. The pilot request enters the protected PrepSetu admin queue before any student invitations are issued.</p>
            <div className="mt-6 flex items-start gap-3 rounded-lg bg-slate-950 p-4 text-sm leading-6 text-white/75">
              <FileText aria-hidden="true" className="mt-0.5 shrink-0 text-teal-200" size={19} /> No student data is needed at this stage.
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft sm:p-7"><PilotRequestForm /></div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
