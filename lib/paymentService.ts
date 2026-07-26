import "server-only";
import type Stripe from "stripe";
import { isBillingPlanId } from "@/lib/billing";
import { activatePlan } from "@/lib/billingRepository";
import { getStripe } from "@/lib/stripe";

export async function activateStripeCheckout({
  sessionId,
  userId,
  email
}: {
  sessionId: string;
  userId: string;
  email: string;
}) {
  const checkout = await getStripe().checkout.sessions.retrieve(sessionId);
  return activateCheckoutObject(checkout, { expectedUserId: userId, expectedEmail: email });
}

export async function activateStripeWebhook(checkout: Stripe.Checkout.Session) {
  return activateCheckoutObject(checkout);
}

async function activateCheckoutObject(
  checkout: Stripe.Checkout.Session,
  expected?: { expectedUserId: string; expectedEmail: string }
) {
  const planId = checkout.metadata?.plan_id;
  const userId = checkout.metadata?.user_id || checkout.client_reference_id;
  const checkoutEmail = checkout.customer_details?.email || checkout.customer_email;

  if (checkout.payment_status !== "paid") {
    throw new Error("Payment is not marked as paid.");
  }
  if (!isBillingPlanId(planId) || !userId) {
    throw new Error("Checkout metadata is incomplete.");
  }
  if (expected && userId !== expected.expectedUserId) {
    throw new Error("Checkout does not belong to this account.");
  }
  if (
    expected &&
    checkoutEmail &&
    checkoutEmail.toLowerCase() !== expected.expectedEmail.toLowerCase()
  ) {
    throw new Error("Checkout email does not match this account.");
  }

  await activatePlan({
    userId,
    planId,
    provider: "stripe",
    externalPaymentId:
      typeof checkout.payment_intent === "string"
        ? checkout.payment_intent
        : checkout.id
  });

  return { planId };
}
