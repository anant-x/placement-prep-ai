import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { STUDENT_SESSION_COOKIE } from "@/lib/auth";
import { hasTrustedOrigin } from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 403 });
  }

  const cookieStore = await cookies();
  cookieStore.delete(STUDENT_SESSION_COOKIE);
  return NextResponse.json(
    { ok: true },
    { headers: { "Cache-Control": "no-store" } }
  );
}
