import assert from "node:assert/strict";
import test from "node:test";
import { normalizeInterviewScore } from "../lib/interviewScore";

test("interview scores stay finite and within the rubric", () => {
  assert.equal(normalizeInterviewScore("not scored", 3), 3);
  assert.equal(normalizeInterviewScore(null, Number.NaN), 0);
  assert.equal(normalizeInterviewScore(Number.POSITIVE_INFINITY, 2), 2);
  assert.equal(normalizeInterviewScore(6.2, 0), 5);
  assert.equal(normalizeInterviewScore(-1, 0), 0);
});

test("question scores are whole numbers and summaries use one decimal place", () => {
  assert.equal(normalizeInterviewScore("3.7", 0, true), 4);
  assert.equal(normalizeInterviewScore(3.75, 0), 3.8);
});
