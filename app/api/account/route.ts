import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getStudentSession, setStudentSession, STUDENT_SESSION_COOKIE } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/database";
import {
  hasTrustedOrigin,
  isJsonRequest,
  isValidPassword,
  sanitizeName
} from "@/lib/requestSecurity";
import {
  deleteStudentUser,
  findStudentUserById,
  updateStudentName,
  verifyPassword
} from "@/lib/userRepository";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }
  const session = await getStudentSession();
  if (!session) return json({ error: "Login required." }, 401);

  try {
    const body = (await request.json()) as { name?: unknown };
    const name = sanitizeName(body.name, session.email);
    await updateStudentName(session.userId, name);
    await setStudentSession({ ...session, name });
    return json({ ok: true, name });
  } catch (error) {
    return handleError(error, "Could not update the account.");
  }
}

export async function DELETE(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }
  const session = await getStudentSession();
  if (!session) return json({ error: "Login required." }, 401);

  try {
    const body = (await request.json()) as { password?: unknown };
    if (!isValidPassword(body.password)) {
      return json({ error: "Enter your current password to delete the account." }, 400);
    }
    const user = await findStudentUserById(session.userId);
    if (!user || !(await verifyPassword(body.password, user.passwordHash))) {
      return json({ error: "The current password is incorrect." }, 401);
    }

    await deleteStudentUser(session.userId);
    (await cookies()).delete(STUDENT_SESSION_COOKIE);
    return json({ ok: true });
  } catch (error) {
    return handleError(error, "Could not delete the account.");
  }
}

function handleError(error: unknown, message: string) {
  if (error instanceof DatabaseUnavailableError) {
    return json({ error: "Account storage is temporarily unavailable." }, 503);
  }
  if (error instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
  console.error(message, error);
  return json({ error: message }, 500);
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
