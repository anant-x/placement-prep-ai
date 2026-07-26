import { ensureDatabaseSchema, getSql } from "@/lib/database";
import { readDashboardState } from "@/lib/dashboardRepository";
import { getBillingOverview } from "@/lib/billingRepository";

export async function exportStudentAccount(userId: string) {
  await ensureDatabaseSchema();
  const [userRows, dashboard, sessions, entitlements, attempts, tickets] = await Promise.all([
    getSql().query(
      `SELECT id, email, name, created_at, updated_at
       FROM prepsetu_users WHERE id = $1 LIMIT 1`,
      [userId]
    ),
    readDashboardState(userId),
    getSql().query(
      `SELECT id, payload, created_at
       FROM prepsetu_session_logs
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    ),
    getSql().query(
      `SELECT plan_id, provider, external_payment_id, amount, currency,
              started_at, expires_at, created_at
       FROM prepsetu_plan_entitlements
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    ),
    getSql().query(
      `SELECT session_id, access_source, started_at, completed_at
       FROM prepsetu_mock_attempts
       WHERE user_id = $1
       ORDER BY started_at DESC`,
      [userId]
    ),
    getSql().query(
      `SELECT reference, category, subject, message, status, created_at, updated_at
       FROM prepsetu_support_tickets
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    )
  ]);

  return {
    exportedAt: new Date().toISOString(),
    account: userRows[0] || null,
    dashboard,
    interviewSessions: sessions,
    planEntitlements: entitlements,
    mockAttempts: attempts,
    supportTickets: tickets
  };
}

export async function getAccountOverview(userId: string) {
  await ensureDatabaseSchema();
  const [billing, sessionResult] = await Promise.all([
    getBillingOverview(userId),
    getSql().query(
      `SELECT COUNT(*)::int AS completed
       FROM prepsetu_mock_attempts
       WHERE user_id = $1 AND completed_at IS NOT NULL`,
      [userId]
    )
  ]);
  const sessionRows = sessionResult as unknown as Array<{ completed: number }>;

  return {
    billing,
    completedMocks: Number(sessionRows[0]?.completed || 0)
  };
}
