import assert from "node:assert/strict";
import test from "node:test";
import { evaluateCanary, zeroFailureUpperBound } from "./canary.mjs";
const base = { validTrials: 300, failures: 0, runnerErrors: 0, criticalCasesPassed: true,
  fallbackReserved: true, targetFailureRate: 0.01, confidence: 0.95 };
test("zero failures in 100 synthetic trials do not establish a sub-one-percent bound", () => {
  assert.ok(zeroFailureUpperBound(100, 0.95) > 0.029);
  assert.ok(zeroFailureUpperBound(300, 0.95) < 0.01);
  assert.equal(evaluateCanary({ ...base, validTrials: 100 }).action, "collect_or_remediate");
  assert.equal(evaluateCanary(base).action, "manual_release_review");
});
test("missing trials and operational failures cannot become zero risk", () => {
  assert.equal(evaluateCanary({ ...base, validTrials: 0 }).zeroFailureBound, null);
  assert.equal(evaluateCanary({ ...base, failures: 1 }).zeroFailureBound, null);
  for (const change of [{ runnerErrors: 1 }, { criticalCasesPassed: false }, { fallbackReserved: false }]) {
    assert.equal(evaluateCanary({ ...base, ...change }).action, "collect_or_remediate");
  }
});
test("invalid evidence is explicit", () => {
  for (const change of [{ validTrials: NaN }, { runnerErrors: -1 }, { confidence: 1 },
    { targetFailureRate: 0 }, { fallbackReserved: undefined }, { failures: 301 }]) {
    assert.throws(() => evaluateCanary({ ...base, ...change }));
  }
  assert.throws(() => zeroFailureUpperBound(0, 0.95), TypeError);
  assert.throws(() => zeroFailureUpperBound(300, Number.MIN_VALUE), RangeError);
});
