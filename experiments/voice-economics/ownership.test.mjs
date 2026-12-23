import assert from "node:assert/strict";
import test from "node:test";
import { compareOwnership } from "./ownership.mjs";

const input = { minutesPerMonth: 10000, months: 12, hourlyRate: 80, commonRate: 0.06,
  build: { setupHours: 200, operationsHoursPerMonth: 40, fixedPerMonth: 500, platformRate: 0.02 },
  managed: { setupHours: 40, operationsHoursPerMonth: 8, fixedPerMonth: 200, platformRate: 0.05 } };

test("planning costs include setup, recurring labor and common inference exactly once", () => {
  const r = compareOwnership(input);
  assert.equal(r.build.horizonTotal, 70000);
  assert.equal(r.managed.horizonTotal, 26480);
  assert.ok(Math.abs(r.higherFixedLowerVariableCrossover - 130888.88888888888) < 1e-8);
  const atThreshold = compareOwnership({ ...input, minutesPerMonth: r.higherFixedLowerVariableCrossover });
  assert.ok(Math.abs(atThreshold.buildMinusManaged) < 1e-8);
  assert.ok(compareOwnership({ ...input, minutesPerMonth: 250000 }).buildMinusManaged < 0);
});

test("zero volume and absent scale advantage do not produce invented unit prices", () => {
  assert.equal(compareOwnership({ ...input, minutesPerMonth: 0 }).build.per10000Minutes, null);
  const equal = compareOwnership({ ...input, managed: { ...input.managed, platformRate: 0.02 } });
  assert.equal(equal.higherFixedLowerVariableCrossover, null);
  assert.equal(equal.crossoverStatus, "no_positive_crossover_of_this_type");
  assert.throws(() => compareOwnership({ ...input, months: 0 }), /horizon/);
  assert.throws(() => compareOwnership({ ...input, build: { ...input.build, setupHours: undefined } }), /setupHours/);
});
