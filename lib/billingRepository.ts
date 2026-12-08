import { randomUUID } from "crypto";
import { BILLING_PLANS, type BillingPlanId } from "@/lib/billing";
import { ensureDatabaseSchema, getSql } from "@/lib/database";

type EntitlementRow = {
  id: string;
  plan_id: BillingPlanId;
  provider: string;
  external_payment_id: string;
  amount: number;
  currency: string;
  started_at: string | Date;
  expires_at: string | Date;
  used: number | string;
};

export type BillingOverview = {
  plan: {
    id: BillingPlanId;
    name: string;
    provider: string;
    paymentReference: string;
    startedAt: string;
    expiresAt: string;
    mockLimit: number;
    mocksUsed: number;
    mocksRemaining: number;
  } | null;
  institution: {
    id: string;
    name: string;
    mockLimit: number;
    mocksUsed: number;
    mocksRemaining: number;
    accessExpiresAt: string;
  } | null;
  diagnosticUsed: boolean;
  canStartMock: boolean;
};

export async function activatePlan({
  userId,
  planId,
  provider,
  externalPaymentId
}: {
  userId: string;
  planId: BillingPlanId;
  provider: "stripe" | "razorpay";
  externalPaymentId: string;
}) {
  await ensureDatabaseSchema();
  const plan = BILLING_PLANS[planId];
  const startedAt = new Date();
  const expiresAt = new Date(startedAt);
  expiresAt.setUTCDate(expiresAt.getUTCDate() + plan.durationDays);

  const rows = (await getSql().query(
    `INSERT INTO prepsetu_plan_entitlements (
       id, user_id, plan_id, provider, external_payment_id,
       amount, currency, started_at, expires_at
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8::timestamptz, $9::timestamptz)
     ON CONFLICT (provider, external_payment_id) DO UPDATE SET
       external_payment_id = EXCLUDED.external_payment_id
     RETURNING id`,
    [
      randomUUID(),
      userId,
      planId,
      provider,
      externalPaymentId,
      plan.unitAmount,
      plan.currency,
      startedAt.toISOString(),
      expiresAt.toISOString()
    ]
  )) as Array<{ id: string }>;

  return rows[0]?.id || null;
}

export async function getBillingOverview(userId: string): Promise<BillingOverview> {
  await ensureDatabaseSchema();
  const [entitlementRows, diagnosticResult, institutionResult] = await Promise.all([
    getSql().query(
      `SELECT e.id, e.plan_id, e.provider, e.external_payment_id, e.amount,
              e.currency, e.started_at, e.expires_at,
              COUNT(a.session_id)::int AS used
       FROM prepsetu_plan_entitlements e
       LEFT JOIN prepsetu_mock_attempts a ON a.entitlement_id = e.id
       WHERE e.user_id = $1 AND e.expires_at > NOW()
       GROUP BY e.id
       ORDER BY e.expires_at DESC
       LIMIT 1`,
      [userId]
    ),
    getSql().query(
      `SELECT EXISTS (
         SELECT 1 FROM prepsetu_mock_attempts
         WHERE user_id = $1 AND access_source = 'diagnostic'
       ) AS used`,
      [userId]
    ),
    getSql().query(
      `SELECT i.id, i.name, i.per_student_mock_limit, i.access_expires_at,
              COUNT(a.session_id)::int AS used
       FROM prepsetu_institution_students s
       JOIN prepsetu_institutions i ON i.id = s.institution_id
       LEFT JOIN prepsetu_mock_attempts a
         ON a.institution_id = i.id AND a.user_id = s.user_id
       WHERE s.user_id = $1
         AND s.status = 'joined'
         AND i.status = 'active'
         AND i.access_expires_at > NOW()
       GROUP BY i.id
       LIMIT 1`,
      [userId]
    )
  ]);
  const entitlements = entitlementRows as unknown as EntitlementRow[];
  const diagnosticRows = diagnosticResult as unknown as Array<{ used: boolean }>;
  const institutionRows = institutionResult as unknown as Array<{
    id: string;
    name: string;
    per_student_mock_limit: number;
    access_expires_at: string | Date;
    used: number;
  }>;

  const row = entitlements[0];
  const diagnosticUsed = Boolean(diagnosticRows[0]?.used);
  const institutionRow = institutionRows[0];
  const institutionUsed = Number(institutionRow?.used || 0);
  const institution = institutionRow
    ? {
        id: institutionRow.id,
        name: institutionRow.name,
        mockLimit: Number(institutionRow.per_student_mock_limit),
        mocksUsed: institutionUsed,
        mocksRemaining: Math.max(0, Number(institutionRow.per_student_mock_limit) - institutionUsed),
        accessExpiresAt: new Date(institutionRow.access_expires_at).toISOString()
      }
    : null;
  if (!row) {
    return {
      plan: null,
      institution,
      diagnosticUsed,
      canStartMock: Boolean(institution?.mocksRemaining) || !diagnosticUsed
    };
  }

  const plan = BILLING_PLANS[row.plan_id];
  const mocksUsed = Number(row.used || 0);
  const mocksRemaining = Math.max(0, plan.mockLimit - mocksUsed);
  return {
    plan: {
      id: row.plan_id,
      name: plan.name,
      provider: row.provider,
      paymentReference: maskReference(row.external_payment_id),
      startedAt: new Date(row.started_at).toISOString(),
      expiresAt: new Date(row.expires_at).toISOString(),
      mockLimit: plan.mockLimit,
      mocksUsed,
      mocksRemaining
    },
    institution,
    diagnosticUsed,
    canStartMock: mocksRemaining > 0 || Boolean(institution?.mocksRemaining) || !diagnosticUsed
  };
}

export async function getReservedInterviewSource(userId: string, sessionId: string) {
  await ensureDatabaseSchema();
  const existing = (await getSql().query(
    `SELECT access_source FROM prepsetu_mock_attempts
     WHERE session_id = $1 AND user_id = $2
     LIMIT 1`,
    [sessionId, userId]
  )) as Array<{ access_source: "diagnostic" | "paid" | "institution" }>;
  return existing[0]?.access_source ?? null;
}

export async function reserveInterviewAttempt(userId: string, sessionId: string) {
  const existing = await getReservedInterviewSource(userId, sessionId);
  if (existing) {
    return { allowed: true, source: existing } as const;
  }

  const sql = getSql();
  const paidRows = (await sql.query(
    `WITH available AS (
       SELECT e.id, e.plan_id
       FROM prepsetu_plan_entitlements e
       WHERE e.user_id = $2
         AND e.expires_at > NOW()
         AND (
           SELECT COUNT(*) FROM prepsetu_mock_attempts a
           WHERE a.entitlement_id = e.id
         ) < CASE e.plan_id
           WHEN 'monthly' THEN 8
           WHEN 'quarterly' THEN 30
           WHEN 'urgent' THEN 3
           ELSE 0
         END
       ORDER BY e.expires_at ASC
       LIMIT 1
     )
     INSERT INTO prepsetu_mock_attempts (
       session_id, user_id, access_source, entitlement_id
     )
     SELECT $1, $2, 'paid', available.id FROM available
     ON CONFLICT (session_id) DO NOTHING
     RETURNING access_source`,
    [sessionId, userId]
  )) as Array<{ access_source: "paid" }>;
  if (paidRows[0]) {
    return { allowed: true, source: "paid" } as const;
  }

  const institutionRows = (await sql.query(
    `WITH available AS (
       SELECT i.id
       FROM prepsetu_institution_students s
       JOIN prepsetu_institutions i ON i.id = s.institution_id
       WHERE s.user_id = $2
         AND s.status = 'joined'
         AND i.status = 'active'
         AND i.access_expires_at > NOW()
         AND (
           SELECT COUNT(*) FROM prepsetu_mock_attempts a
           WHERE a.user_id = $2 AND a.institution_id = i.id
         ) < i.per_student_mock_limit
       LIMIT 1
     )
     INSERT INTO prepsetu_mock_attempts (
       session_id, user_id, access_source, institution_id
     )
     SELECT $1, $2, 'institution', available.id FROM available
     ON CONFLICT (session_id) DO NOTHING
     RETURNING access_source`,
    [sessionId, userId]
  )) as Array<{ access_source: "institution" }>;
  if (institutionRows[0]) {
    return { allowed: true, source: "institution" } as const;
  }

  try {
    const diagnosticRows = (await sql.query(
      `INSERT INTO prepsetu_mock_attempts (session_id, user_id, access_source)
       VALUES ($1, $2, 'diagnostic')
       ON CONFLICT (session_id) DO NOTHING
       RETURNING access_source`,
      [sessionId, userId]
    )) as Array<{ access_source: "diagnostic" }>;
    if (diagnosticRows[0]) {
      return { allowed: true, source: "diagnostic" } as const;
    }
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }

  return { allowed: false, source: null } as const;
}

export async function completeInterviewAttempt(userId: string, sessionId: string) {
  await ensureDatabaseSchema();
  await getSql().query(
    `UPDATE prepsetu_mock_attempts
     SET completed_at = COALESCE(completed_at, NOW())
     WHERE session_id = $1 AND user_id = $2`,
    [sessionId, userId]
  );
}

function maskReference(value: string) {
  return value.length <= 10 ? value : `${value.slice(0, 5)}...${value.slice(-4)}`;
}

function isUniqueViolation(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "23505");
}
