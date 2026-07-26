import { ensureDatabaseSchema, getSql } from "@/lib/database";

export type DashboardState = Record<string, unknown>;

type DashboardRow = {
  state: DashboardState;
  updated_at: string | Date;
};

export async function readDashboardState(userId: string) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT state, updated_at
     FROM prepsetu_dashboard_states
     WHERE user_id = $1
     LIMIT 1`,
    [userId]
  )) as DashboardRow[];

  if (!rows[0]) {
    return { state: {}, updatedAt: null };
  }

  return {
    state: isRecord(rows[0].state) ? rows[0].state : {},
    updatedAt: new Date(rows[0].updated_at).toISOString()
  };
}

export async function writeDashboardState(userId: string, state: DashboardState) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `INSERT INTO prepsetu_dashboard_states (user_id, state, updated_at)
     VALUES ($1, $2::jsonb, NOW())
     ON CONFLICT (user_id) DO UPDATE SET
       state = EXCLUDED.state,
       updated_at = NOW()
     RETURNING updated_at`,
    [userId, JSON.stringify(state)]
  )) as Array<{ updated_at: string | Date }>;

  return new Date(rows[0].updated_at).toISOString();
}

export function sanitizeDashboardState(value: unknown): DashboardState {
  if (!isRecord(value)) {
    return {};
  }

  const json = JSON.stringify(value);
  if (json.length > 120_000) {
    throw new Error("Dashboard data is too large.");
  }

  return JSON.parse(json) as DashboardState;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
