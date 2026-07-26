import { NextResponse } from "next/server";
import { setInstitutionSession } from "@/lib/auth";
import { verifyInstitutionAccessCode } from "@/lib/institutionRepository";
import { consumeAuthAttempt, getClientIdentifier, hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) return json({ error: "Invalid request." }, 403);
  try {
    const body = (await request.json()) as { code?: unknown };
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const { id } = await params;
    if (!code || code.length > 128) return json({ error: "Enter the institution access code." }, 400);
    const key = getClientIdentifier(request, `${id}:institution-access`);
    if (!(await consumeAuthAttempt(key, 8))) return json({ error: "Too many access attempts. Try again in 15 minutes." }, 429);
    const institution = await verifyInstitutionAccessCode(id, code);
    if (!institution) return json({ error: "The access code is invalid or has expired." }, 401);
    await setInstitutionSession(institution.id);
    return json({ ok: true });
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
    console.error("Institution access failed", error);
    return json({ error: "Could not open the dashboard." }, 500);
  }
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
