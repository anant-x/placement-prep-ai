import type { Metadata } from "next";
import { Timer } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SetupForm } from "@/components/SetupForm";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Interview Setup",
  description:
    "Configure a placement mock interview with target role, company style, round, weak topics, resume context and privacy consent."
};

export default function InterviewSetupPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen px-4 py-8 text-slate-950 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-5xl">
          <div className="mb-8">
            <p className="text-sm font-black uppercase text-emerald-700">
              Mock interview setup
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-normal text-slate-950 sm:text-4xl">
              Build your placement mock
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-700">
              Select your role, company style, interview round and weak topics.
              Add resume or project context when you want sharper follow-up
              questions.
            </p>
          </div>

          <section className="rounded-lg border border-white/70 bg-white/88 p-4 shadow-soft backdrop-blur sm:p-6">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-slate-600">
                Login is required before starting a mock interview.
              </p>
              <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
                <Timer aria-hidden="true" size={17} />
                Duration updates as you configure
              </div>
            </div>
            <SetupForm />
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
