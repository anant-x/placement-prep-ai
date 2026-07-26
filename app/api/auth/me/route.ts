import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json(
    { user: await getStudentSession() },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
