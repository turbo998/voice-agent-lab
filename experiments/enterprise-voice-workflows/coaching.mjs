export function planCoachingFeedback(input) {
  for (const field of ["currentTurn", "resultTurn"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
  }
  if (!["conversation_tip", "pronunciation"].includes(input.feature)) throw new TypeError("Invalid feature");
  if (!["scripted", "unscripted"].includes(input.practiceMode)) throw new TypeError("Invalid practice mode");
  if (!["on_request", "after_turn", "end_session"].includes(input.deliveryPolicy)) throw new TypeError("Invalid delivery policy");
  if (![true, false, null].includes(input.localeFeatureVerified)) throw new TypeError("localeFeatureVerified must be boolean or null");
  for (const field of ["audioConsent", "referenceAvailable", "sourceStable", "learnerSpeaking", "feedbackRequested", "sessionEnded"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicit`);
  }
  if (!input.audioConsent) return { route: "do_not_process_audio", delivery: "consent_required" };
  if (input.currentTurn !== input.resultTurn) return { route: "discard_obsolete_result", delivery: "none" };
  if (!input.sourceStable) return { route: "wait_for_stable_evidence", delivery: "draft_only" };
  if (input.feature === "pronunciation") {
    if (input.localeFeatureVerified !== true) return { route: "verify_exact_locale_feature", delivery: "no_score" };
    if (input.practiceMode === "scripted" && !input.referenceAvailable) {
      return { route: "request_reference_text", delivery: "no_score" };
    }
  }
  const route = input.feature === "pronunciation" ? "use_dedicated_speech_assessment" : "general_coaching_not_phoneme_scoring";
  if (input.learnerSpeaking) return { route, delivery: "wait_without_interrupting" };
  if (input.deliveryPolicy === "on_request" && !input.feedbackRequested) return { route, delivery: "wait_for_request" };
  if (input.deliveryPolicy === "end_session" && !input.sessionEnded) return { route, delivery: "retain_reviewable_draft" };
  return { route, delivery: "offer_reviewable_feedback" };
}
export function coachingBudget(input) {
  for (const field of ["minutes", "voiceRate", "runtimeRate", "assessmentMinutes", "assessmentRate",
    "feedbackRequests", "feedbackRate", "humanMinutes", "humanRate", "fixed"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  if (input.assessmentMinutes > input.minutes) throw new RangeError("Example assessed minutes must be a subset of practice minutes");
  const total = input.minutes * (input.voiceRate + input.runtimeRate) + input.assessmentMinutes * input.assessmentRate
    + input.feedbackRequests * input.feedbackRate + input.humanMinutes * input.humanRate + input.fixed;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
