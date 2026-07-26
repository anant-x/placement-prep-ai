import { NextResponse } from "next/server";
import { DatabaseUnavailableError } from "@/lib/database";
import { createPilotRequest } from "@/lib/institutionRepository";
import {
  consumeAuthAttempt,
  getClientIdentifier,
  hasTrustedOrigin,
  isJsonRequest,
  isValidEmail,
  normalizeEmail
} from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const contactName = text(body.name, 80);
    const collegeName = text(body.collegeName, 160);
    const designation = text(body.designation, 100);
    const email = normalizeEmail(body.email);
    const phone = text(body.phone, 24);
    const batchSize = Number(body.batchSize);

    if (contactName.length < 2 || collegeName.length < 3 || designation.length < 2) {
      return json({ error: "Complete your name, college and designation." }, 400);
    }
    if (!isValidEmail(email)) return json({ error: "Enter a valid work email." }, 400);
    if (!/^[+()\-\s0-9]{8,24}$/.test(phone)) return json({ error: "Enter a valid phone number." }, 400);
    if (!Number.isInteger(batchSize) || batchSize < 1 || batchSize > 10_000) {
      return json({ error: "Enter a batch size between 1 and 10,000." }, 400);
    }

    const limitKey = getClientIdentifier(request, `${email}:college-pilot`);
    if (!(await consumeAuthAttempt(limitKey, 3))) {
      return json({ error: "Too many pilot requests. Try again in 15 minutes." }, 429);
    }

    const reference = await createPilotRequest({
      contactName,
      collegeName,
      designation,
      email,
      phone,
      batchSize
    });
    console.info("New college pilot request", { reference, collegeName, batchSize });
    return json({ ok: true, reference }, 201);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return json({ error: "Pilot request storage is temporarily unavailable." }, 503);
    }
    if (error instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
    console.error("Pilot request creation failed", error);
    return json({ error: "Could not submit the pilot request. Please retry." }, 500);
  }
}

function text(value: unknown, maximum: number) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, maximum) : "";
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
