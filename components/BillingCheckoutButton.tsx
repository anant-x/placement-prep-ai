"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { BillingPlanId } from "@/lib/billing";

type CheckoutResponse = {
  provider?: "stripe" | "razorpay";
  url?: string;
  error?: string;
  signInUrl?: string;
  keyId?: string;
  orderId?: string;
  amount?: number;
  currency?: string;
  planId?: BillingPlanId;
  name?: string;
  description?: string;
  email?: string;
};

type RazorpayResult = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { email: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (result: RazorpayResult) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

type BillingCheckoutButtonProps = {
  planId: BillingPlanId;
  children: string;
  featured?: boolean;
  checkoutConfigured: boolean;
};

export function BillingCheckoutButton({
  planId,
  children,
  featured,
  checkoutConfigured
}: BillingCheckoutButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");

    try {
      const data = await requestCheckout(planId);
      if (data.provider === "stripe" && data.url) {
        window.location.href = data.url;
        return;
      }
      if (data.provider === "razorpay") {
        await openRazorpay(
          data,
          () => setLoading(false),
          (message) => {
            setError(message);
            setLoading(false);
          }
        );
        return;
      }
      throw new Error("Could not start payment.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not start payment.");
      setLoading(false);
    }
  }

  return (
    <div className="mt-7">
      <button
        type="button"
        onClick={() => void startCheckout()}
        disabled={loading || !checkoutConfigured}
        className={`lift-button inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-black disabled:cursor-not-allowed disabled:opacity-55 ${
          featured ? "bg-slate-950 text-white" : "border border-slate-300 bg-white text-slate-950"
        }`}
      >
        {loading ? <Loader2 aria-hidden="true" size={17} className="animate-spin" /> : null}
        {loading ? "Opening secure checkout..." : children}
        {!loading ? <ArrowRight aria-hidden="true" size={17} /> : null}
      </button>
      {!checkoutConfigured ? (
        <p className="mt-2 text-xs font-semibold leading-5 text-amber-700">
          Online checkout is temporarily unavailable. Contact support for access.
        </p>
      ) : null}
      {error ? <p className="mt-2 text-xs font-semibold leading-5 text-amber-700">{error}</p> : null}
    </div>
  );
}

export function BillingAutoCheckout({
  planId,
  checkoutConfigured
}: {
  planId?: BillingPlanId | null;
  checkoutConfigured: boolean;
}) {
  const [message, setMessage] = useState("");
  const startedRef = useRef(false);

  useEffect(() => {
    if (!planId || startedRef.current) return;
    startedRef.current = true;
    if (!checkoutConfigured) {
      setMessage("Online checkout is temporarily unavailable.");
      return;
    }

    requestCheckout(planId)
      .then(async (data) => {
        if (data.provider === "stripe" && data.url) {
          window.location.href = data.url;
          return;
        }
        if (data.provider === "razorpay") {
          await openRazorpay(
            data,
            () => setMessage("Checkout closed. Choose a plan when ready."),
            setMessage
          );
          return;
        }
        setMessage("Could not start secure checkout.");
      })
      .catch((caught) => setMessage(caught instanceof Error ? caught.message : "Could not start secure checkout."));
  }, [checkoutConfigured, planId]);

  if (!planId || !message) return null;
  return <div className="mt-8 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold leading-7 text-amber-950">{message}</div>;
}

async function requestCheckout(planId: BillingPlanId) {
  const response = await fetch("/api/billing/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ planId })
  });
  const data = (await response.json()) as CheckoutResponse;

  if (response.status === 401 && data.signInUrl) {
    window.location.href = data.signInUrl;
    return new Promise<CheckoutResponse>(() => undefined);
  }
  if (!response.ok) throw new Error(data.error || "Could not start payment.");
  return data;
}

async function openRazorpay(
  data: CheckoutResponse,
  onDismiss: () => void,
  onError: (message: string) => void
) {
  if (!data.keyId || !data.orderId || !data.amount || !data.currency || !data.planId) {
    throw new Error("India checkout returned incomplete order details.");
  }
  await loadRazorpayScript();
  if (!window.Razorpay) throw new Error("India checkout could not load.");

  const checkout = new window.Razorpay({
    key: data.keyId,
    amount: data.amount,
    currency: data.currency,
    name: "PrepSetu",
    description: data.description || data.name || "Placement preparation access",
    order_id: data.orderId,
    prefill: { email: data.email || "" },
    theme: { color: "#059669" },
    modal: { ondismiss: onDismiss },
    handler: (result) => {
      void verifyRazorpayPayment(data.planId!, result).catch((caught) =>
        onError(caught instanceof Error ? caught.message : "Payment verification failed.")
      );
    }
  });
  checkout.open();
}

async function verifyRazorpayPayment(planId: BillingPlanId, result: RazorpayResult) {
  const response = await fetch("/api/billing/verify", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      planId,
      paymentId: result.razorpay_payment_id,
      orderId: result.razorpay_order_id,
      signature: result.razorpay_signature
    })
  });
  const data = (await response.json()) as { redirectUrl?: string; error?: string };
  if (!response.ok || !data.redirectUrl) {
    throw new Error(data.error || "Payment verification failed.");
  }
  window.location.href = data.redirectUrl;
}

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve();
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("India checkout could not load.")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("India checkout could not load."));
    document.body.appendChild(script);
  });
}
