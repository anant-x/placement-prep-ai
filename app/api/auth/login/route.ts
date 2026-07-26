import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { setStudentSession } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/database";
import {
  clearAuthAttempts,
  consumeAuthAttempt,
  getClientIdentifier,
  hasTrustedOrigin,
  isJsonRequest,
  isDevelopmentAuthBypassEnabled,
  isValidEmail,
  isValidPassword,
  normalizeEmail
} from "@/lib/requestSecurity";
import { findStudentUserByEmail, verifyPassword } from "@/lib/userRepository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }

  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email) || !isValidPassword(password)) {
      return json({ error: "Use a valid email and an 8-128 character password." }, 400);
    }

    if (isDevelopmentAuthBypassEnabled()) {
      await setStudentSession({
        userId: `dev-${createHash("sha256").update(email).digest("hex").slice(0, 24)}`,
        name: email.split("@")[0] || "Student",
        email
      });
      return json({ ok: true });
    }

    const limitKey = getClientIdentifier(request, email);
    if (!(await consumeAuthAttempt(limitKey, 8))) {
      return json({ error: "Too many sign-in attempts. Try again in 15 minutes." }, 429);
    }

    const user = await findStudentUserByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return json({ error: "Invalid email or password." }, 401);
    }

    await clearAuthAttempts(limitKey);
    await setStudentSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    });

    return json({ ok: true });
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return json({ error: "Account storage is not configured yet." }, 503);
    }
    if (error instanceof SyntaxError) {
      return json({ error: "Invalid request." }, 400);
    }

    console.error("Student login failed", error);
    return json({ error: "Could not sign in. Please try again." }, 500);
  }
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}
