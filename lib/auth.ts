import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "crypto";
import { INSTITUTION_CONFIG } from "@/lib/institutionConfig";

export const STUDENT_SESSION_COOKIE = "prepsetu_student_session";
export const ADMIN_SESSION_COOKIE = "prepsetu_admin_session";
export const INSTITUTION_SESSION_COOKIE = "prepsetu_institution_session";

const studentSessionMaxAge = 60 * 60 * 24 * 180;
const adminSessionMaxAge = 60 * 60 * 8;

export type StudentSession = {
  userId: string;
  name: string;
  email: string;
  createdAt: string;
  expiresAt: string;
};

export type InstitutionSession = {
  role: "institution";
  institutionId: string;
  createdAt: string;
  expiresAt: string;
};

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === "production" && (!secret || secret.length < 32)) {
    throw new Error("AUTH_SECRET must be at least 32 characters in production.");
  }

  return secret || "prepsetu-local-development-secret";
}

function signPayload(payload: string) {
  return createHmac("sha256", getAuthSecret()).update(payload).digest("base64url");
}

function encodeSignedPayload(payload: string) {
  return `${payload}.${signPayload(payload)}`;
}

function signaturesMatch(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function isSignedCookie(value?: string) {
  if (!value) {
    return false;
  }

  const [payload, signature] = value.split(".");
  if (!payload || !signature) {
    return process.env.NODE_ENV !== "production";
  }

  if (!signaturesMatch(signature, signPayload(payload))) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      expiresAt?: string;
    };
    return Boolean(parsed.expiresAt && Date.parse(parsed.expiresAt) > Date.now());
  } catch {
    return false;
  }
}

export function encodeSession(value: StudentSession) {
  const payload = Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
  return encodeSignedPayload(payload);
}

export function decodeSession(value?: string): StudentSession | null {
  if (!value) {
    return null;
  }

  try {
    const [signedPayload, signature] = value.split(".");
    const payload =
      signedPayload && signature && signaturesMatch(signature, signPayload(signedPayload))
        ? signedPayload
        : process.env.NODE_ENV !== "production"
          ? value
          : "";

    if (!payload) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as StudentSession;

    if (
      !parsed.userId ||
      !parsed.email ||
      !parsed.createdAt ||
      !parsed.expiresAt ||
      Date.parse(parsed.expiresAt) <= Date.now()
    ) {
      return null;
    }

    return {
      userId: parsed.userId,
      name: parsed.name || parsed.email.split("@")[0] || "Student",
      email: parsed.email,
      createdAt: parsed.createdAt,
      expiresAt: parsed.expiresAt
    };
  } catch {
    return null;
  }
}

export function encodeInstitutionSession(value: InstitutionSession) {
  const payload = Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
  return encodeSignedPayload(payload);
}

export function decodeInstitutionSession(value?: string): InstitutionSession | null {
  if (!value) return null;

  try {
    const [payload, signature] = value.split(".");
    if (!payload || !signature || !signaturesMatch(signature, signPayload(payload))) return null;
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as InstitutionSession;
    if (
      parsed.role !== "institution" ||
      !parsed.institutionId ||
      !parsed.createdAt ||
      !parsed.expiresAt ||
      Date.parse(parsed.expiresAt) <= Date.now()
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getStudentSession() {
  const cookieStore = await cookies();
  return decodeSession(cookieStore.get(STUDENT_SESSION_COOKIE)?.value);
}

export function hasStudentSession(request: NextRequest) {
  return Boolean(decodeSession(request.cookies.get(STUDENT_SESSION_COOKIE)?.value));
}

export async function setStudentSession(
  session: Omit<StudentSession, "createdAt" | "expiresAt"> & {
    createdAt?: string;
  }
) {
  const createdAt = session.createdAt || new Date().toISOString();
  const expiresAt = new Date(Date.now() + studentSessionMaxAge * 1000).toISOString();
  const cookieStore = await cookies();
  cookieStore.set(
    STUDENT_SESSION_COOKIE,
    encodeSession({ ...session, createdAt, expiresAt }),
    {
    httpOnly: true,
    maxAge: studentSessionMaxAge,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
    }
  );
}

export async function getInstitutionSession() {
  const cookieStore = await cookies();
  return decodeInstitutionSession(cookieStore.get(INSTITUTION_SESSION_COOKIE)?.value);
}

export async function setInstitutionSession(institutionId: string) {
  const createdAt = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + INSTITUTION_CONFIG.sessionMaxAgeSeconds * 1000
  ).toISOString();
  const cookieStore = await cookies();
  cookieStore.set(
    INSTITUTION_SESSION_COOKIE,
    encodeInstitutionSession({ role: "institution", institutionId, createdAt, expiresAt }),
    {
      httpOnly: true,
      maxAge: INSTITUTION_CONFIG.sessionMaxAgeSeconds,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production"
    }
  );
}

export async function clearInstitutionSession() {
  (await cookies()).delete(INSTITUTION_SESSION_COOKIE);
}

export function getAdminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  if (process.env.NODE_ENV === "production" && (!password || password.length < 10)) {
    throw new Error("ADMIN_PASSWORD must be at least 10 characters in production.");
  }

  return password || "prepsetu-local-admin";
}

function encodeAdminSession() {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + adminSessionMaxAge * 1000).toISOString()
    }),
    "utf8"
  ).toString("base64url");

  return encodeSignedPayload(payload);
}

export async function setAdminSession() {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, encodeAdminSession(), {
    httpOnly: true,
    maxAge: adminSessionMaxAge,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production"
  });
}

export function hasAdminSessionCookie(request: NextRequest) {
  return isSignedCookie(request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  return isSignedCookie(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}
