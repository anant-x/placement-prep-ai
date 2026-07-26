import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/auth";
import { approvePilotRequest } from "@/lib/institutionRepository";
import { hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasAdminSession())) return json({ error: "Admin login required." }, 401);
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) return json({ error: "Invalid request." }, 403);

  try {
    const { id } = await params;
    const result = await approvePilotRequest(id);
    if (!result?.institution) return json({ error: "Pilot request not found." }, 404);
    const accessPath = `/institution/${result.institution.id}/access`;
    return json({
      institutionId: result.institution.id,
      accessCode: result.accessCode,
      alreadyApproved: result.alreadyApproved,
      accessUrl: new URL(accessPath, request.url).toString()
    });
  } catch (error) {
    console.error("Pilot approval failed", error);
    return json({ error: "Could not approve this pilot." }, 500);
  }
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
