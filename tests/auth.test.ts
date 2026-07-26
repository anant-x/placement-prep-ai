import assert from "node:assert/strict";
import test from "node:test";
import {
  decodeInstitutionSession,
  decodeSession,
  encodeInstitutionSession,
  encodeSession
} from "../lib/auth";

test("signed student sessions round-trip and preserve the user id", () => {
  const session = {
    userId: "user-123",
    name: "Test Student",
    email: "student@example.com",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60_000).toISOString()
  };

  assert.deepEqual(decodeSession(encodeSession(session)), session);
});

test("expired student sessions are rejected", () => {
  const encoded = encodeSession({
    userId: "user-expired",
    name: "Expired Student",
    email: "expired@example.com",
    createdAt: new Date(Date.now() - 120_000).toISOString(),
    expiresAt: new Date(Date.now() - 60_000).toISOString()
  });

  assert.equal(decodeSession(encoded), null);
});

test("tampered student sessions are rejected", () => {
  const encoded = encodeSession({
    userId: "user-123",
    name: "Test Student",
    email: "student@example.com",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60_000).toISOString()
  });

  assert.equal(decodeSession(`${encoded}tampered`), null);
});

test("signed institution sessions are scoped to one institution", () => {
  const session = {
    role: "institution" as const,
    institutionId: "institution-123",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 60_000).toISOString()
  };
  assert.deepEqual(decodeInstitutionSession(encodeInstitutionSession(session)), session);
  assert.equal(decodeInstitutionSession(`${encodeInstitutionSession(session)}tampered`), null);
});
