import assert from "node:assert/strict";
import test from "node:test";
import { fallbackBudgetInput, fallbackReservePlan, fallbackReviewInput, reviewVoiceFallback } from "./fallback-scope.mjs";

test("the documented realtime adapter does not qualify Node.js or full-duplex routes", () => {
  assert.equal(reviewVoiceFallback(fallbackReviewInput).status, "eligible-for-human-backup-route-review");
  for (const mutation of [{ runtime: "nodejs" }, { realtimeMode: "full-duplex" }]) {
    assert.equal(reviewVoiceFallback({ ...fallbackReviewInput, ...mutation }).status, "hold-backup-route-review");
  }
});

test("inference turn replay and plugin partial-output guards remain different", () => {
  const partial = { ...fallbackReviewInput, mechanism: "inference-tts", runtime: "managed", realtimeMode: "not-applicable" };
  assert.equal(reviewVoiceFallback(partial).documentedBehavior, "service-may-replay-whole-turn-with-backup-voice");
  const plugin = reviewVoiceFallback({ ...partial, mechanism: "plugin-tts", runtime: "python" });
  assert.equal(plugin.documentedBehavior, "warning-and-early-utterance-end");
  assert.equal(plugin.status, "hold-backup-route-review");
  const llm = reviewVoiceFallback({ ...partial, mechanism: "plugin-llm", runtime: "nodejs", output: "text-or-tools-started" });
  assert.ok(llm.blockers.includes("default-partial-output-guard"));
});

test("fallback capability never qualifies an unknown enterprise target or replays pending tools", () => {
  const r = reviewVoiceFallback({ ...fallbackReviewInput,
    candidate: { ...fallbackReviewInput.candidate, processingScope: "unknown" } });
  assert.equal(r.status, "hold-backup-route-review");
  assert.equal(r.businessAction, "reconcile-original-before-business-retry");
  assert.equal(r.originalToolResubmitted, false);
  assert.equal(r.providerSwitchExecuted, false);
});

test("recovery traffic and reserved operations remain costed even without backup usage", () => {
  assert.equal(fallbackReservePlan(fallbackBudgetInput).specified, 1722);
  const noIncident = { ...fallbackBudgetInput, primaryBilledMinutes: 10000, fallbackBilledMinutes: 0, recoveryProbeRequests: 0 };
  assert.equal(fallbackReservePlan(noIncident).specified, 1700);
  assert.equal(fallbackReservePlan({ ...fallbackBudgetInput, fallbackMinuteRate: null }).specified, null);
  assert.equal(fallbackReservePlan({ ...fallbackBudgetInput, usageFinal: false }).finalSpecifiedPlan, null);
});
