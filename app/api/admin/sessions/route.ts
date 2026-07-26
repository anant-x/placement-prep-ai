import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/auth";
import { readSessionLogs } from "@/lib/sessionLog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const sessions = await readSessionLogs();
  return NextResponse.json(
    { sessions },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
