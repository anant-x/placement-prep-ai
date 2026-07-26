import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { acceptInstitutionInvite, readInstitutionInvite } from "@/lib/institutionRepository";
import { hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) return json({ error: "Invalid request." }, 403);
  const session = await getStudentSession();
  if (!session) return json({ error: "Log in with the invited email first." }, 401);
  try {
    const body = (await request.json()) as { token?: unknown };
    const token = typeof body.token === "string" ? body.token : "";
    if (!token || token.length > 128) return json({ error: "This invitation is invalid." }, 400);
    const invite = await readInstitutionInvite(token);
    if (!invite || invite.status === "removed" || invite.institutionStatus !== "active" || Date.parse(invite.expiresAt) <= Date.now()) return json({ error: "This invitation is invalid or expired." }, 410);
    if (invite.email !== session.email.toLowerCase()) return json({ error: `Log in with ${invite.email} to accept this invitation.` }, 403);
    if (invite.status === "joined" && invite.userId === session.userId) return json({ ok: true, institutionId: invite.institutionId });
    const institutionId = await acceptInstitutionInvite({ token, userId: session.userId, email: session.email.toLowerCase() });
    if (!institutionId) return json({ error: "This invitation could not be accepted." }, 409);
    return json({ ok: true, institutionId });
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
    if (isUniqueViolation(error)) return json({ error: "This account already belongs to another institution batch." }, 409);
    console.error("Institution invite acceptance failed", error);
    return json({ error: "Could not accept the invitation." }, 500);
  }
}

function isUniqueViolation(error: unknown) {
  return Boolean(error && typeof error === "object" && "code" in error && error.code === "23505");
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
