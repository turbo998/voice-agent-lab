import assert from "node:assert/strict";
import test from "node:test";
import { coachingDeliveryInput, coachingDeliveryReview, supervisionComponentPlan, supervisionPlanInput } from "./private-coaching.mjs";

test("internal suggestions can be reviewed for the agent desktop but cannot become customer audio", () => {
  assert.equal(coachingDeliveryReview(coachingDeliveryInput).decision, "eligible-for-human-delivery-review");
  const r = coachingDeliveryReview({ ...coachingDeliveryInput, destination: "customer-audio",
    recipient: "current-customer", customerResponseReviewed: true });
  assert.equal(r.decision, "hold");
  assert.ok(r.blockers.includes("internal-advice-audience-mismatch"));
});

test("agent-only audio requires its own qualified audience path", () => {
  const audio = { ...coachingDeliveryInput, destination: "agent-only-audio" };
  assert.equal(coachingDeliveryReview(audio).decision, "hold");
  assert.equal(coachingDeliveryReview({ ...audio, privateAudioPath: "qualified" }).decision, "eligible-for-human-delivery-review");
});

test("other conversations, old epochs, missing authorization and paused live evidence remain blocked", () => {
  for (const mutation of [{ suggestionScope: "fixture-call-B" }, { suggestionEpoch: "epoch-old" },
    { sourceState: "paused" }, { actorAuthorizedForCall: false }, { noticePolicyQualified: false }]) {
    assert.equal(coachingDeliveryReview({ ...coachingDeliveryInput, ...mutation }).decision, "hold");
  }
});

test("customer-facing responses need a separate approved class, audience and review", () => {
  const response = { ...coachingDeliveryInput, messageClass: "approved-customer-response",
    destination: "customer-audio", recipient: "current-customer" };
  assert.equal(coachingDeliveryReview(response).decision, "hold");
  assert.equal(coachingDeliveryReview({ ...response, customerResponseReviewed: true }).decision, "eligible-for-human-delivery-review");
  assert.equal(coachingDeliveryReview({ ...response, customerResponseReviewed: true, customerAudioPath: "unknown" }).decision, "hold");
});

test("takeover stops only the scoped AI component, not caller telephony or human work", () => {
  const r = supervisionComponentPlan(supervisionPlanInput);
  assert.equal(r.components.voiceInfrastructure, 440);
  assert.equal(r.components.originalCallerTelephony, 150);
  assert.equal(r.components.retellMonitoringIncrement, 0);
  assert.equal(r.postTakeoverCallerTelephonyComponent, 30);
  assert.equal(r.components.phoneNumberMonth, 2);
  assert.equal(r.specified, 2162);
  assert.equal(supervisionComponentPlan({ ...supervisionPlanInput, takeoverUsageReconciled: false }).reconciledSpecifiedPlan, null);
  assert.throws(() => supervisionComponentPlan({ ...supervisionPlanInput, profile: "all-platforms-free-monitoring" }));
});
