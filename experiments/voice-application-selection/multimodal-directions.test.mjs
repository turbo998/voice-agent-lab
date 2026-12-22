import assert from "node:assert/strict";
import test from "node:test";
import { multimodalDirectionsBudget, multimodalDirectionsInputs } from "./multimodal-directions.mjs";

test("camera input and avatar output have independent counters and fees", () => {
  const results = multimodalDirectionsInputs.map(multimodalDirectionsBudget);
  assert.deepEqual(results.map(r => r.plannedFramesAtDocumentedOneFps), [0, 120000, 0, 120000]);
  assert.deepEqual(results.map(r => r.avatarCredits), [0, 0, 4000, 4000]);
  assert.deepEqual(results.map(r => r.native.sessionCost), [900, 930, 900, 930]);
  assert.equal(results[3].avatarAccrualEstimateUsd, 374.5);
  assert.equal(results[3].knownComponentAccrualUsd, 1304.5);
  assert.equal(results[3].completeTcoUsd, null);
  assert.equal(results[3].integrationQualified, false);
});

test("a purchased subscription still has its base fee at zero avatar usage", () => {
  const r = multimodalDirectionsBudget({ ...multimodalDirectionsInputs[0], avatarPlan: "essential" });
  assert.equal(r.avatarCredits, 0);
  assert.equal(r.avatarAccrualEstimateUsd, 99);
});

test("unapproved overage cannot price a fully delivered service", () => {
  const r = multimodalDirectionsBudget({ ...multimodalDirectionsInputs[3], overageAuthorized: false });
  assert.equal(r.avatarCreditBudgetFunded, false);
  assert.equal(r.unfundedCredits, 2900);
  assert.equal(r.avatarAccrualEstimateUsd, null);
  assert.equal(r.knownComponentAccrualUsd, null);
});

test("pending quotes stay pending and avatar time is not capped by speech time", () => {
  const pending = multimodalDirectionsBudget({ ...multimodalDirectionsInputs[3], avatarPlan: "quote-pending" });
  assert.equal(pending.avatarAccrualEstimateUsd, null);
  assert.equal(pending.avatarCreditBudgetFunded, null);
  const longer = multimodalDirectionsBudget({ ...multimodalDirectionsInputs[3], avatarBillableMinutes: 12000 });
  assert.equal(longer.avatarCredits, 12000);
});

test("wrong modes, absent authorization and camera durations outside the session are rejected", () => {
  for (const mutation of [{ avatarMode: "full" }, { overageAuthorized: undefined },
    { cameraInputBilledSeconds: 600001 }, { avatarBillableMinutes: -1 }, { avatarPlan: "none" }]) {
    assert.throws(() => multimodalDirectionsBudget({ ...multimodalDirectionsInputs[3], ...mutation }));
  }
});
