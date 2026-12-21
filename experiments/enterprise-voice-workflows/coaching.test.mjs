import assert from "node:assert/strict";
import test from "node:test";
import { planCoachingFeedback, coachingBudget } from "./coaching.mjs";
const ready = { currentTurn: 2, resultTurn: 2, feature: "pronunciation", practiceMode: "scripted",
  deliveryPolicy: "after_turn", localeFeatureVerified: true, audioConsent: true,
  referenceAvailable: true, sourceStable: true, learnerSpeaking: false, feedbackRequested: false, sessionEnded: false };
test("dedicated pronunciation requires exact feature support and scripted reference", () => {
  assert.equal(planCoachingFeedback(ready).route, "use_dedicated_speech_assessment");
  for (const localeFeatureVerified of [null, false]) {
    assert.equal(planCoachingFeedback({ ...ready, localeFeatureVerified }).delivery, "no_score");
  }
  assert.equal(planCoachingFeedback({ ...ready, referenceAvailable: false }).route, "request_reference_text");
  assert.equal(planCoachingFeedback({ ...ready, practiceMode: "unscripted", referenceAvailable: false }).route, "use_dedicated_speech_assessment");
  assert.equal(planCoachingFeedback({ ...ready, feature: "conversation_tip", localeFeatureVerified: null }).route, "general_coaching_not_phoneme_scoring");
});
test("do not interrupt practice or publish obsolete and provisional evidence", () => {
  assert.equal(planCoachingFeedback({ ...ready, learnerSpeaking: true }).delivery, "wait_without_interrupting");
  assert.equal(planCoachingFeedback({ ...ready, currentTurn: 3 }).route, "discard_obsolete_result");
  assert.equal(planCoachingFeedback({ ...ready, sourceStable: false }).delivery, "draft_only");
  assert.equal(planCoachingFeedback({ ...ready, audioConsent: false }).route, "do_not_process_audio");
});
test("on-request and end-session delivery respect the explicit training policy", () => {
  assert.equal(planCoachingFeedback({ ...ready, deliveryPolicy: "on_request" }).delivery, "wait_for_request");
  assert.equal(planCoachingFeedback({ ...ready, deliveryPolicy: "on_request", feedbackRequested: true }).delivery, "offer_reviewable_feedback");
  assert.equal(planCoachingFeedback({ ...ready, deliveryPolicy: "end_session" }).delivery, "retain_reviewable_draft");
  assert.equal(planCoachingFeedback({ ...ready, deliveryPolicy: "end_session", sessionEnded: true }).delivery, "offer_reviewable_feedback");
});
test("invalid inputs and missing price dimensions never become implicit success or zero", () => {
  for (const change of [{ currentTurn: NaN }, { localeFeatureVerified: undefined }, { learnerSpeaking: "no" }]) {
    assert.throws(() => planCoachingFeedback({ ...ready, ...change }), TypeError);
  }
  const input = { minutes: 10000, voiceRate: 0.08, runtimeRate: 0.02, assessmentMinutes: 2000,
    assessmentRate: 0.015, feedbackRequests: 5000, feedbackRate: 0.004,
    humanMinutes: 500, humanRate: 1, fixed: 300 };
  assert.equal(coachingBudget(input), 1850);
  assert.throws(() => coachingBudget({ ...input, assessmentMinutes: 10001 }), RangeError);
  assert.throws(() => coachingBudget({ ...input, feedbackRate: undefined }), TypeError);
});
