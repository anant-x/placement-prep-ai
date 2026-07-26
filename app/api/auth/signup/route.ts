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
  isValidEmail,
  isValidPassword,
  isDevelopmentAuthBypassEnabled,
  normalizeEmail,
  sanitizeName
} from "@/lib/requestSecurity";
import { createStudentUser } from "@/lib/userRepository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }

  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      password?: unknown;
    };
    const email = normalizeEmail(body.email);
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email) || !isValidPassword(password)) {
      return json({ error: "Use a valid email and an 8-128 character password." }, 400);
    }

    if (isDevelopmentAuthBypassEnabled()) {
      await setStudentSession({
        userId: `dev-${createHash("sha256").update(email).digest("hex").slice(0, 24)}`,
        name: sanitizeName(body.name, email),
        email
      });
      return json({ ok: true }, 201);
    }

    const limitKey = getClientIdentifier(request, email);
    if (!(await consumeAuthAttempt(limitKey, 5))) {
      return json({ error: "Too many account attempts. Try again in 15 minutes." }, 429);
    }

    const user = await createStudentUser({
      name: sanitizeName(body.name, email),
      email,
      password
    });

    await clearAuthAttempts(limitKey);
    await setStudentSession({
      userId: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt
    });

    return json({ ok: true }, 201);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return json({ error: "Account storage is not configured yet." }, 503);
    }
    if (isUniqueViolation(error)) {
      return json({ error: "An account with this email already exists." }, 409);
    }
    if (error instanceof SyntaxError) {
      return json({ error: "Invalid request." }, 400);
    }

    console.error("Student signup failed", error);
    return json({ error: "Could not create the account. Please try again." }, 500);
  }
}

function isUniqueViolation(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "23505");
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}
