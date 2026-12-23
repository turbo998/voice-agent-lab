import assert from "node:assert/strict";
import test from "node:test";
import { mobileBudgetInput, mobileLifecycleInput, mobileVoicePlan, reviewMobileVoiceLifecycle } from "./mobile-lifecycle.mjs";

test("hidden pages and granted microphones do not qualify a foreground-only voice experience", () => {
  const result = reviewMobileVoiceLifecycle({ ...mobileLifecycleInput, visibility: "hidden" });
  assert.equal(result.status, "hold-current-voice-experience");
  assert.ok(result.blockers.includes("foreground-mode-needs-visible-app"));
  assert.equal(result.cloudClosureConfirmed, false);
  assert.equal(result.finalUsageConfirmed, false);
});

test("background review requires its own qualified path in addition to observed live media", () => {
  const background = { ...mobileLifecycleInput, visibility: "hidden", requestedMode: "approved-background" };
  assert.equal(reviewMobileVoiceLifecycle(background).status, "hold-current-voice-experience");
  assert.equal(reviewMobileVoiceLifecycle({ ...background, backgroundPath: "qualified" }).status,
    "eligible-for-human-experience-review");
});

test("user stop and permission denial stop local capture without inventing cloud closure", () => {
  for (const mutation of [{ userIntent: "end" }, { userIntent: "pause" }, { microphone: "denied" }]) {
    const result = reviewMobileVoiceLifecycle({ ...mobileLifecycleInput, ...mutation, cloudSession: "unknown" });
    assert.equal(result.localCaptureRecommendation, "stop-local-capture");
    assert.equal(result.cloudClosureConfirmed, false);
    assert.equal(result.automaticCaptureStarted, false);
  }
});

test("returning to the app does not renew identity or replay an uncertain business operation", () => {
  const result = reviewMobileVoiceLifecycle({ ...mobileLifecycleInput, identity: "expired", businessResult: "unknown" });
  assert.equal(result.status, "hold-current-voice-experience");
  assert.equal(result.businessAction, "reconcile-original-operation-before-any-retry");
  assert.equal(result.automaticBusinessReplay, false);
});

test("billed minutes, app allocations and final usage remain independent of visibility", () => {
  const base = mobileVoicePlan(mobileBudgetInput);
  assert.equal(base.cloudComponent, 960);
  assert.equal(base.specifiedPlan, 1960);
  assert.equal(mobileVoicePlan({ ...mobileBudgetInput, cloudBilledMinutes: 10000 }).specifiedPlan, 1800);
  assert.equal(mobileVoicePlan({ ...mobileBudgetInput, appMaintenance: 500, deviceQa: 1200, supportAllocation: 300 }).specifiedPlan, 2960);
  assert.equal(mobileVoicePlan({ ...mobileBudgetInput, usageReconciled: false }).finalSpecifiedPlan, null);
  assert.equal(mobileVoicePlan({ ...mobileBudgetInput, cloudBilledMinutes: null }).specifiedPlan, null);
});

test("missing states and unquoted rates cannot become a qualified or free mobile service", () => {
  assert.throws(() => reviewMobileVoiceLifecycle({ ...mobileLifecycleInput, visibility: undefined }));
  assert.throws(() => mobileVoicePlan({ ...mobileBudgetInput, cloudMinuteRate: undefined }));
  assert.throws(() => mobileVoicePlan({ ...mobileBudgetInput, deviceQa: -1 }));
  assert.equal(mobileVoicePlan({ ...mobileBudgetInput, cloudMinuteRate: null }).finalSpecifiedPlan, null);
});
