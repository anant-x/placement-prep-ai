import { randomUUID, timingSafeEqual } from "crypto";
import { ensureDatabaseSchema, getSql } from "@/lib/database";
import {
  aggregateInstitutionStudents,
  type InstitutionAggregate,
  type InstitutionStudentInput
} from "@/lib/institutionAggregation";
import { INSTITUTION_CONFIG } from "@/lib/institutionConfig";
import {
  createAccessCode,
  createInviteToken,
  hashInstitutionSecret
} from "@/lib/institutionTokens";
import type { SessionLogEntry } from "@/lib/types";

export type PilotRequestStatus = "pending" | "approved" | "rejected";
export type InstitutionStatus = "active" | "suspended";

export type PilotRequest = {
  id: string;
  reference: string;
  contactName: string;
  collegeName: string;
  designation: string;
  email: string;
  phone: string;
  batchSize: number;
  status: PilotRequestStatus;
  institutionId: string | null;
  createdAt: string;
};

export type Institution = {
  id: string;
  slug: string;
  name: string;
  status: InstitutionStatus;
  annualStudentLimit: number;
  perStudentMockLimit: number;
  accessExpiresAt: string;
  createdAt: string;
};

type PilotRow = {
  id: string;
  reference: string;
  contact_name: string;
  college_name: string;
  designation: string;
  email: string;
  phone: string;
  batch_size: number;
  status: PilotRequestStatus;
  institution_id: string | null;
  created_at: string | Date;
};

type InstitutionRow = {
  id: string;
  slug: string;
  name: string;
  status: InstitutionStatus;
  annual_student_limit: number;
  per_student_mock_limit: number;
  access_code_hash?: string;
  access_expires_at: string | Date;
  created_at: string | Date;
};

type StudentRow = {
  institution_id: string;
  email: string;
  user_id: string | null;
  name: string | null;
  status: "invited" | "joined" | "removed";
  joined_at: string | Date | null;
};

type SessionRow = {
  user_id: string;
  payload: SessionLogEntry;
};

export async function createPilotRequest(input: {
  contactName: string;
  collegeName: string;
  designation: string;
  email: string;
  phone: string;
  batchSize: number;
}) {
  await ensureDatabaseSchema();
  const reference = createPilotReference();
  await getSql().query(
    `INSERT INTO prepsetu_pilot_requests (
       id, reference, contact_name, college_name, designation, email, phone, batch_size
     ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      randomUUID(),
      reference,
      input.contactName,
      input.collegeName,
      input.designation,
      input.email,
      input.phone,
      input.batchSize
    ]
  );
  return reference;
}

export async function readPilotRequests(limit = 100): Promise<PilotRequest[]> {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT id, reference, contact_name, college_name, designation, email, phone,
            batch_size, status, institution_id, created_at
     FROM prepsetu_pilot_requests
     ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, created_at DESC
     LIMIT $1`,
    [limit]
  )) as PilotRow[];
  return rows.map(toPilotRequest);
}

export async function readInstitutions(): Promise<Institution[]> {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT id, slug, name, status, annual_student_limit, per_student_mock_limit,
            access_expires_at, created_at
     FROM prepsetu_institutions
     ORDER BY created_at DESC`
  )) as InstitutionRow[];
  return rows.map(toInstitution);
}

export async function readInstitution(id: string): Promise<Institution | null> {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT id, slug, name, status, annual_student_limit, per_student_mock_limit,
            access_expires_at, created_at
     FROM prepsetu_institutions
     WHERE id = $1
     LIMIT 1`,
    [id]
  )) as InstitutionRow[];
  return rows[0] ? toInstitution(rows[0]) : null;
}

export async function approvePilotRequest(pilotId: string) {
  await ensureDatabaseSchema();
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT id, reference, contact_name, college_name, designation, email, phone,
            batch_size, status, institution_id, created_at
     FROM prepsetu_pilot_requests
     WHERE id = $1
     LIMIT 1`,
    [pilotId]
  )) as PilotRow[];
  const pilot = rows[0];
  if (!pilot) return null;

  if (pilot.institution_id) {
    return {
      institution: await readInstitution(pilot.institution_id),
      accessCode: null,
      alreadyApproved: true
    };
  }
  if (pilot.status !== "pending") {
    throw new Error("Only pending pilot requests can be approved.");
  }

  const institutionId = randomUUID();
  const accessCode = createAccessCode();
  const accessCodeHash = hashInstitutionSecret(accessCode);
  const accessExpiresAt = addDays(new Date(), INSTITUTION_CONFIG.accessDurationDays);
  const slug = `${slugify(pilot.college_name)}-${institutionId.slice(0, 6)}`;

  await sql.transaction([
    sql.query(
      `INSERT INTO prepsetu_institutions (
         id, slug, name, status, annual_student_limit, per_student_mock_limit,
         access_code_hash, access_expires_at
       ) VALUES ($1, $2, $3, 'active', $4, $5, $6, $7::timestamptz)`,
      [
        institutionId,
        slug,
        pilot.college_name,
        INSTITUTION_CONFIG.annualStudentLimit,
        INSTITUTION_CONFIG.perStudentMockLimit,
        accessCodeHash,
        accessExpiresAt.toISOString()
      ]
    ),
    sql.query(
      `UPDATE prepsetu_pilot_requests
       SET status = 'approved', institution_id = $2, approved_at = NOW(), updated_at = NOW()
       WHERE id = $1 AND status = 'pending'`,
      [pilotId, institutionId]
    )
  ]);

  return {
    institution: await readInstitution(institutionId),
    accessCode,
    alreadyApproved: false
  };
}

export async function verifyInstitutionAccessCode(id: string, suppliedCode: string) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT id, slug, name, status, annual_student_limit, per_student_mock_limit,
            access_code_hash, access_expires_at, created_at
     FROM prepsetu_institutions
     WHERE id = $1 AND status = 'active' AND access_expires_at > NOW()
     LIMIT 1`,
    [id]
  )) as InstitutionRow[];
  const row = rows[0];
  if (!row?.access_code_hash || !secretsMatch(hashInstitutionSecret(suppliedCode), row.access_code_hash)) {
    return null;
  }
  return toInstitution(row);
}

export async function importInstitutionStudents(institutionId: string, emails: string[]) {
  await ensureDatabaseSchema();
  const institution = await readInstitution(institutionId);
  if (!institution) throw new Error("Institution not found.");

  const existingRows = (await getSql().query(
    `SELECT email, status FROM prepsetu_institution_students
     WHERE institution_id = $1 AND email = ANY($2::text[])`,
    [institutionId, emails]
  )) as Array<{ email: string; status: "invited" | "joined" | "removed" }>;
  const existing = new Map(existingRows.map((row) => [row.email, row.status]));
  const countRows = (await getSql().query(
    `SELECT COUNT(*)::int AS count FROM prepsetu_institution_students
     WHERE institution_id = $1 AND status <> 'removed'`,
    [institutionId]
  )) as Array<{ count: number }>;
  const activeCount = Number(countRows[0]?.count || 0);
  const newCount = emails.filter((email) => !existing.has(email) || existing.get(email) === "removed").length;
  if (activeCount + newCount > institution.annualStudentLimit) {
    throw new InstitutionCapacityError(institution.annualStudentLimit, activeCount);
  }

  const inviteExpiresAt = addDays(new Date(), INSTITUTION_CONFIG.inviteExpiryDays);
  const records = emails.map((email) => {
    const token = createInviteToken();
    return {
      email,
      token,
      tokenHash: hashInstitutionSecret(token),
      alreadyJoined: existing.get(email) === "joined"
    };
  });

  const queries = records
    .filter((record) => !record.alreadyJoined)
    .map((record) =>
      getSql().query(
        `INSERT INTO prepsetu_institution_students (
           institution_id, email, invite_token_hash, invite_expires_at, status
         ) VALUES ($1, $2, $3, $4::timestamptz, 'invited')
         ON CONFLICT (institution_id, email) DO UPDATE SET
           invite_token_hash = EXCLUDED.invite_token_hash,
           invite_expires_at = EXCLUDED.invite_expires_at,
           status = 'invited',
           user_id = NULL,
           joined_at = NULL,
           invited_at = NOW(),
           updated_at = NOW()`,
        [institutionId, record.email, record.tokenHash, inviteExpiresAt.toISOString()]
      )
    );

  if (queries.length) await getSql().transaction(queries);

  return records.map((record) => ({
    email: record.email,
    token: record.alreadyJoined ? null : record.token,
    status: record.alreadyJoined ? "joined" as const : "invited" as const,
    expiresAt: record.alreadyJoined ? null : inviteExpiresAt.toISOString()
  }));
}

export type InstitutionInvite = {
  institutionId: string;
  institutionName: string;
  institutionStatus: InstitutionStatus;
  email: string;
  userId: string | null;
  status: "invited" | "joined" | "removed";
  expiresAt: string;
};

export async function readInstitutionInvite(token: string): Promise<InstitutionInvite | null> {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT s.institution_id, i.name AS institution_name, i.status AS institution_status,
            s.email, s.user_id, s.status, s.invite_expires_at
     FROM prepsetu_institution_students s
     JOIN prepsetu_institutions i ON i.id = s.institution_id
     WHERE s.invite_token_hash = $1
     LIMIT 1`,
    [hashInstitutionSecret(token)]
  )) as Array<{
    institution_id: string;
    institution_name: string;
    institution_status: InstitutionStatus;
    email: string;
    user_id: string | null;
    status: InstitutionInvite["status"];
    invite_expires_at: string | Date;
  }>;
  const row = rows[0];
  return row
    ? {
        institutionId: row.institution_id,
        institutionName: row.institution_name,
        institutionStatus: row.institution_status,
        email: row.email,
        userId: row.user_id,
        status: row.status,
        expiresAt: new Date(row.invite_expires_at).toISOString()
      }
    : null;
}

export async function acceptInstitutionInvite({
  token,
  userId,
  email
}: {
  token: string;
  userId: string;
  email: string;
}) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `UPDATE prepsetu_institution_students s
     SET user_id = $2, status = 'joined', joined_at = COALESCE(joined_at, NOW()), updated_at = NOW()
     FROM prepsetu_institutions i
     WHERE s.institution_id = i.id
       AND s.invite_token_hash = $1
       AND s.email = $3
       AND s.status <> 'removed'
       AND s.invite_expires_at > NOW()
       AND i.status = 'active'
       AND i.access_expires_at > NOW()
     RETURNING s.institution_id`,
    [hashInstitutionSecret(token), userId, email]
  )) as Array<{ institution_id: string }>;
  return rows[0]?.institution_id || null;
}

export async function readInstitutionDashboard(id: string): Promise<{
  institution: Institution;
  aggregate: InstitutionAggregate;
} | null> {
  const institution = await readInstitution(id);
  if (!institution) return null;
  const students = await readInstitutionStudentInputs(id);
  return { institution, aggregate: aggregateInstitutionStudents(students) };
}

export async function readInstitutionStudentReport(institutionId: string, userId: string) {
  const institution = await readInstitution(institutionId);
  if (!institution) return null;
  const students = await readInstitutionStudentInputs(institutionId, userId);
  const student = students[0];
  if (!student || student.userId !== userId || student.status !== "joined") return null;
  const aggregate = aggregateInstitutionStudents([student]);
  return { institution, student: aggregate.students[0], sessions: student.sessions };
}

export async function readInstitutionAdminSummary(id: string) {
  return readInstitutionDashboard(id);
}

async function readInstitutionStudentInputs(institutionId: string, userId?: string) {
  await ensureDatabaseSchema();
  const sql = getSql();
  const studentRows = (await sql.query(
    `SELECT s.institution_id, s.email, s.user_id, u.name, s.status, s.joined_at
     FROM prepsetu_institution_students s
     LEFT JOIN prepsetu_users u ON u.id = s.user_id
     WHERE s.institution_id = $1
       AND ($2::text IS NULL OR s.user_id = $2)
       AND s.status <> 'removed'
     ORDER BY CASE s.status WHEN 'joined' THEN 0 ELSE 1 END, u.name NULLS LAST, s.email`,
    [institutionId, userId || null]
  )) as StudentRow[];
  const joinedUserIds = studentRows.flatMap((row) => row.user_id ? [row.user_id] : []);
  const sessionRows = joinedUserIds.length
    ? (await sql.query(
        `SELECT user_id, payload
         FROM prepsetu_session_logs
         WHERE user_id = ANY($1::text[])
         ORDER BY created_at DESC`,
        [joinedUserIds]
      )) as SessionRow[]
    : [];
  const sessionsByUser = new Map<string, SessionLogEntry[]>();
  for (const row of sessionRows) {
    const current = sessionsByUser.get(row.user_id) || [];
    current.push(row.payload);
    sessionsByUser.set(row.user_id, current);
  }

  return studentRows.map<InstitutionStudentInput>((row) => ({
    userId: row.user_id,
    name: row.name,
    email: row.email,
    status: row.status,
    joinedAt: row.joined_at ? new Date(row.joined_at).toISOString() : null,
    sessions: row.user_id ? sessionsByUser.get(row.user_id) || [] : []
  }));
}

export class InstitutionCapacityError extends Error {
  constructor(public readonly limit: number, public readonly current: number) {
    super(`This institution can onboard up to ${limit} students; ${current} places are already in use.`);
    this.name = "InstitutionCapacityError";
  }
}

function toPilotRequest(row: PilotRow): PilotRequest {
  return {
    id: row.id,
    reference: row.reference,
    contactName: row.contact_name,
    collegeName: row.college_name,
    designation: row.designation,
    email: row.email,
    phone: row.phone,
    batchSize: Number(row.batch_size),
    status: row.status,
    institutionId: row.institution_id,
    createdAt: new Date(row.created_at).toISOString()
  };
}

function toInstitution(row: InstitutionRow): Institution {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    status: row.status,
    annualStudentLimit: Number(row.annual_student_limit),
    perStudentMockLimit: Number(row.per_student_mock_limit),
    accessExpiresAt: new Date(row.access_expires_at).toISOString(),
    createdAt: new Date(row.created_at).toISOString()
  };
}

function createPilotReference() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `COL-${date}-${randomUUID().slice(0, 6).toUpperCase()}`;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "institution";
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function secretsMatch(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}
