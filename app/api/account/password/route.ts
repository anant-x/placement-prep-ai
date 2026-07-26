import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/database";
import { hasTrustedOrigin, isJsonRequest, isValidPassword } from "@/lib/requestSecurity";
import {
  findStudentUserById,
  updateStudentPassword,
  verifyPassword
} from "@/lib/userRepository";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }
  const session = await getStudentSession();
  if (!session) return json({ error: "Login required." }, 401);

  try {
    const body = (await request.json()) as {
      currentPassword?: unknown;
      newPassword?: unknown;
    };
    if (!isValidPassword(body.currentPassword) || !isValidPassword(body.newPassword)) {
      return json({ error: "Use an 8-128 character password." }, 400);
    }
    if (body.currentPassword === body.newPassword) {
      return json({ error: "Choose a new password that is different from the current one." }, 400);
    }

    const user = await findStudentUserById(session.userId);
    if (!user || !(await verifyPassword(body.currentPassword, user.passwordHash))) {
      return json({ error: "The current password is incorrect." }, 401);
    }
    await updateStudentPassword(session.userId, body.newPassword);
    return json({ ok: true });
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return json({ error: "Account storage is temporarily unavailable." }, 503);
    }
    if (error instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
    console.error("Password update failed", error);
    return json({ error: "Could not update the password." }, 500);
  }
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
