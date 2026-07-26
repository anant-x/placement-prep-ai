import { NextResponse } from "next/server";
import { exportStudentAccount } from "@/lib/accountRepository";
import { getStudentSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return NextResponse.json({ error: "Login required." }, { status: 401 });
  }

  try {
    const data = await exportStudentAccount(session.userId);
    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="prepsetu-account-${new Date().toISOString().slice(0, 10)}.json"`,
        "Content-Type": "application/json; charset=utf-8"
      }
    });
  } catch (error) {
    console.error("Account export failed", error);
    return NextResponse.json({ error: "Could not export the account data." }, { status: 500 });
  }
}
