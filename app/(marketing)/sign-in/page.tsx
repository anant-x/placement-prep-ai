import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Login or Sign Up",
  description:
    "Create a PrepSetu account or log in to start placement mock interviews."
};

type SignInSearchParams = { next?: string | string[] };
type Props = { searchParams?: Promise<SignInSearchParams> };

function getSafeNext(searchParams?: SignInSearchParams) {
  const next = Array.isArray(searchParams?.next)
    ? searchParams?.next[0]
    : searchParams?.next;

  if (!next || !next.startsWith("/") || next.startsWith("//")) {
    return "/interview/setup";
  }

  return next;
}

export default async function SignInPage({ searchParams }: Props) {
  const next = getSafeNext(await searchParams);

  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <Reveal>
          <p className="text-sm font-black uppercase text-emerald-700">
            Account required
          </p>
          <h1 className="mt-3 text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
            Log in before starting a mock interview.
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-700">
            PrepSetu uses your account cookie to keep the interview flow stable,
            prevent guest-only attempts, and remember your preparation context.
          </p>
          <div className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck
                aria-hidden="true"
                size={22}
                className="mt-0.5 shrink-0 text-emerald-700"
              />
              <p className="text-sm leading-7 text-slate-700">
                PrepSetu keeps you signed in on this device with a secure
                HTTP-only cookie, so refreshing the page will not interrupt your
                interview setup.
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <AuthForm next={next} />
        </Reveal>
      </div>
    </main>
  );
}
