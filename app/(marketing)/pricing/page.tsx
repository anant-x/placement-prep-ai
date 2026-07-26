import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock3,
  CreditCard,
  GraduationCap,
  Landmark,
  Layers3,
  Smartphone
} from "lucide-react";
import {
  BillingAutoCheckout,
  BillingCheckoutButton
} from "@/components/BillingCheckoutButton";
import { Reveal } from "@/components/Reveal";
import { isBillingPlanId, type BillingPlanId } from "@/lib/billing";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "PrepSetu pricing for monthly placement practice, 3-month preparation, urgent interview prep and college batches."
};

const plans = [
  {
    name: "30-Day Practice",
    price: "₹299",
    cadence: "/ 30 days",
    body: "For students who want steady weekly mock interviews without auto-renewal.",
    icon: Layers3,
    billingPlanId: "monthly" as BillingPlanId,
    cta: "Start 30-Day Practice",
    features: [
      "8 mock interviews over 30 days",
      "Interview-date countdown",
      "Resume interrogation + project defence",
      "Weak-answer retry comparisons",
      "Company readiness + shareable reports"
    ]
  },
  {
    name: "3-Month Sprint",
    price: "₹699",
    cadence: "/ 3 months",
    body: "Best for a full placement season with repeated mocks and progress tracking.",
    icon: GraduationCap,
    billingPlanId: "quarterly" as BillingPlanId,
    cta: "Start 3-Month Sprint",
    featured: true,
    features: [
      "30 mock interviews across 3 months",
      "Daily placement streak",
      "Answer transcript review and weak-answer retries",
      "Resume, project and HR story tools",
      "Company readiness and mentor reports"
    ]
  },
  {
    name: "Interview in 2-3 Days",
    price: "₹149",
    cadence: " one-time",
    body: "A fast prep pack for students with a campus interview this week.",
    icon: Clock3,
    billingPlanId: "urgent" as BillingPlanId,
    cta: "Start Urgent Prep",
    features: [
      "3 focused mocks over 72 hours",
      "Company-specific setup",
      "One useful task each day",
      "HR story + project defence drills",
      "Last-day shareable readiness report"
    ]
  },
  {
    name: "College Batch",
    price: "Custom",
    cadence: " / batch",
    body: "For placement cells that need batch readiness distribution and intervention planning.",
    icon: GraduationCap,
    href: "/colleges",
    cta: "View College Plan",
    features: [
      "Batch readiness dashboard",
      "Topic gap distribution",
      "Completion-consistent batch metrics",
      "Shareable coordinator reports",
      "Placement clinic recommendations"
    ]
  }
];

type PricingSearchParams = { checkout?: string | string[] };
type Props = { searchParams?: Promise<PricingSearchParams> };

function getCheckoutPlan(searchParams?: PricingSearchParams) {
  const checkout = Array.isArray(searchParams?.checkout)
    ? searchParams?.checkout[0]
    : searchParams?.checkout;

  return isBillingPlanId(checkout) ? checkout : null;
}

export default async function PricingPage({ searchParams }: Props) {
  const checkoutConfigured = Boolean(
    (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) ||
      process.env.STRIPE_SECRET_KEY
  );
  const checkoutPlan = getCheckoutPlan(await searchParams);

  return (
    <main className="min-h-screen px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-black uppercase text-emerald-700">
            Pricing
          </p>
          <h1 className="mt-3 text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
            Pick the placement-prep plan that matches your deadline.
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-700">
            A 30-day pack for consistency, a 3-month sprint for placement season,
            or urgent preparation when the interview is in the next few days.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Supported payment methods">
            {process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET ? (
              <>
                <PaymentMethod icon={Smartphone} label="UPI" emphasized />
                <PaymentMethod icon={CreditCard} label="Cards" />
                <PaymentMethod icon={Landmark} label="Net banking" />
              </>
            ) : (
              <PaymentMethod icon={CreditCard} label="Secure Stripe checkout" emphasized />
            )}
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Available payment methods are shown by the secure checkout provider and can vary by bank, device and eligibility.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-4">
          {plans.map((plan) => (
            <Reveal key={plan.name}>
              <PlanCard
                plan={plan}
                checkoutConfigured={checkoutConfigured}
              />
            </Reveal>
          ))}
        </div>

        <BillingAutoCheckout
          planId={checkoutPlan}
          checkoutConfigured={checkoutConfigured}
        />

        <Reveal className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-7 text-emerald-950">
          Every account includes one full diagnostic mock before payment. Student
          plans are one-time purchases, do not auto-renew, and activate only after
          the payment provider confirms success. College access is quoted by cohort size.
        </Reveal>

        <Reveal className="mt-12 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <caption className="mb-4 text-left text-2xl font-black text-slate-950">Plan comparison</caption>
            <thead><tr className="border-b border-slate-300"><th className="p-3">Plan</th><th className="p-3">Access</th><th className="p-3">Mocks</th><th className="p-3">Best for</th><th className="p-3">Renewal</th></tr></thead>
            <tbody>
              <ComparisonRow plan="Diagnostic" access="Account lifetime" mocks="1" bestFor="Testing the complete report" renewal="Free once" />
              <ComparisonRow plan="30-Day Practice" access="30 days" mocks="8" bestFor="Weekly consistency" renewal="None" />
              <ComparisonRow plan="3-Month Sprint" access="90 days" mocks="30" bestFor="Placement season" renewal="None" />
              <ComparisonRow plan="Interview in 2-3 Days" access="72 hours" mocks="3" bestFor="Immediate interview" renewal="None" />
            </tbody>
          </table>
        </Reveal>
      </div>
    </main>
  );
}

function ComparisonRow({ plan, access, mocks, bestFor, renewal }: { plan: string; access: string; mocks: string; bestFor: string; renewal: string }) {
  return <tr className="border-b border-slate-200 bg-white"><th className="p-3 font-black text-slate-950">{plan}</th><td className="p-3 text-slate-700">{access}</td><td className="p-3 text-slate-700">{mocks}</td><td className="p-3 text-slate-700">{bestFor}</td><td className="p-3 text-slate-700">{renewal}</td></tr>;
}

function PlanCard({
  plan,
  checkoutConfigured
}: {
  plan: (typeof plans)[number];
  checkoutConfigured: boolean;
}) {
  const Icon = plan.icon;

  return (
    <article
      className={`lift-card flex h-full flex-col rounded-lg border bg-white p-6 shadow-soft ${
        plan.featured
          ? "border-emerald-500 ring-2 ring-emerald-500/15"
          : "border-slate-200"
      }`}
    >
      {plan.featured ? (
        <span className="mb-4 w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">
          Best value
        </span>
      ) : null}
      <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-white">
        <Icon aria-hidden="true" size={21} />
      </span>
      <h2 className="mt-5 text-2xl font-black text-slate-950">{plan.name}</h2>
      <p className="mt-3 text-4xl font-black text-slate-950">
        {plan.price}
        <span className="text-sm font-bold text-slate-500">{plan.cadence}</span>
      </p>
      <p className="mt-4 min-h-24 text-sm leading-7 text-slate-600">
        {plan.body}
      </p>
      <ul className="mt-5 flex-1 space-y-3">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-slate-700">
            <Check size={16} className="mt-0.5 shrink-0 text-emerald-600" />
            {feature}
          </li>
        ))}
      </ul>
      {"billingPlanId" in plan ? (
        <BillingCheckoutButton
          planId={plan.billingPlanId as BillingPlanId}
          featured={plan.featured}
          checkoutConfigured={checkoutConfigured}
        >
          {plan.cta}
        </BillingCheckoutButton>
      ) : (
        <Link
          href={plan.href}
          className="lift-button mt-7 inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white text-sm font-black text-slate-950"
        >
          {plan.cta}
          <ArrowRight aria-hidden="true" size={17} />
        </Link>
      )}
    </article>
  );
}

function PaymentMethod({
  icon: Icon,
  label,
  emphasized = false
}: {
  icon: typeof Smartphone;
  label: string;
  emphasized?: boolean;
}) {
  return (
    <span
      className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm font-black ${
        emphasized
          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
          : "border-slate-200 bg-white text-slate-700"
      }`}
    >
      <Icon aria-hidden="true" size={17} />
      {label}
    </span>
  );
}
