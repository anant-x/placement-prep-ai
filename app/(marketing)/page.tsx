import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BrainCircuit,
  CalendarDays,
  CheckCircle2,
  FileText,
  Mic,
  ShieldCheck,
  Target,
} from "lucide-react";
import { HeroStagger } from "@/components/HeroStagger";
import { InterviewDemo } from "@/components/InterviewDemo";
import { ReadinessRing } from "@/components/ReadinessRing";
import { ReadinessSignal } from "@/components/ReadinessSignal";
import { Reveal } from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: `${SITE.name} | AI Placement Coach for Indian Engineering Students` },
  description: SITE.description,
  alternates: {
    canonical: SITE.url
  },
  openGraph: {
    title: `${SITE.name} | AI Placement Coach`,
    description: SITE.description,
    type: "website",
    siteName: SITE.name,
    images: [
      {
        url: "/prepsetu-hero.webp",
        width: 1717,
        height: 916,
        alt: "Engineering student practising a mock interview with an AI coaching interface"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE.name} | AI Placement Coach`,
    description: SITE.description,
    images: ["/prepsetu-hero.webp"]
  }
};

const heroProof = [
  "Complete diagnostic mock flow",
  "Question-level scoring",
  "Action plan after every mock"
];

const signals = [
  {
    value: "Evidence",
    label: "Every score links back to what the student actually said."
  },
  {
    value: "Retry loop",
    label: "Weak answers turn into the next practice task."
  },
  {
    value: "Account saved",
    label: "Students log in before mocks so reports and practice context stay connected."
  }
];

const features = [
  {
    icon: Mic,
    title: "Structured answer practice",
    body: "Students answer in a focused interview flow with timers, clarification prompts and feedback tied to the actual response."
  },
  {
    icon: Target,
    title: "Practice and real modes",
    body: "Practice mode gives hints and retries. Real interview mode hides help, limits time and releases feedback after completion."
  },
  {
    icon: BrainCircuit,
    title: "Placement readiness engine",
    body: "Repeated mocks build a trend across DBMS, OS, DSA, projects, HR communication and company-specific expectations."
  }
];

const scoreMetrics = [
  ["Technical accuracy", 78],
  ["Conceptual depth", 68],
  ["Communication", 74],
  ["Confidence", 72],
  ["Problem-solving", 71],
  ["Follow-up performance", 69]
] as const;

const dashboardStats = [
  { label: "First readiness score", value: "After 1 mock", detail: "Generated from a completed interview, not a static quiz." },
  { label: "Interview history", value: "Attempt-by-attempt", detail: "Retry comparisons show whether answers are improving." },
  { label: "Weak topics", value: "From missed evidence", detail: "Built from answer gaps, examples and follow-up handling." },
  { label: "Recommended task", value: "One next action", detail: "Picked from the highest-impact gap after scoring." }
];

const topics = [
  ["DBMS", 78],
  ["Operating Systems", 61],
  ["Computer Networks", 54],
  ["OOP", 83],
  ["HR Communication", 69],
  ["DSA", 58]
] as const;

const prepPaths = [
  {
    href: "/tcs-interview-preparation",
    title: "TCS interview preparation",
    body: "Service-based fundamentals, communication and project explanation"
  },
  {
    href: "/infosys-interview-questions",
    title: "Infosys interview questions",
    body: "Aptitude, OOP, DBMS and HR confidence"
  },
  {
    href: "/software-developer-mock-interview",
    title: "Software developer mock interview",
    body: "DSA optimisation, trade-offs and follow-up depth"
  },
  {
    href: "/dbms-interview-questions",
    title: "DBMS interview questions",
    body: "Indexing, transactions, joins and follow-up performance"
  },
  {
    href: "/hr-interview-for-freshers",
    title: "HR interview for freshers",
    body: "Concise stories, confidence and communication score"
  },
  {
    href: "/btech-placement-preparation",
    title: "BTech placement preparation",
    body: "Full placement-season loop with readiness tracking"
  }
];

const practiceHubFeatures = [
  {
    icon: CalendarDays,
    title: "Daily placement challenge",
    body: "One useful task tied to the target company, with a streak that records completed practice instead of generic activity."
  },
  {
    icon: FileText,
    title: "Resume and project defence",
    body: "Interrogate every resume bullet, then prepare architecture, ownership, challenge and trade-off follow-ups."
  },
  {
    icon: Mic,
    title: "Retry and HR story builder",
    body: "Compare a weak answer side by side and turn real experiences into structured STAR responses."
  }
];

const plans = [
  {
    name: "30-Day Practice",
    price: "₹299",
    body: "Eight mock interviews over 30 days, daily practice and readiness reports with no auto-renewal.",
    href: "/pricing",
    cta: "View 30-Day Plan"
  },
  {
    name: "3-Month Sprint",
    price: "₹699",
    body: "A placement-season plan with repeated mocks, voice answers, transcript review and progress tracking.",
    href: "/pricing",
    cta: "View Sprint",
    featured: true
  },
  {
    name: "Interview in 2-3 Days",
    price: "₹149",
    body: "A focused 72-hour prep pack for company-specific mocks, HR drills and last-day revision.",
    href: "/pricing",
    cta: "View Urgent"
  }
];

export default function HomePage() {
  return (
    <main className="bg-white text-slate-950">
      <section className="relative isolate min-h-[calc(100svh-7rem)] overflow-hidden bg-slate-950">
        <Image
          src="/prepsetu-hero.webp"
          alt="Engineering student practising a mock interview with an AI coaching interface"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,15,13,0.94)_0%,rgba(5,15,13,0.78)_40%,rgba(5,15,13,0.28)_74%,rgba(5,15,13,0.10)_100%)]" />
        <div className="relative mx-auto flex min-h-[calc(100svh-7rem)] max-w-6xl items-center px-4 py-14 sm:px-6 lg:px-8">
          <HeroStagger className="max-w-3xl text-white">
            <p className="inline-flex items-center gap-2 text-sm font-black uppercase text-teal-100">
              <ReadinessSignal barClassName="bg-teal-200" />
              Built for Indian campus placements
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-black leading-none sm:text-6xl lg:text-7xl">
              Crack your campus placement interview before the real one.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/86">
              {SITE.name} helps BTech freshers practise realistic DSA, CS
              fundamentals, project and HR rounds, then turns each answer into
              scores, follow-ups and a personalised improvement plan.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {heroProof.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-white/18 bg-white/10 px-3 py-1.5 text-xs font-bold text-white/82 backdrop-blur"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/interview/setup"
                className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-sm font-bold text-white transition hover:bg-emerald-700"
              >
                Start Interview
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link
                href="/sample-report"
                className="lift-button inline-flex h-12 items-center justify-center rounded-lg border border-white/70 bg-white px-6 text-sm font-bold text-slate-950 transition hover:border-white"
              >
                View Sample Report
              </Link>
            </div>
            <p className="mt-4 text-sm text-white/72">
              Login required - complete diagnostic flow - instant feedback
            </p>
          </HeroStagger>
        </div>
      </section>

      <section className="bg-slate-950 text-white" aria-label="Trust bar">
        <div className="mx-auto grid max-w-6xl gap-6 border-t border-white/10 px-4 py-7 sm:px-6 lg:grid-cols-[minmax(0,0.6fr)_minmax(0,0.4fr)] lg:px-8">
          <Reveal className="flex items-center gap-5">
            <CheckCircle2 aria-hidden="true" className="shrink-0 text-teal-200" size={54} />
            <div>
              <p className="text-xl font-black">One complete diagnostic flow</p>
              <p className="mt-1 max-w-xl text-sm leading-6 text-white/62">
                Each completed interview produces one overall score, the same
                score breakdown, question evidence and the next practice direction.
              </p>
            </div>
          </Reveal>
          <Reveal className="grid gap-3" delay={0.08}>
            {signals.map((signal) => (
              <div
                key={signal.label}
                className="rounded-lg border border-white/10 bg-white/5 px-4 py-3"
              >
                <p className="text-sm font-black text-teal-100">{signal.value}</p>
                <p className="mt-1 text-sm leading-6 text-white/62">{signal.label}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8" id="mock-interviews">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-emerald-700">
              See exactly where you need to improve
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight sm:text-6xl">
              Realistic interviews that adapt to the student.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              {SITE.name} runs one question at a time, listens for depth, asks
              follow-ups and turns each answer into a concrete placement-readiness signal.
            </p>
          </Reveal>

          <Reveal className="mt-10">
            <InterviewDemo />
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <Reveal key={feature.title}>
                <article className="lift-card h-full rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                  <feature.icon aria-hidden="true" size={22} />
                </span>
                <h3 className="mt-8 text-xl font-black">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{feature.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section
        className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8"
        id="how-it-works"
      >
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-emerald-700">
              How it works
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
              Student selects target company, completes interview, receives report.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              The product loop is simple: configure the target, answer one
              realistic question at a time, and use the report to retry smarter.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <article className="lift-card rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-sm font-black uppercase text-emerald-700">Interview setup</p>
                  <h3 className="mt-1 text-2xl font-black">Configure your mock</h3>
                </div>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  Login required
                </span>
              </div>
              <div className="mt-5 grid gap-3 text-sm">
                {[
                  ["Target role", "Software Developer"],
                  ["Interview round", "Complete mock interview"],
                  ["Company type", "Service-based"],
                  ["Target company", "TCS"],
                  ["Difficulty", "Intermediate"],
                  ["Personalisation", "Resume, project, weak topics"]
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 rounded-lg bg-slate-50 px-4 py-3">
                    <span className="font-bold text-slate-500">{label}</span>
                    <span className="text-right font-bold text-slate-950">{value}</span>
                  </div>
                ))}
              </div>
              <Link
                href="/interview/setup"
                className="lift-button mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Start Interview
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
              </article>
            </Reveal>

            <Reveal delay={0.08}>
              <article className="lift-card rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
              <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-black uppercase text-emerald-700">Live mock</p>
                  <h3 className="mt-1 text-2xl font-black">Technical interview for TCS</h3>
                </div>
                <span className="inline-flex h-10 items-center justify-center rounded-lg bg-slate-950 px-4 text-sm font-black text-white">
                  10:00
                </span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-[56px_1fr]">
                <span className="grid h-14 w-14 place-items-center rounded-lg bg-gradient-to-br from-emerald-600 to-blue-700 font-black text-white">
                  AI
                </span>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs font-black uppercase text-emerald-700">Question 1 of 3</p>
                  <p className="mt-2 leading-7 text-slate-800">
                    Explain one concept from DBMS deeply enough that I can judge
                    your fundamentals. Include an example, a trade-off and one
                    common misconception.
                  </p>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {["Type Answer", "Ask Clarification", "Skip"].map((item) => (
                  <span key={item} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-center text-sm font-bold text-slate-700">
                    {item}
                  </span>
                ))}
              </div>
              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
                Practice mode can show hints and instant feedback. Real interview mode
                saves scoring until the end.
              </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8" id="sample-report">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-4xl">
            <p className="text-sm font-black uppercase text-emerald-700">
              Sample report
            </p>
            <h2 className="mt-3 text-5xl font-black leading-tight sm:text-6xl">
              Placement readiness reports students would return for.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Every score should explain what was correct, what was missing and
              what to practise next.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <article className="rounded-lg bg-slate-950 p-7 text-white shadow-soft">
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-black uppercase text-teal-100">
                  Example result
                </span>
                <ReadinessSignal barClassName="bg-teal-200" />
              </div>
              <ReadinessRing score={72} average={68} className="mt-6" />
              <p className="mt-5 leading-7 text-white/76">
                Ready for service-based technical rounds. DBMS depth, DSA
                optimisation and project explanation need work for product-based rounds.
              </p>
              <Link
                href="/sample-report"
                className="lift-button mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-bold text-slate-950"
              >
                View Sample Report
                <FileText aria-hidden="true" size={17} />
              </Link>
              </article>
            </Reveal>
            <Reveal delay={0.08}>
              <article className="lift-card rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
              <div className="grid gap-4">
                {scoreMetrics.map(([label, value]) => (
                  <ScoreBar key={label} label={label} value={value} />
                ))}
              </div>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-slate-50 px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-emerald-700">
              Your personalised preparation dashboard
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
              Dashboard that makes the next mock obvious.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Persistent history turns one interview into a coaching loop, with
              weaker areas feeding the next session.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-4">
            {dashboardStats.map((stat) => (
              <Reveal key={stat.label}>
                <article className="lift-card h-full rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
                <p className="text-sm font-bold text-emerald-700">{stat.label}</p>
                <p className="mt-2 text-3xl font-black">{stat.value}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{stat.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-5 rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black uppercase text-emerald-700">
              Example dashboard
            </span>
            <div className="grid gap-4">
              {topics.map(([label, value]) => (
                <ScoreBar key={label} label={label} value={value} suffix="%" />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8" id="practice-hub">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[0.86fr_1.14fr] lg:items-center">
            <Reveal>
              <p className="text-sm font-black uppercase text-emerald-700">
                Practice one skill every day
              </p>
              <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
                Give students a reason to return between full mocks.
              </h2>
              <p className="mt-5 text-lg leading-8 text-slate-600">
                Use daily practice, project preparation, HR answers and DSA
                drills between full mock interviews.
              </p>
              <Link
                href="/student-dashboard"
                className="lift-button mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-slate-950 px-5 text-sm font-bold text-white"
              >
                Open Practice Hub
                <ArrowRight aria-hidden="true" size={17} />
              </Link>
            </Reveal>
            <div className="grid gap-4">
              {practiceHubFeatures.map((feature) => (
                <Reveal key={feature.title}>
                  <article className="lift-card rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                    <feature.icon aria-hidden="true" size={20} />
                  </span>
                  <h3 className="mt-4 text-xl font-black">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {feature.body}
                  </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8" id="company-prep">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-emerald-700">
              Company preparation
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
              Company-aware pages that lead into the right mock.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              Each company kit contains preparation guidance and routes into the
              relevant interview setup.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {prepPaths.map((path) => (
              <Reveal key={path.href}>
                <Link
                  href={path.href}
                  className="lift-card block h-full rounded-lg border border-slate-200 bg-white p-6 shadow-soft transition hover:border-emerald-500"
                >
                  <h3 className="text-lg font-black">{path.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-600">{path.body}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="px-4 py-20 sm:px-6 lg:px-8" id="pricing">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-emerald-700">
              Pricing
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
              Choose the plan that matches your placement deadline.
            </h2>
            <p className="mt-5 text-lg leading-8 text-slate-600">
              A 30-day practice pack, a 3-month placement sprint and urgent 72-hour
              interview prep are available from the pricing page.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <Reveal key={plan.name}>
                <article
                className={`lift-card h-full rounded-lg border p-6 shadow-soft ${
                  plan.featured
                    ? "border-emerald-500 bg-white ring-2 ring-emerald-500/15"
                    : "border-slate-200 bg-white"
                }`}
              >
                {plan.featured ? (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
                    Most useful
                  </span>
                ) : null}
                <h3 className="mt-4 text-2xl font-black">{plan.name}</h3>
                <p className="mt-3 text-4xl font-black">{plan.price}</p>
                <p className="mt-4 min-h-20 text-sm leading-7 text-slate-600">{plan.body}</p>
                <Link
                  href={plan.href}
                  className={`lift-button mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg text-sm font-bold ${
                    plan.featured
                      ? "bg-slate-950 text-white hover:bg-slate-800"
                      : "border border-slate-300 bg-white text-slate-950 hover:border-slate-500"
                  }`}
                >
                  {plan.cta}
                </Link>
                </article>
              </Reveal>
            ))}
          </div>

        </div>
      </section>

      <section className="bg-slate-950 px-4 py-20 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <Reveal className="max-w-3xl">
            <p className="text-sm font-black uppercase text-teal-100">
              Data and privacy first
            </p>
            <h2 className="mt-3 text-4xl font-black leading-tight sm:text-5xl">
              Public policies and plain data promises.
            </h2>
            <p className="mt-5 text-lg leading-8 text-white/70">
              Students need to know exactly what happens to resumes, voice transcripts
              and answers before uploading anything sensitive.
            </p>
          </Reveal>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ["Privacy Policy", "Students can see how resume text, answers and voice transcripts are used for feedback."],
              ["Terms of Service", "AI feedback is preparation guidance, not a placement guarantee."],
              ["Billing terms", "Plan access, refunds and support paths are explained in plain language."],
              ["Data deletion", "Students can delete resume content, answer history and saved reports."],
              ["AI processing", "Students can see which AI providers process interview answers."],
              ["Support", "Create an in-product request and keep its ticket reference for follow-up."]
            ].map(([title, body]) => (
              <Reveal key={title}>
                <article className="lift-card h-full rounded-lg border border-white/10 bg-white/5 p-5">
                <ShieldCheck aria-hidden="true" className="text-teal-200" size={22} />
                <h3 className="mt-4 text-lg font-black">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/64">{body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

function ScoreBar({
  label,
  value,
  suffix = ""
}: {
  label: string;
  value: number;
  suffix?: string;
}) {
  return (
    <div className="grid gap-2 py-2 sm:grid-cols-[minmax(150px,1fr)_minmax(160px,1.2fr)_52px] sm:items-center">
      <span className="text-sm font-bold text-slate-700">{label}</span>
      <span className="h-2.5 overflow-hidden rounded-full bg-slate-200">
        <span
          className="block h-full rounded-full bg-gradient-to-r from-emerald-600 to-amber-400"
          style={{ width: `${value}%` }}
        />
      </span>
      <span className="text-sm font-black text-slate-950 sm:text-right">
        {value}
        {suffix}
      </span>
    </div>
  );
}
