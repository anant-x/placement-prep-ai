import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/Reveal";
import { LANDING_PAGES, type LandingSlug } from "@/lib/landing-pages";
import { SITE } from "@/lib/site";
type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return Object.keys(LANDING_PAGES).map((slug) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = LANDING_PAGES[slug as LandingSlug];
  if (!page) return { title: "Not Found" };

  return {
    title: page.title,
    description: page.description,
    openGraph: {
      title: page.title,
      description: page.description
    }
  };
}

export default async function LandingPage({ params }: Props) {
  const { slug } = await params;
  const page = LANDING_PAGES[slug as LandingSlug];
  if (!page) notFound();

  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "PrepSetu", item: SITE.url },
              { "@type": "ListItem", position: 2, name: page.title }
            ]
          })
        }}
      />
      <Reveal className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-700">
          {page.eyebrow}
        </p>
        <h1 className="mt-3 text-4xl font-bold text-slate-950 sm:text-5xl">
          {page.headline}
        </h1>
        <p className="mt-5 text-lg leading-8 text-slate-700">{page.intro}</p>

        <section className="mt-10 space-y-4">
          <h2 className="text-xl font-bold text-slate-950">What to expect</h2>
          <ul className="space-y-3">
            {page.expectations.map((item) => (
              <li
                key={item}
                className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-700"
              >
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="text-xl font-bold text-slate-950">Topics covered</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {page.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-900"
              >
                {topic}
              </span>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-bold text-slate-950">Round structure</h2>
            <ol className="mt-4 list-inside list-decimal space-y-3 text-sm leading-6 text-slate-700">
              {(page.rounds || page.expectations.slice(0, 4)).map((round) => <li key={round}>{round}</li>)}
            </ol>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="text-xl font-bold text-slate-950">Practice questions</h2>
            <ul className="mt-4 list-inside list-disc space-y-3 text-sm leading-6 text-slate-700">
              {(page.sampleQuestions || page.topics.slice(0, 4).map((topic) => `Explain ${topic} with one concrete example and a likely follow-up.`)).map((question) => <li key={question}>{question}</li>)}
            </ul>
          </div>
        </section>

        <section className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
          <strong>Difficulty:</strong> {page.difficulty || "Fresher placement level, adjusted during setup."}{" "}
          <strong>Last reviewed:</strong> {page.updatedAt || "July 2026"}.{" "}
          {page.sourceNote || "Coverage is based on public job descriptions, commonly reported candidate experiences and standard CS curricula; it is not an official employer question bank."}
        </section>

        <p className="mt-8 text-sm text-slate-500">{page.disclaimer}</p>

        <Link
          href={page.ctaHref}
          className="lift-button mt-8 inline-flex h-12 items-center gap-2 rounded-lg bg-slate-950 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          {page.ctaLabel}
          <ArrowRight size={18} />
        </Link>
      </Reveal>
    </main>
  );
}
