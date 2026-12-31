import assert from "node:assert/strict";
import test from "node:test";
import { serviceDeskBudget } from "./service-desk.mjs";

const input = { contacts: 2000, dialogueMinutesPerContact: 5, backendTasksPerContact: 2,
  waitSecondsPerTask: 0, sessionRate: 0.05, runtimeRate: 0.015,
  backendTaskBudget: 0.02, operationsHours: 8, hourlyRate: 80, fixedMonthly: 200,
  arrivalsPerHour: 150, reserveFraction: 0.25 };

test("separates the published session meter from assumed backend and operations", () => {
  const result = serviceDeskBudget(input);
  assert.equal(result.connectedMinutes, 10000);
  assert.deepEqual(result.costs, { session: 500, runtime: 150, backend: 80, operations: 640, fixed: 200 });
  assert.equal(result.total, 1570);
  assert.equal(result.per10000ConnectedMinutes, 1570);
  assert.equal(result.plannedSessionSlots, 17);
});

test("sequential backend waiting increases connected cost and planned concurrency", () => {
  const result = serviceDeskBudget({ ...input, waitSecondsPerTask: 20 });
  assert.ok(Math.abs(result.waitMinutes - 1333.3333333333333) < 1e-8);
  assert.ok(Math.abs(result.total - 1656.6666666666667) < 1e-8);
  assert.equal(result.plannedSessionSlots, 19);
  assert.ok(result.per10000ConnectedMinutes < result.total);
  assert.equal(result.costs.backend, 80);
});

test("an absent quote preserves partial costs but cannot produce a complete TCO", () => {
  const result = serviceDeskBudget({ ...input, sessionRate: null });
  assert.equal(result.status, "quote_required");
  assert.equal(result.costs.session, null);
  assert.equal(result.costs.backend, 80);
  assert.equal(result.total, null);
  assert.equal(result.perContact, null);
  assert.equal(result.per10000ConnectedMinutes, null);
});

test("rejects malformed, impossible or overflowed planning inputs", () => {
  for (const changed of [{ contacts: 0 }, { contacts: 2.5 }, { reserveFraction: 1 },
    { sessionRate: undefined }, { sessionRate: -1 }, { dialogueMinutesPerContact: 0 },
    { runtimeRate: NaN }, { waitSecondsPerTask: Infinity },
    { contacts: Number.MAX_SAFE_INTEGER, dialogueMinutesPerContact: Number.MAX_VALUE }]) {
    assert.throws(() => serviceDeskBudget({ ...input, ...changed }), RangeError);
  }
});
