import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { getAdminPassword, setAdminSession } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/database";
import {
  clearAuthAttempts,
  consumeAuthAttempt,
  getClientIdentifier,
  hasTrustedOrigin,
  isJsonRequest
} from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }

  try {
    const body = (await request.json()) as { password?: unknown };
    const suppliedPassword = typeof body.password === "string" ? body.password : "";
    const limitKey = getClientIdentifier(request, "admin");
    if (!(await consumeAuthAttempt(limitKey, 5))) {
      return json({ error: "Too many admin attempts. Try again in 15 minutes." }, 429);
    }

    if (!passwordsMatch(suppliedPassword, getAdminPassword())) {
      return json({ error: "Incorrect admin password." }, 401);
    }

    await clearAuthAttempts(limitKey);
    await setAdminSession();
    return json({ ok: true });
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return json({ error: "Admin storage is not configured yet." }, 503);
    }
    if (error instanceof SyntaxError) {
      return json({ error: "Invalid request." }, 400);
    }

    console.error("Admin login failed", error);
    return json({ error: "Could not sign in to admin." }, 500);
  }
}

function passwordsMatch(supplied: string, expected: string) {
  const suppliedBuffer = Buffer.from(supplied);
  const expectedBuffer = Buffer.from(expected);
  return (
    suppliedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(suppliedBuffer, expectedBuffer)
  );
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}
