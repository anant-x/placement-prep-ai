import type { Metadata } from "next";
import { Reveal } from "@/components/Reveal";
import { SupportForm } from "@/components/SupportForm";
import { getStudentSession } from "@/lib/auth";
import { isSupportCategory } from "@/lib/supportRepository";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the PrepSetu team for support, college plans or partnerships."
};

type Props = { searchParams?: Promise<{ topic?: string | string[] }> };

export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }: Props) {
  const session = await getStudentSession();
  const rawTopic = (await searchParams)?.topic;
  const topic = Array.isArray(rawTopic) ? rawTopic[0] : rawTopic;

  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <Reveal className="mx-auto max-w-2xl">
        <h1 className="text-4xl font-bold text-slate-950">Contact us</h1>
        <p className="mt-4 text-lg leading-8 text-slate-700">
          Questions, feedback, college partnership enquiries or data deletion
          requests — we read every message.
        </p>

        <div className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-7 text-emerald-950">
          Every submission receives a ticket reference. Use the billing topic for
          payment or refund help and the data-deletion topic for privacy requests.
        </div>
        <div className="mt-6">
          <SupportForm
            initialEmail={session?.email || ""}
            initialCategory={isSupportCategory(topic) ? topic : "product"}
          />
        </div>
      </Reveal>
    </main>
  );
}
