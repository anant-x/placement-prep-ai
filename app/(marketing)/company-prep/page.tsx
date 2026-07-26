import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Company Interview Preparation",
  description:
    "Prepare for TCS, Infosys, Amazon, Microsoft and other company placement interviews with AI mock interviews matched to company type."
};

const companies = [
  {
    href: "/tcs-interview-preparation",
    name: "TCS",
    type: "Service-based",
    description:
      "Practice TCS-style technical and HR rounds with aptitude-focused questions and structured communication evaluation."
  },
  {
    href: "/infosys-interview-questions",
    name: "Infosys",
    type: "Service-based",
    description:
      "Mock interviews covering CS fundamentals, puzzle-style aptitude and HR questions common in Infosys campus drives."
  },
  {
    href: "/accenture-interview-preparation",
    name: "Accenture",
    type: "Service-based",
    description:
      "Communication, aptitude, project explanation and fundamentals practice for service-company campus patterns."
  },
  {
    href: "/cognizant-interview-preparation",
    name: "Cognizant",
    type: "Service-based",
    description:
      "Freshers-focused technical, HR and role-flexibility interview simulation."
  },
  {
    href: "/wipro-interview-preparation",
    name: "Wipro",
    type: "Service-based",
    description:
      "CS fundamentals, communication confidence and training-readiness mock preparation."
  },
  {
    href: "/capgemini-interview-preparation",
    name: "Capgemini",
    type: "Service-based",
    description:
      "Aptitude, fundamentals and HR readiness practice with company-style setup."
  },
  {
    href: "/amazon-interview-preparation",
    name: "Amazon",
    type: "Product-based",
    description:
      "Technical depth, DSA problem-solving and behavioural questions aligned with product-based hiring patterns."
  },
  {
    href: "/microsoft-interview-preparation",
    name: "Microsoft",
    type: "Product-based",
    description:
      "DSA reasoning, project ownership and product-style behavioural practice for fresher roles."
  },
  {
    href: "/startup-software-engineer-interview",
    name: "Startup SWE",
    type: "Startup",
    description:
      "Ownership, ambiguity, fast execution and project-depth mock interviews for early-stage teams."
  },
  {
    href: "/project-interview-questions",
    name: "Project Deep Dive",
    type: "Resume-based",
    description:
      "Practice the most likely questions from your final-year project, internship and resume bullets."
  }
];

const kitIncludes = [
  "Typical round structure",
  "Skills covered",
  "Mock coding or fundamentals round",
  "Technical interview",
  "HR interview",
  "Preparation checklist",
  "Full company-style simulation",
  "Readiness score for that company style"
];

export default function CompanyPrepPage() {
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Reveal className="max-w-3xl">
          <h1 className="text-4xl font-bold text-slate-950">Company kits</h1>
          <p className="mt-4 text-lg leading-8 text-slate-700">
            Practice mock interviews matched to company type and role. Each kit
            is a preparation simulation based on public patterns and student
            prep needs, not an employer-provided question bank.
          </p>
        </Reveal>

        <Reveal className="mt-10 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="text-xl font-bold text-slate-950">Every kit includes</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {kitIncludes.map((item) => (
              <span
                key={item}
                className="rounded-lg border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700"
              >
                {item}
              </span>
            ))}
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <Reveal key={company.name}>
              <article className="lift-card h-full rounded-xl border border-white/70 bg-white/88 p-5 shadow-soft">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-950 text-white">
                  <Building2 size={20} />
                </span>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-emerald-700">
                  {company.type}
                </p>
                <h2 className="mt-1 text-xl font-bold text-slate-950">{company.name}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {company.description}
                </p>
                <Link
                  href={company.href}
                  className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:underline"
              >
                  Start preparation
                  <ArrowRight size={14} />
                </Link>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 max-w-3xl text-sm leading-7 text-slate-600">
          Company kits do not imply endorsement by, affiliation with or access to
          official question banks from any employer.
        </Reveal>
      </div>
    </main>
  );
}
