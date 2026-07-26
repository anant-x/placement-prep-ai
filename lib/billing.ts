export type BillingPlanId = "monthly" | "quarterly" | "urgent";

export type BillingPlan = {
  id: BillingPlanId;
  name: string;
  mode: "payment" | "subscription";
  priceEnv: string;
  currency: "inr";
  unitAmount: number;
  description: string;
  durationDays: number;
  mockLimit: number;
  recurring?: {
    interval: "month";
    intervalCount: number;
  };
};

export const BILLING_PLANS: Record<BillingPlanId, BillingPlan> = {
  monthly: {
    id: "monthly",
    name: "30-Day Practice",
    mode: "payment",
    priceEnv: "STRIPE_PRICE_30_DAY",
    currency: "inr",
    unitAmount: 29900,
    description: "Thirty days of placement mock interview practice",
    durationDays: 30,
    mockLimit: 8
  },
  quarterly: {
    id: "quarterly",
    name: "3-Month Sprint",
    mode: "payment",
    priceEnv: "STRIPE_PRICE_QUARTERLY",
    currency: "inr",
    unitAmount: 69900,
    description: "Three-month placement season preparation access",
    durationDays: 90,
    mockLimit: 30
  },
  urgent: {
    id: "urgent",
    name: "Interview in 2-3 Days",
    mode: "payment",
    priceEnv: "STRIPE_PRICE_URGENT",
    currency: "inr",
    unitAmount: 14900,
    description: "Urgent 72-hour interview preparation pack",
    durationDays: 3,
    mockLimit: 3
  }
};

export function isBillingPlanId(value: unknown): value is BillingPlanId {
  return (
    value === "monthly" ||
    value === "quarterly" ||
    value === "urgent"
  );
}

export function getBillingPlan(value: unknown) {
  return isBillingPlanId(value) ? BILLING_PLANS[value] : null;
}
