import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { readStudentSessionLogs } from "@/lib/sessionLog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getStudentSession();
  if (!session) return NextResponse.json({ error: "Login required." }, { status: 401 });

  try {
    const sessions = await readStudentSessionLogs(session.userId);
    return NextResponse.json({ sessions }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Interview history failed", error);
    return NextResponse.json({ error: "Could not load interview history." }, { status: 500 });
  }
}
