import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock3, GraduationCap, ShieldCheck } from "lucide-react";
import { AcceptInstitutionInviteButton } from "@/components/AcceptInstitutionInviteButton";
import { getStudentSession } from "@/lib/auth";
import { readInstitutionInvite } from "@/lib/institutionRepository";

export const metadata: Metadata = { title: "College Batch Invitation", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function InstitutionInvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [invite, session] = await Promise.all([readInstitutionInvite(token), getStudentSession()]);
  const invitePath = `/institution/invite/${encodeURIComponent(token)}`;
  const unavailable = !invite || invite.status === "removed" || invite.institutionStatus !== "active" || Date.parse(invite.expiresAt) <= Date.now();

  return (
    <main className="min-h-[75vh] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl rounded-lg border border-slate-200 bg-white p-6 shadow-soft sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-lg bg-emerald-50 text-emerald-700"><GraduationCap aria-hidden="true" size={25} /></span>
        {unavailable ? <><h1 className="mt-5 text-3xl font-black">This invitation is unavailable.</h1><p className="mt-3 leading-7 text-slate-600">It may have expired, been replaced or the institution access may be paused. Ask your placement team for a new invite link.</p></> : invite.status === "joined" && invite.userId === session?.userId ? <><h1 className="mt-5 text-3xl font-black">You are part of {invite.institutionName}.</h1><p className="mt-3 leading-7 text-slate-600">Your institution-funded interview allowance is active on this PrepSetu account.</p><Link href="/interview/setup" className="lift-button mt-6 inline-flex h-12 items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-black text-white">Start a mock interview</Link></> : !session ? <><h1 className="mt-5 text-3xl font-black">Join the {invite.institutionName} PrepSetu batch.</h1><p className="mt-3 leading-7 text-slate-600">Log in or create your existing PrepSetu account with <strong>{invite.email}</strong>. You will return here to accept the invitation.</p><Link href={`/sign-in?next=${encodeURIComponent(invitePath)}`} className="lift-button mt-6 inline-flex h-12 w-full items-center justify-center rounded-lg bg-slate-950 px-5 text-sm font-black text-white sm:w-auto">Log in or sign up</Link></> : session.email.toLowerCase() !== invite.email ? <><h1 className="mt-5 text-3xl font-black">Use the invited email address.</h1><p className="mt-3 leading-7 text-slate-600">This invite belongs to <strong>{invite.email}</strong>, but you are logged in as <strong>{session.email}</strong>. Log out from the account menu, then return with the invited address.</p></> : <><h1 className="mt-5 text-3xl font-black">Join the {invite.institutionName} PrepSetu batch.</h1><div className="mt-5 grid gap-3 text-sm text-slate-700"><p className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-700" size={18} /> Your existing student login stays unchanged.</p><p className="flex items-start gap-2"><ShieldCheck className="mt-0.5 shrink-0 text-emerald-700" size={18} /> The placement team receives aggregate readiness and can open your mock reports.</p><p className="flex items-start gap-2"><Clock3 className="mt-0.5 shrink-0 text-emerald-700" size={18} /> Invite expires {new Date(invite.expiresAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}.</p></div><AcceptInstitutionInviteButton token={token} /></>}
      </div>
    </main>
  );
}
