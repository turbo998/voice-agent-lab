import assert from "node:assert/strict";
import test from "node:test";
import { outcome, translation, retention, playback, warranty, exitPlan, economics, breakEven } from "./model.mjs";

test("call closure is not durable resolution without receipts and a full observation window", () => {
  assert.equal(outcome({}), "business-result-unverified");
  assert.equal(outcome({ authoritativeReceipt: true }), "await-observation-window");
  assert.equal(outcome({ authoritativeReceipt: true, observationComplete: true, sameCaseRecontact: true }),
    "reopened-not-durable-resolution");
  assert.equal(outcome({ authoritativeReceipt: true, observationComplete: true }), "recontact-status-unknown");
});
test("obsolete translation cannot become approved minutes and human floor has priority", () => {
  const i = { listenerAuthorized: true, humanFloor: false, sourceRevision: "v2", outputRevision: "v1", finalSource: true, ownerReviewed: true };
  assert.equal(translation(i), "withdraw-obsolete-render");
  assert.equal(translation({ ...i, humanFloor: true }), "human-interpreter-controls-output");
  assert.equal(translation({ ...i, outputRevision: "v2", finalSource: false }), "interim-caption-not-approved-minutes");
  assert.equal(translation({ listenerAuthorized: true, humanFloor: false }), "revision-evidence-missing");
  assert.equal(translation({ ...i, humanFloor: null }), "floor-status-unknown");
});
test("local deletion receipt cannot claim deletion in provider or downstream systems", () => {
  const i = { currentConsent: true, purposeApproved: true, deletionRequested: true, appDeletionReceipt: true };
  assert.equal(retention(i), "deletion-pending-per-system");
  assert.equal(retention({ ...i, currentConsent: false }), "deletion-pending-per-system");
  assert.equal(retention({ ...i, currentConsent: false, deletionRequested: false }), "stop-new-coaching-capture");
  assert.equal(retention({ ...i, deletionRequested: null }), "review-deletion-status");
  assert.equal(retention({ ...i, providerDeletionReceipt: true, downstreamDeletionReceipt: true }),
    "scoped-deletion-receipts-complete");
});
test("avatar output binds item and revision; playback never becomes purchase consent", () => {
  const i = { quoteValid: true, currentItem: "A", spokenItem: "A", currentRevision: "v2", spokenRevision: "v1" };
  assert.equal(playback(i), "stop-flush-and-render-current-offer");
  assert.equal(playback({ ...i, spokenRevision: "v2", playbackReceipt: true }), "offer-played-not-purchase-consent");
  assert.equal(playback({ quoteValid: true }), "offer-evidence-missing");
});
test("visual recognition cannot establish warranty or order authority", () => {
  const i = { authenticated: true, assetOwned: true, serialFromRegistry: false };
  assert.equal(warranty(i), "photo-is-not-asset-identity");
  assert.equal(warranty({ ...i, serialFromRegistry: true }), "lookup-current-entitlement");
});
test("export alone cannot qualify provider exit", () => {
  const i = { exportReceipt: true, voiceRightsPortable: true, contractsPortable: true, businessStateVerified: true };
  assert.equal(exitPlan(i), "reconcile-final-usage");
  assert.equal(exitPlan({ ...i, unresolvedUsage: false }), "destination-acceptance-required");
});
test("economics retains recontact costs, missing components and unique-case denominators", () => {
  const i = { minutes: 10000, uniqueCases: 2000, resolvedCandidates: 1500, reopenedCases: 300,
    recontactMinutes: 1200, variablePerMinute: 0.06, fixed: 400, handoffMinutes: 1000,
    backend: null, humanPerMinute: null, renderer: null, observationComplete: true };
  assert.equal(economics(i).knownSubtotal, 1072);
  assert.equal(economics(i).durableResolved, 1200);
  assert.equal(economics(i).total, null);
  assert.equal(economics({ ...i, observationComplete: false }).durableResolved, null);
  const full = economics({ ...i, backend: 20, humanPerMinute: 0.5, renderer: 0 });
  assert.equal(full.total, 1592);
  assert.ok(Math.abs(full.costPerDurableResolution - 1592 / 1200) < 1e-10);
  assert.throws(() => economics({ ...i, reopenedCases: 1501 }), RangeError);
  assert.throws(() => economics({ ...i, variablePerMinute: 1e308 }), TypeError);
});
test("break-even is undefined for incomplete rates and not always a positive volume threshold", () => {
  assert.equal(breakEven({ selfFixed: null, managedFixed: null, selfVariable: null, managedVariable: null }).minutes, null);
  assert.throws(() => breakEven({ selfFixed: null, managedFixed: -1, selfVariable: 0.02, managedVariable: 0.03 }), TypeError);
  assert.throws(() => breakEven({ selfFixed: null }), TypeError);
  assert.deepEqual(breakEven({ selfFixed: 3000, managedFixed: 500, selfVariable: 0.03, managedVariable: 0.08 }),
    { minutes: 50000, status: "synthetic-cost-only-threshold-not-quality-equivalence" });
  assert.equal(breakEven({ selfFixed: 3000, managedFixed: 500, selfVariable: 0.08, managedVariable: 0.03 }).minutes, null);
});
