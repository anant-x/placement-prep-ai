import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { getBillingPlan, type BillingPlan } from "@/lib/billing";
import { hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

type RazorpayOrderResponse = {
  id?: string;
  amount?: number;
  currency?: string;
  error?: { description?: string };
};

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as { planId?: string };
  const plan = getBillingPlan(body.planId);

  if (!plan) {
    return NextResponse.json({ error: "Unknown billing plan." }, { status: 400 });
  }

  const student = await getStudentSession();
  if (!student) {
    const next = encodeURIComponent(`/pricing?checkout=${plan.id}`);
    return NextResponse.json(
      { error: "Login required before payment.", signInUrl: `/sign-in?next=${next}` },
      { status: 401 }
    );
  }

  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
  if (razorpayKeyId && razorpayKeySecret) {
    return createRazorpayOrder(plan, student.userId, student.email, razorpayKeyId, razorpayKeySecret);
  }

  return createStripeSession(request, plan, student);
}

async function createRazorpayOrder(
  plan: BillingPlan,
  userId: string,
  email: string,
  keyId: string,
  keySecret: string
) {
  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "content-type": "application/json"
    },
    body: JSON.stringify({
      amount: plan.unitAmount,
      currency: plan.currency.toUpperCase(),
      receipt: `prepsetu-${plan.id}-${Date.now()}`,
      notes: { plan_id: plan.id, user_id: userId, user_email: email }
    })
  });
  const order = (await response.json()) as RazorpayOrderResponse;

  if (!response.ok || !order.id) {
    return NextResponse.json(
      { error: order.error?.description || "Could not start India checkout. Please retry." },
      { status: 502 }
    );
  }

  return NextResponse.json({
    provider: "razorpay",
    keyId,
    orderId: order.id,
    amount: order.amount || plan.unitAmount,
    currency: order.currency || "INR",
    planId: plan.id,
    name: plan.name,
    description: plan.description,
    email
  });
}

async function createStripeSession(
  request: Request,
  plan: BillingPlan,
  student: { userId: string; email: string }
) {
  const priceId = process.env[plan.priceEnv];

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Secure checkout is not configured." }, { status: 503 });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
  try {
    const session = await getStripe().checkout.sessions.create({
      mode: plan.mode,
      success_url: `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing?checkout=cancelled&plan=${plan.id}`,
      line_items: [priceId
        ? { price: priceId, quantity: 1 }
        : {
            quantity: 1,
            price_data: {
              currency: plan.currency,
              unit_amount: plan.unitAmount,
              product_data: { name: plan.name, description: plan.description }
            }
          }],
      customer_email: student.email,
      client_reference_id: student.userId,
      allow_promotion_codes: true,
      customer_creation: "always",
      metadata: {
        plan_id: plan.id,
        user_id: student.userId,
        user_email: student.email
      },
      payment_method_configuration: process.env.STRIPE_PAYMENT_METHOD_CONFIGURATION || undefined
    });
    if (!session.url) throw new Error("Stripe did not return a checkout URL.");
    return NextResponse.json({ provider: "stripe", url: session.url });
  } catch (error) {
    console.error("Stripe checkout creation failed", error);
    return NextResponse.json(
      { error: "Could not start secure checkout. Please retry." },
      { status: 502 }
    );
  }
}
