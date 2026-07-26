import assert from "node:assert/strict";
import test from "node:test";
import {
  isValidEmail,
  isValidPassword,
  normalizeEmail,
  sanitizeName
} from "../lib/requestSecurity";

test("email normalization is predictable", () => {
  assert.equal(normalizeEmail("  Student@Example.COM "), "student@example.com");
  assert.equal(normalizeEmail(null), "");
});

test("account credentials enforce production-safe bounds", () => {
  assert.equal(isValidEmail("student@example.com"), true);
  assert.equal(isValidEmail("not-an-email"), false);
  assert.equal(isValidPassword("1234567"), false);
  assert.equal(isValidPassword("eight888"), true);
  assert.equal(isValidPassword("x".repeat(129)), false);
});

test("student names are trimmed and bounded", () => {
  assert.equal(sanitizeName("  Test   Student  ", "student@example.com"), "Test Student");
  assert.equal(sanitizeName("", "student@example.com"), "student");
  assert.equal(sanitizeName("x".repeat(120), "student@example.com").length, 80);
});
