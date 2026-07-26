import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { FAQ_ITEMS } from "@/lib/faq";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about PrepSetu mock interviews, pricing, data privacy and placement preparation."
};

export default function FAQPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };

  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Reveal className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold text-slate-950">
          Frequently asked questions
        </h1>
        <p className="mt-4 text-lg text-slate-700">
          Everything you need to know before starting your first mock.
        </p>

        <div className="mt-10 space-y-4">
          {FAQ_ITEMS.map((item) => (
            <Reveal key={item.question}>
              <details className="group rounded-xl border border-white/70 bg-white/90 p-5 shadow-soft">
                <summary className="cursor-pointer list-none font-semibold text-slate-950 marker:content-none">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm leading-7 text-slate-700">{item.answer}</p>
              </details>
            </Reveal>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-slate-600">
          Still have questions?{" "}
          <Link href="/contact" className="font-semibold text-emerald-700 hover:underline">
            Contact us
          </Link>
        </p>
      </Reveal>
    </main>
  );
}
