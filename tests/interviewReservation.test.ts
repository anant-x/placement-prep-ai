import assert from "node:assert/strict";
import test from "node:test";
import { BILLING_PLANS } from "../lib/billing";
import { reserveInterviewAttempt } from "../lib/billingRepository";

test("reservations batch the per-account lock before the quota decision at read-committed isolation", async (t) => {
  const previousDatabaseUrl = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "postgres://test:test@db.invalid/test";
  t.after(() => {
    if (previousDatabaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = previousDatabaseUrl;
  });

  let batches = 0;
  t.mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    const body = JSON.parse(String(init.body));
    const empty = { fields: [], rows: [] };
    if (!body.queries) {
      // Runtime schema bootstrap; no request leaves this process.
      return Response.json(empty);
    }

    batches++;
    assert.equal(new Headers(init.headers).get("neon-batch-isolation-level"), "ReadCommitted");
    assert.equal(body.queries.length, 2);
    const [lock, reservation] = body.queries;
    assert.match(lock.query, /prepsetu_users WHERE id = \$1 FOR NO KEY UPDATE/);
    assert.deepEqual(lock.params, ["user-test"]);
    assert.match(reservation.query, /INSERT INTO prepsetu_mock_attempts/);
    assert.match(reservation.query, /ON CONFLICT DO NOTHING/);
    assert.match(reservation.query, /SELECT access_source FROM existing WHERE user_id = \$2/);
    assert.deepEqual(reservation.params, [
      batches === 1 ? "session-paid" : "session-unavailable",
      "user-test",
      String(BILLING_PLANS.monthly.mockLimit),
      String(BILLING_PLANS.quarterly.mockLimit),
      String(BILLING_PLANS.urgent.mockLimit)
    ]);

    const outcome = {
      fields: [{ name: "access_source", dataTypeID: 25 }],
      rows: batches === 1 ? [["paid"]] : []
    };
    return Response.json({ results: [empty, outcome] });
  });

  assert.deepEqual(await reserveInterviewAttempt("user-test", "session-paid"), {
    allowed: true,
    source: "paid"
  });
  assert.deepEqual(await reserveInterviewAttempt("user-test", "session-unavailable"), {
    allowed: false,
    source: null
  });
  assert.equal(batches, 2);
});
