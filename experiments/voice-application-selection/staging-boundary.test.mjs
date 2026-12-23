import assert from "node:assert/strict";
import test from "node:test";
import { reviewStagingBoundary, reviewTestSlots, stagingInput, stagingBudget, stagingBudgetInput } from "./staging-boundary.mjs";

test("shared named deployments do not satisfy hard secret isolation, drain or always-warm requirements", () => {
  for (const field of ["hardIsolationRequired", "sessionsMustSurviveRedeploy", "alwaysWarmRequired"]) {
    assert.equal(reviewStagingBoundary({ ...stagingInput, [field]: true }).status, "hold-environment-review");
  }
});
test("routing, credentials and observability each need review, even in a separate project", () => {
  for (const field of ["routeVerified", "credentialsReviewed", "telemetryReviewed"]) {
    assert.equal(reviewStagingBoundary({ ...stagingInput, mode: "separate-test-project", [field]: false }).status, "hold-environment-review");
  }
});
test("reviewable shared-trust plans remain neither deployment changes nor isolation proof", () => {
  const result = reviewStagingBoundary(stagingInput);
  assert.equal(result.status, "eligible-for-human-environment-review");
  assert.equal(result.actualIsolationProof, null);
  assert.equal(result.actualDeploymentChanges, 0);
  assert.equal(result.actualSecretsRead, 0);
});
test("test workload is explicit and unknown platform/complete prices remain unpriced", () => {
  const result = stagingBudget(stagingBudgetInput);
  assert.equal(result.specified, 320.96);
  assert.equal(result.platformSubscription, null);
  assert.equal(stagingBudget({ ...stagingBudgetInput, audioMinutes: null }).specified, null);
  assert.throws(() => stagingBudget({ ...stagingBudgetInput, awakeHours: -1 }));
});
test("production reservation is subtracted before a shared test request is reviewed, never silently truncated", () => {
  const base = { limit: 20, productionReserved: 18, otherTestsActive: 0, requested: 10 };
  assert.equal(reviewTestSlots(base).available, 2);
  assert.equal(reviewTestSlots(base).status, "hold-requested-load");
  assert.equal(reviewTestSlots({ ...base, requested: 2 }).status, "review-test-load");
  assert.equal(reviewTestSlots({ ...base, otherTestsActive: 2 }).available, 0);
});
test("unknown limits and missing evidence never become spare capacity or observed performance", () => {
  const result = reviewTestSlots({ limit: null, productionReserved: 0, otherTestsActive: 0, requested: 1 });
  assert.equal(result.available, null);
  assert.equal(result.status, "hold-unknown-limit");
  assert.equal(result.actualLatencyMs, null);
  assert.equal(result.actualCapacityReserved, false);
  assert.throws(() => reviewStagingBoundary({ ...stagingInput, routeVerified: undefined }));
});
