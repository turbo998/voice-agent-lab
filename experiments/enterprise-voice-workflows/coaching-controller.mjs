function runScenario(id) {
  const input = { currentTurn: 2, resultTurn: 2, feature: "pronunciation", practiceMode: "scripted",
    deliveryPolicy: "after_turn", localeFeatureVerified: true, audioConsent: true, referenceAvailable: true,
    sourceStable: true, learnerSpeaking: false, feedbackRequested: false, sessionEnded: false };
  if (id === "speaking") input.learnerSpeaking = true;
  else if (id === "locale") input.localeFeatureVerified = null;
  else if (id === "reference") input.referenceAvailable = false;
  else if (id === "obsolete") input.currentTurn = 3;
  else if (id === "conversation") { input.feature = "conversation_tip"; input.localeFeatureVerified = null; }
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, decision: planCoachingFeedback(input), pronunciationScore: "not measured",
    learningOutcome: "not measured", providerCalls: 0 };
}
function calculateCost(input) {
  return coachingBudget({ minutes: input.minutes, voiceRate: 0.08, runtimeRate: 0.02,
    assessmentMinutes: input.assessedMinutes, assessmentRate: 0.015,
    feedbackRequests: input.requests, feedbackRate: 0.004, humanMinutes: 500, humanRate: 1, fixed: 300 });
}
