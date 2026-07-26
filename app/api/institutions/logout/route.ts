import { NextResponse } from "next/server";
import { clearInstitutionSession } from "@/lib/auth";
import { hasTrustedOrigin } from "@/lib/requestSecurity";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  await clearInstitutionSession();
  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
