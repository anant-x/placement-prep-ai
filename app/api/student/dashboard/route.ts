import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import {
  readDashboardState,
  sanitizeDashboardState,
  writeDashboardState
} from "@/lib/dashboardRepository";
import { DatabaseUnavailableError } from "@/lib/database";
import { hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getStudentSession();
  if (!session) {
    return json({ error: "Login required." }, 401);
  }

  try {
    return json(await readDashboardState(session.userId));
  } catch (error) {
    return handleStorageError(error);
  }
}

export async function PUT(request: Request) {
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) {
    return json({ error: "Invalid request." }, 403);
  }

  const session = await getStudentSession();
  if (!session) {
    return json({ error: "Login required." }, 401);
  }

  try {
    const body = (await request.json()) as { state?: unknown };
    const state = sanitizeDashboardState(body.state);
    const updatedAt = await writeDashboardState(session.userId, state);
    return json({ ok: true, updatedAt });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return json({ error: "Invalid request." }, 400);
    }
    if (error instanceof Error && error.message === "Dashboard data is too large.") {
      return json({ error: error.message }, 413);
    }
    return handleStorageError(error);
  }
}

function handleStorageError(error: unknown) {
  if (error instanceof DatabaseUnavailableError) {
    return json({ error: "Account storage is not configured yet." }, 503);
  }

  console.error("Dashboard storage failed", error);
  return json({ error: "Could not save your dashboard." }, 500);
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" }
  });
}
