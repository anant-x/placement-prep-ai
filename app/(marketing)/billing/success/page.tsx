import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { redirect } from "next/navigation";
import { Reveal } from "@/components/Reveal";
import { getStudentSession } from "@/lib/auth";
import { getBillingOverview } from "@/lib/billingRepository";
import { activateStripeCheckout } from "@/lib/paymentService";

export const metadata: Metadata = {
  title: "Payment Successful",
  description: "Your PrepSetu payment was completed successfully."
};

type Props = { searchParams?: Promise<{ session_id?: string | string[]; provider?: string | string[] }> };

export const dynamic = "force-dynamic";

export default async function BillingSuccessPage({ searchParams }: Props) {
  const student = await getStudentSession();
  if (!student) redirect("/sign-in?next=%2Faccount%23billing");
  const params = await searchParams;
  const sessionId = first(params?.session_id);
  const provider = first(params?.provider);
  let activated = false;
  let activationError = "";

  if (sessionId) {
    try {
      await activateStripeCheckout({ sessionId, userId: student.userId, email: student.email });
      activated = true;
    } catch (error) {
      console.error("Stripe success verification failed", error);
      activationError = "We could not verify this checkout yet. No plan has been shown as active. Use billing support with your payment reference.";
    }
  } else if (provider === "razorpay") {
    activated = Boolean((await getBillingOverview(student.userId)).plan);
    if (!activated) activationError = "The payment confirmation did not create plan access. Use billing support with your payment reference.";
  }

  return (
    <main className="min-h-screen px-4 py-16 sm:px-6 lg:px-8">
      <Reveal className="mx-auto max-w-2xl rounded-lg border border-emerald-200 bg-white p-8 text-center shadow-soft">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
          <CheckCircle2 aria-hidden="true" size={28} />
        </span>
        <p className="mt-6 text-sm font-black uppercase text-emerald-700">
          {activated ? "Payment verified" : "Verification needed"}
        </p>
        <h1 className="mt-3 text-4xl font-black text-slate-950">
          {activated ? "Your PrepSetu plan is ready." : "Your plan is not active yet."}
        </h1>
        <p className="mt-4 text-base leading-7 text-slate-700">
          {activated
            ? "Your plan has been linked to this account. The account page now shows the expiry date and remaining mocks."
            : activationError || "This page needs a valid payment confirmation before plan access can start."}
        </p>
        <Link
          href={activated ? "/interview/setup" : "/contact?topic=billing"}
          className="lift-button mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-slate-950 px-6 text-sm font-black text-white"
        >
          {activated ? "Start Interview" : "Open billing support"}
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </Reveal>
    </main>
  );
}

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}
