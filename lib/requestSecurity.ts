import { createHash } from "crypto";
import type { NextRequest } from "next/server";
import { ensureDatabaseSchema, getSql } from "@/lib/database";

const authWindowMinutes = 15;

type LimitRow = {
  attempts: number;
};

export function hasTrustedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    return true;
  }

  try {
    const requestUrl = new URL(request.url);
    const originUrl = new URL(origin);
    if (originUrl.protocol === requestUrl.protocol && originUrl.host === requestUrl.host) {
      return true;
    }

    const forwardedHost = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const forwardedProtocol = request.headers.get("x-forwarded-proto") || requestUrl.protocol.replace(":", "");
    if (forwardedHost && originUrl.origin === `${forwardedProtocol}://${forwardedHost}`) {
      return true;
    }

    const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
    if (configuredOrigin && originUrl.origin === new URL(configuredOrigin).origin) {
      return true;
    }

    return (
      process.env.NODE_ENV !== "production" &&
      isLoopbackHost(originUrl.hostname) &&
      isLoopbackHost(requestUrl.hostname) &&
      originUrl.port === requestUrl.port
    );
  } catch {
    return false;
  }
}

function isLoopbackHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]";
}

export function isJsonRequest(request: Request) {
  const mediaType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  return mediaType === "application/json";
}

export function getClientIdentifier(request: NextRequest | Request, email: string) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${ip}:${email}`).digest("hex");
}

export async function consumeAuthAttempt(keyHash: string, maximumAttempts: number) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `INSERT INTO prepsetu_auth_limits (key_hash, attempts, window_started_at)
     VALUES ($1, 1, NOW())
     ON CONFLICT (key_hash) DO UPDATE SET
       attempts = CASE
         WHEN prepsetu_auth_limits.window_started_at < NOW() - INTERVAL '${authWindowMinutes} minutes'
           THEN 1
         ELSE prepsetu_auth_limits.attempts + 1
       END,
       window_started_at = CASE
         WHEN prepsetu_auth_limits.window_started_at < NOW() - INTERVAL '${authWindowMinutes} minutes'
           THEN NOW()
         ELSE prepsetu_auth_limits.window_started_at
       END
     RETURNING attempts`,
    [keyHash]
  )) as LimitRow[];

  return Number(rows[0]?.attempts || 1) <= maximumAttempts;
}

export async function clearAuthAttempts(keyHash: string) {
  await ensureDatabaseSchema();
  await getSql().query("DELETE FROM prepsetu_auth_limits WHERE key_hash = $1", [keyHash]);
}

export function normalizeEmail(value: unknown) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isValidEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function isValidPassword(password: unknown): password is string {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

export function sanitizeName(value: unknown, email: string) {
  const fallback = email.split("@")[0] || "Student";
  if (typeof value !== "string") {
    return fallback;
  }

  const cleaned = value.trim().replace(/\s+/g, " ").slice(0, 80);
  return cleaned || fallback;
}

export function isDevelopmentAuthBypassEnabled() {
  return process.env.NODE_ENV !== "production" && process.env.PREPSETU_DEV_AUTH_BYPASS === "true";
}
