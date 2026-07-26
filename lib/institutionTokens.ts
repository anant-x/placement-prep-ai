import { createHash, randomBytes } from "crypto";

export function createAccessCode() {
  return `college_${randomBytes(24).toString("base64url")}`;
}

export function createInviteToken() {
  return randomBytes(32).toString("base64url");
}

export function hashInstitutionSecret(value: string) {
  return createHash("sha256").update(value).digest("hex");
}
