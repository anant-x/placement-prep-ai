import assert from "node:assert/strict";
import test from "node:test";
import { parseInstitutionEmailCsv } from "../lib/institutionCsv";

test("institution CSV finds an email column, supports quotes and deduplicates", () => {
  const parsed = parseInstitutionEmailCsv(
    'name,email\n"Student, One",FIRST@example.com\nSecond,second@example.com\nAgain,first@example.com'
  );
  assert.deepEqual(parsed, {
    emails: ["first@example.com", "second@example.com"],
    invalidRows: []
  });
});

test("institution CSV reports human-readable invalid row numbers", () => {
  assert.deepEqual(parseInstitutionEmailCsv("email\nvalid@example.com\nnot-an-email"), {
    emails: ["valid@example.com"],
    invalidRows: [3]
  });
});
