import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { isBillingPlanId } from "@/lib/billing";
import { activatePlan } from "@/lib/billingRepository";
import { hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  }

  const student = await getStudentSession();
  if (!student) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    paymentId?: string;
    orderId?: string;
    signature?: string;
    planId?: string;
  };
  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (
    !secret ||
    !body.paymentId ||
    !body.orderId ||
    !body.signature ||
    !isBillingPlanId(body.planId)
  ) {
    return NextResponse.json({ error: "Invalid payment confirmation." }, { status: 400 });
  }

  const expected = createHmac("sha256", secret)
    .update(`${body.orderId}|${body.paymentId}`)
    .digest("hex");
  const expectedBuffer = Buffer.from(expected, "utf8");
  const suppliedBuffer = Buffer.from(body.signature, "utf8");
  const verified =
    expectedBuffer.length === suppliedBuffer.length &&
    timingSafeEqual(expectedBuffer, suppliedBuffer);

  if (!verified) {
    return NextResponse.json({ error: "Payment signature verification failed." }, { status: 400 });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId) {
    return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });
  }
  const orderResponse = await fetch(`https://api.razorpay.com/v1/orders/${encodeURIComponent(body.orderId)}`, {
    headers: { authorization: `Basic ${Buffer.from(`${keyId}:${secret}`).toString("base64")}` },
    cache: "no-store"
  });
  const order = (await orderResponse.json()) as {
    status?: string;
    notes?: { user_id?: string; plan_id?: string };
  };
  if (
    !orderResponse.ok ||
    order.status !== "paid" ||
    order.notes?.user_id !== student.userId ||
    order.notes?.plan_id !== body.planId
  ) {
    return NextResponse.json({ error: "Payment order does not match this account or plan." }, { status: 400 });
  }

  await activatePlan({
    userId: student.userId,
    planId: body.planId,
    provider: "razorpay",
    externalPaymentId: body.paymentId
  });

  return NextResponse.json({
    redirectUrl: `/billing/success?provider=razorpay&plan=${body.planId}&payment_id=${encodeURIComponent(body.paymentId)}`
  });
}
