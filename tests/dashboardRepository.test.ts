import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeDashboardState } from "../lib/dashboardRepository";

test("dashboard state accepts plain serializable records", () => {
  const state = sanitizeDashboardState({
    company: "Infosys",
    streak: 2,
    story: { situation: "Campus project" }
  });

  assert.deepEqual(state, {
    company: "Infosys",
    streak: 2,
    story: { situation: "Campus project" }
  });
});

test("dashboard state rejects non-record bodies and oversized data", () => {
  assert.deepEqual(sanitizeDashboardState(["not", "a", "record"]), {});
  assert.throws(
    () => sanitizeDashboardState({ draft: "x".repeat(121_000) }),
    /too large/i
  );
});
