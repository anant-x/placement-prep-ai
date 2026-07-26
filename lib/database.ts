import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let sqlClient: NeonQueryFunction<false, false> | null = null;
let schemaPromise: Promise<void> | null = null;

export class DatabaseUnavailableError extends Error {
  constructor() {
    super("PrepSetu storage is not configured. Add DATABASE_URL in Vercel.");
    this.name = "DatabaseUnavailableError";
  }
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
}

export function getSql() {
  if (sqlClient) {
    return sqlClient;
  }

  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new DatabaseUnavailableError();
  }

  sqlClient = neon(connectionString);
  return sqlClient;
}

export function ensureDatabaseSchema() {
  if (!schemaPromise) {
    schemaPromise = createSchema().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }

  return schemaPromise;
}

async function createSchema() {
  const sql = getSql();

  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_dashboard_states (
      user_id TEXT PRIMARY KEY REFERENCES prepsetu_users(id) ON DELETE CASCADE,
      state JSONB NOT NULL DEFAULT '{}'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_session_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES prepsetu_users(id) ON DELETE SET NULL,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await sql.query(`
    CREATE INDEX IF NOT EXISTS prepsetu_session_logs_created_at_idx
    ON prepsetu_session_logs (created_at DESC)
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_auth_limits (
      key_hash TEXT PRIMARY KEY,
      attempts INTEGER NOT NULL DEFAULT 0,
      window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_plan_entitlements (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES prepsetu_users(id) ON DELETE CASCADE,
      plan_id TEXT NOT NULL,
      provider TEXT NOT NULL,
      external_payment_id TEXT NOT NULL,
      amount INTEGER NOT NULL,
      currency TEXT NOT NULL,
      started_at TIMESTAMPTZ NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (provider, external_payment_id)
    )
  `);
  await sql.query(`
    CREATE INDEX IF NOT EXISTS prepsetu_entitlements_user_expiry_idx
    ON prepsetu_plan_entitlements (user_id, expires_at DESC)
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_mock_attempts (
      session_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES prepsetu_users(id) ON DELETE CASCADE,
      access_source TEXT NOT NULL CHECK (access_source IN ('diagnostic', 'paid')),
      entitlement_id TEXT REFERENCES prepsetu_plan_entitlements(id) ON DELETE SET NULL,
      started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      completed_at TIMESTAMPTZ
    )
  `);
  await sql.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS prepsetu_one_diagnostic_per_user_idx
    ON prepsetu_mock_attempts (user_id)
    WHERE access_source = 'diagnostic'
  `);
  await sql.query(`
    CREATE INDEX IF NOT EXISTS prepsetu_mock_attempts_entitlement_idx
    ON prepsetu_mock_attempts (entitlement_id, started_at DESC)
  `);
  await sql.query(`
    CREATE TABLE IF NOT EXISTS prepsetu_support_tickets (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL UNIQUE,
      user_id TEXT REFERENCES prepsetu_users(id) ON DELETE SET NULL,
      email TEXT NOT NULL,
      category TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await sql.query(`
    CREATE INDEX IF NOT EXISTS prepsetu_support_tickets_created_at_idx
    ON prepsetu_support_tickets (created_at DESC)
  `);
}
