import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "PrepSetu is an AI placement coach built for Indian engineering students preparing for campus drives."
};

export default function AboutPage() {
  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="mx-auto max-w-3xl">
        <h1 className="text-4xl font-bold text-slate-950">About {SITE.name}</h1>
        <div className="mt-8 space-y-6 text-lg leading-8 text-slate-700">
          <p>
            {SITE.name} is an AI placement coach for Indian engineering students.
            We help you practice realistic technical, HR and coding interviews
            with adaptive follow-up questions and detailed placement-readiness
            reports.
          </p>
          <p>
            Unlike generic chatbots that spit out questions, {SITE.name} conducts
            a structured interview — one question at a time, with intelligent
            follow-ups based on your answers — and tells you exactly where to
            improve.
          </p>
          <p>
            The product focuses on one job: conduct a realistic interview,
            challenge weak answers with follow-up questions and show the student
            exactly how to improve before the next attempt.
          </p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-base leading-7">
            <h2 className="font-black text-slate-950">Operator transparency</h2>
            <p className="mt-2">
              PrepSetu is an independently operated India-based education software
              product. The payment provider displays the merchant identity before
              payment and on the transaction record. Product, billing and privacy
              requests are handled through the in-product support form with a ticket reference.
            </p>
          </div>
        </div>
        <Link
          href="/interview/setup"
          className="lift-button mt-10 inline-flex h-12 items-center gap-2 rounded-lg bg-slate-950 px-6 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Start a mock
          <ArrowRight size={18} />
        </Link>
      </Reveal>
    </main>
  );
}
