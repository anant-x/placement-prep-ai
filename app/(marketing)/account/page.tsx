import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarDays, CircleGauge, CreditCard } from "lucide-react";
import { AccountActions } from "@/components/AccountActions";
import { getAccountOverview } from "@/lib/accountRepository";
import { getStudentSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Account & Plan",
  description: "Manage your PrepSetu account, plan access and personal data.",
  robots: { index: false, follow: false, noarchive: true }
};

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getStudentSession();
  if (!session) redirect("/sign-in?next=%2Faccount");
  const overview = await getAccountOverview(session.userId);
  const plan = overview.billing.plan;
  const institution = overview.billing.institution;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-black uppercase text-emerald-700">Account</p>
        <h1 className="mt-2 text-4xl font-black text-slate-950">{session.name}&apos;s PrepSetu account</h1>
        <p className="mt-3 text-slate-600">{session.email} · Member since {formatDate(session.createdAt)}</p>

        <section id="billing" className="mt-8 rounded-lg bg-slate-950 p-6 text-white">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-black uppercase text-teal-100"><CreditCard size={17} /> Plan & usage</p>
              <h2 className="mt-2 text-3xl font-black">{plan ? plan.name : institution ? `${institution.name} access` : overview.billing.diagnosticUsed ? "No active plan" : "Free diagnostic available"}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-white/70">
                {plan
                  ? `${plan.mocksRemaining} of ${plan.mockLimit} mocks remain until ${formatDate(plan.expiresAt)}.`
                  : institution
                    ? `${institution.mocksRemaining} of ${institution.mockLimit} institution-funded mocks remain until ${formatDate(institution.accessExpiresAt)}.`
                  : overview.billing.diagnosticUsed
                    ? "Your diagnostic mock has been used. Choose a plan to continue practising."
                    : "Your account includes one full diagnostic mock before payment."}
              </p>
            </div>
            <Link href={overview.billing.canStartMock ? "/interview/setup" : "/pricing"} className="lift-button inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-white px-5 text-sm font-black text-slate-950">
              {overview.billing.canStartMock ? "Start a mock" : "Choose a plan"}<ArrowRight size={18} />
            </Link>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <AccountMetric icon={CircleGauge} label="Completed mocks" value={String(overview.completedMocks)} />
            <AccountMetric icon={CalendarDays} label="Access expires" value={plan ? formatDate(plan.expiresAt) : institution ? formatDate(institution.accessExpiresAt) : "No active plan"} />
            <AccountMetric icon={CreditCard} label="Access source" value={plan ? plan.paymentReference : institution ? "College batch" : "Not applicable"} />
          </div>
        </section>

        <div className="mt-8"><AccountActions initialName={session.name} /></div>
      </div>
    </main>
  );
}

function AccountMetric({ icon: Icon, label, value }: { icon: typeof CreditCard; label: string; value: string }) {
  return <div className="rounded-lg border border-white/10 bg-white/5 p-4"><Icon className="text-teal-100" size={18} /><p className="mt-3 text-xs font-black uppercase text-white/50">{label}</p><p className="mt-1 font-black">{value}</p></div>;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value));
}
