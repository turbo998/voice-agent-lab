import assert from "node:assert/strict";
import test from "node:test";
import { migrationEconomics, migrationEconomicsInput } from "./migration-assets.mjs";

test("migration payback includes transition and parallel-run allocations", () => {
  const r = migrationEconomics(migrationEconomicsInput);
  assert.equal(r.transitionPlan, 9000);
  assert.equal(r.oldMonthlyPlan, 11000);
  assert.equal(r.newMonthlyPlan, 9000);
  assert.equal(r.monthlySavings, 2000);
  assert.equal(r.simplePaybackMonths, 4.5);
});

test("a cheaper minute rate can still increase the smaller operation's monthly budget", () => {
  const r = migrationEconomics({ ...migrationEconomicsInput, monthlyMinutes: 10000 });
  assert.equal(r.oldMonthlyPlan, 2000);
  assert.equal(r.newMonthlyPlan, 2700);
  assert.equal(r.monthlySavings, -700);
  assert.equal(r.simplePaybackMonths, null);
  assert.equal(r.interpretation, "no-positive-recurring-savings");
});

test("unquoted unit prices propagate to missing monthly cost and payback, not a free target", () => {
  const r = migrationEconomics({ ...migrationEconomicsInput, newMinuteRate: null });
  assert.equal(r.newMonthlyPlan, null);
  assert.equal(r.monthlySavings, null);
  assert.equal(r.simplePaybackMonths, null);
  assert.deepEqual(r.missing, ["newMinuteRate"]);
});

test("missing transition work keeps payback unknown even when recurring savings are known", () => {
  const r = migrationEconomics({ ...migrationEconomicsInput, voiceKnowledgeAllocation: null });
  assert.equal(r.transitionPlan, null);
  assert.equal(r.monthlySavings, 2000);
  assert.equal(r.simplePaybackMonths, null);
});

test("zero recurring savings and malformed assumptions do not manufacture a payback", () => {
  const same = { ...migrationEconomicsInput, newMinuteRate: 0.1, newMonthlyOperations: 1000 };
  assert.equal(migrationEconomics(same).simplePaybackMonths, null);
  for (const mutation of [{ newMinuteRate: undefined }, { oldMonthlyOperations: -1 }, { monthlyMinutes: Infinity }]) {
    assert.throws(() => migrationEconomics({ ...migrationEconomicsInput, ...mutation }));
  }
});
