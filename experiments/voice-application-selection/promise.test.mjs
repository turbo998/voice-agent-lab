import assert from "node:assert/strict";
import test from "node:test";
import { evaluatePromise } from "./promise.mjs";
const input = { currentVersion: 2, requestVersion: 2, authorized: true,
  writeAction: true, commitObserved: true, state: "succeeded" };
test("progress, failure, unknown and unobserved commits cannot become completed promises", () => {
  assert.equal(evaluatePromise(input).maySayCompleted, true);
  for (const state of ["pending", "failed", "unknown"]) {
    assert.equal(evaluatePromise({ ...input, state }).maySayCompleted, false);
  }
  assert.equal(evaluatePromise({ ...input, commitObserved: false }).action, "reconcile_status");
  assert.equal(evaluatePromise({ ...input, state: "unknown", commitObserved: true }).maySayCompleted, false);
});
test("interrupted versions and expired authorization suppress even successful callbacks", () => {
  assert.equal(evaluatePromise({ ...input, requestVersion: 1 }).action, "suppress_obsolete");
  assert.equal(evaluatePromise({ ...input, requestVersion: 3 }).action, "suppress_obsolete");
  assert.equal(evaluatePromise({ ...input, authorized: false }).maySayCompleted, false);
  assert.deepEqual(evaluatePromise(input), evaluatePromise(input));
  assert.deepEqual(evaluatePromise(Object.fromEntries(Object.entries(input).reverse())), evaluatePromise(input));
});
test("missing and invalid state evidence is explicit", () => {
  for (const change of [{ currentVersion: NaN }, { state: "accepted" }, { authorized: "yes" }, { commitObserved: undefined }]) {
    assert.throws(() => evaluatePromise({ ...input, ...change }), TypeError);
  }
});
