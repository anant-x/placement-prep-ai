import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { ensureDatabaseSchema, getSql } from "@/lib/database";

const scrypt = promisify(scryptCallback);
const passwordKeyLength = 64;

export type StudentUser = {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: string;
};

type UserRow = {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  created_at: string | Date;
};

export async function createStudentUser({
  name,
  email,
  password
}: {
  name: string;
  email: string;
  password: string;
}) {
  await ensureDatabaseSchema();
  const sql = getSql();
  const id = randomUUID();
  const passwordHash = await hashPassword(password);
  const rows = (await sql.query(
    `INSERT INTO prepsetu_users (id, email, name, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, name, password_hash, created_at`,
    [id, email, name, passwordHash]
  )) as UserRow[];

  return toStudentUser(rows[0]);
}

export async function findStudentUserByEmail(email: string) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT id, email, name, password_hash, created_at
     FROM prepsetu_users
     WHERE email = $1
     LIMIT 1`,
    [email]
  )) as UserRow[];

  return rows[0] ? toStudentUser(rows[0]) : null;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [algorithm, salt, encodedHash] = storedHash.split("$");
  if (algorithm !== "scrypt" || !salt || !encodedHash) {
    return false;
  }

  const expected = Buffer.from(encodedHash, "base64url");
  const actual = (await scrypt(password, salt, passwordKeyLength)) as Buffer;

  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function updateStudentPassword(userId: string, password: string) {
  await ensureDatabaseSchema();
  const passwordHash = await hashPassword(password);
  await getSql().query(
    `UPDATE prepsetu_users
     SET password_hash = $2, updated_at = NOW()
     WHERE id = $1`,
    [userId, passwordHash]
  );
}

export async function updateStudentName(userId: string, name: string) {
  await ensureDatabaseSchema();
  await getSql().query(
    `UPDATE prepsetu_users
     SET name = $2, updated_at = NOW()
     WHERE id = $1`,
    [userId, name]
  );
}

export async function deleteStudentUser(userId: string) {
  await ensureDatabaseSchema();
  await getSql().query("DELETE FROM prepsetu_session_logs WHERE user_id = $1", [userId]);
  await getSql().query("DELETE FROM prepsetu_support_tickets WHERE user_id = $1", [userId]);
  await getSql().query("DELETE FROM prepsetu_users WHERE id = $1", [userId]);
}

export async function findStudentUserById(userId: string) {
  await ensureDatabaseSchema();
  const rows = (await getSql().query(
    `SELECT id, email, name, password_hash, created_at
     FROM prepsetu_users
     WHERE id = $1
     LIMIT 1`,
    [userId]
  )) as UserRow[];

  return rows[0] ? toStudentUser(rows[0]) : null;
}

export async function hashPassword(password: string) {
  const salt = randomBytes(18).toString("base64url");
  const hash = (await scrypt(password, salt, passwordKeyLength)) as Buffer;
  return `scrypt$${salt}$${hash.toString("base64url")}`;
}

function toStudentUser(row: UserRow): StudentUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    passwordHash: row.password_hash,
    createdAt: new Date(row.created_at).toISOString()
  };
}
