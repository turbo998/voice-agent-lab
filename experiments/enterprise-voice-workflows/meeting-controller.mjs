function runScenario(id) {
  const input = { meetingId: "demo-meeting", sourceLanguage: "en", activeSourceCount: 1,
    meetingAuthorized: true, humanInterpreterActive: false, allTargetsRequired: true, verifiedTargets: ["zh", "es"],
    requests: [{ language: "en", listeners: 40 }, { language: "zh", listeners: 12 },
      { language: "zh", listeners: 18 }, { language: "es", listeners: 20 }] };
  if (id === "overlap") input.activeSourceCount = 2;
  else if (id === "human") input.humanInterpreterActive = true;
  else if (id === "missing") input.verifiedTargets = ["zh"];
  else if (id === "partial") { input.verifiedTargets = ["zh"]; input.allTargetsRequired = false; }
  else if (id !== "shared") throw new Error("Unknown synthetic scenario");
  return { input, plan: planMeetingStreams(input), actualMediaOrTranslationCalls: 0 };
}
function calculateCost(input) {
  return meetingBudget({ sourceMinutes: input.minutes, targets: input.targets, inputTokensPerSecond: 25,
    outputMinutesPerTarget: input.minutes, outputTokensPerSecond: 25, inputPricePerMillion: 3.5,
    outputPricePerMillion: 21, listenerMinutes: input.listenerMinutes, mediaRate: 0.001,
    humanHours: 40, humanHourlyRate: 40, fixed: 300 }).total;
}
