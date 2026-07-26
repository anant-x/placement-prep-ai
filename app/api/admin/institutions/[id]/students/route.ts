import { NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/auth";
import { parseInstitutionEmailCsv } from "@/lib/institutionCsv";
import { importInstitutionStudents, InstitutionCapacityError } from "@/lib/institutionRepository";
import { hasTrustedOrigin, isJsonRequest } from "@/lib/requestSecurity";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await hasAdminSession())) return json({ error: "Admin login required." }, 401);
  if (!hasTrustedOrigin(request) || !isJsonRequest(request)) return json({ error: "Invalid request." }, 403);

  try {
    const body = (await request.json()) as { csv?: unknown };
    const csv = typeof body.csv === "string" ? body.csv : "";
    if (!csv || csv.length > 250_000) return json({ error: "Add a CSV under 250 KB." }, 400);
    const parsed = parseInstitutionEmailCsv(csv);
    if (parsed.invalidRows.length) return json({ error: `Invalid email on CSV row${parsed.invalidRows.length > 1 ? "s" : ""} ${parsed.invalidRows.slice(0, 10).join(", ")}.` }, 400);
    if (!parsed.emails.length) return json({ error: "No student emails were found." }, 400);

    const { id } = await params;
    const records = await importInstitutionStudents(id, parsed.emails);
    const origin = new URL(request.url).origin;
    return json({
      invites: records.map((record) => ({
        email: record.email,
        status: record.status,
        expiresAt: record.expiresAt,
        url: record.token ? `${origin}/institution/invite/${record.token}` : null
      }))
    });
  } catch (error) {
    if (error instanceof InstitutionCapacityError) return json({ error: error.message }, 409);
    if (error instanceof SyntaxError) return json({ error: "Invalid request." }, 400);
    console.error("Student invitation import failed", error);
    return json({ error: error instanceof Error ? error.message : "Could not generate invitations." }, 500);
  }
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}
