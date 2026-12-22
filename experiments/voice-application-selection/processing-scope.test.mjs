import assert from "node:assert/strict";
import test from "node:test";
import { dataBoundaryBudget, dataBoundaryInput, processingFixtures, processingPolicy, qualifyProcessingFlow } from "./processing-scope.mjs";

test("a complete fixture is only eligible for architecture review, not a compliance certificate", () => {
  const r = qualifyProcessingFlow(processingPolicy, processingFixtures[0].hops);
  assert.equal(r.decision, "eligible-for-architecture-review");
  assert.equal(r.legalComplianceCertified, false);
  assert.equal(r.changesDeployment, false);
});

test("global model, global telemetry, missing output and added fallback are independently blocked", () => {
  for (const fixture of processingFixtures.slice(1)) {
    assert.equal(qualifyProcessingFlow(processingPolicy, fixture.hops).decision, "blocked-for-review");
  }
  assert.ok(qualifyProcessingFlow(processingPolicy, processingFixtures[4].hops).blockers
    .includes("fallback-model:processing-boundary"));
});

test("unknown scope, old evidence and duplicate hops cannot establish inventory coverage", () => {
  const hops = processingFixtures[0].hops;
  assert.equal(qualifyProcessingFlow(processingPolicy, hops.map(hop => ({ ...hop, processingBoundary: null }))).decision, "blocked-for-review");
  assert.equal(qualifyProcessingFlow(processingPolicy, hops.map(hop => ({ ...hop, evidenceFor: "old-fixture" }))).decision, "blocked-for-review");
  assert.ok(qualifyProcessingFlow(processingPolicy, hops.map(hop => hop.id === "tools"
    ? { ...hop, dataClasses: ["unapproved-raw-content"] } : hop)).blockers.includes("tools:data-class"));
  assert.throws(() => qualifyProcessingFlow(processingPolicy, [...hops, hops[0]]));
  assert.throws(() => qualifyProcessingFlow({ ...processingPolicy, processingBoundaries: [] }, hops));
});

test("storage arithmetic includes retention cohorts and copies without asserting deletion", () => {
  const r = dataBoundaryBudget(dataBoundaryInput);
  assert.equal(r.newArchiveGb, 20);
  assert.equal(r.steadyStoredGb, 120);
  assert.equal(r.storageCost, 2.4);
  assert.equal(r.planningTotal, 2552.4);
  assert.equal(r.deletionProven, false);
});

test("removing recording cost does not qualify a global inference route", () => {
  const r = dataBoundaryBudget({ ...dataBoundaryInput, retentionBillingMonths: 0 });
  assert.equal(r.storageCost, 0);
  assert.equal(r.planningTotal, 2550);
  assert.equal(qualifyProcessingFlow(processingPolicy, processingFixtures[1].hops).decision, "blocked-for-review");
  assert.throws(() => dataBoundaryBudget({ ...dataBoundaryInput, storagePerGbMonth: undefined }));
});
