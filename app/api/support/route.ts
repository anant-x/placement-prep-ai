import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/database";
import {
  consumeAuthAttempt,
  getClientIdentifier,
  hasTrustedOrigin,
  isJsonRequest,
  isValidEmail,
  normalizeEmail
} from "@/lib/requestSecurity";
import { createSupportTicket, isSupportCategory } from "@/lib/supportRepository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }

  try {
    const body = (await request.json()) as {
      email?: unknown;
      category?: unknown;
      subject?: unknown;
      message?: unknown;
    };
    const session = await getStudentSession();
    const email = normalizeEmail(body.email || session?.email);
    const subject = sanitizeText(body.subject, 120);
    const message = sanitizeText(body.message, 4_000);

    if (!isValidEmail(email)) {
      return json({ error: "Enter a valid email address." }, 400);
    }
    if (!isSupportCategory(body.category)) {
      return json({ error: "Choose a support topic." }, 400);
    }
    if (subject.length < 4 || message.length < 20) {
      return json({ error: "Add a short subject and at least 20 characters of detail." }, 400);
    }

    const limitKey = getClientIdentifier(request, `${email}:support`);
    if (!(await consumeAuthAttempt(limitKey, 5))) {
      return json({ error: "Too many support requests. Try again in 15 minutes." }, 429);
    }

    const reference = await createSupportTicket({
      userId: session?.userId,
      email,
      category: body.category,
      subject,
      message
    });

    return json({ ok: true, reference }, 201);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return json({ error: "Support storage is temporarily unavailable." }, 503);
    }
    if (error instanceof SyntaxError) {
      return json({ error: "Invalid request." }, 400);
    }

    console.error("Support ticket creation failed", error);
    return json({ error: "Could not create the support request. Please retry." }, 500);
  }
}

function sanitizeText(value: unknown, maximumLength: number) {
  return typeof value === "string"
    ? value.trim().replace(/\r\n/g, "\n").slice(0, maximumLength)
    : "";
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store" }
  });
}
