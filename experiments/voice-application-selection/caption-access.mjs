export function captionAccessReview(input) {
  const choices = {
    requestedMode: ["voice", "voice-with-captions", "text"],
    microphone: ["granted", "denied", "unknown"],
    playback: ["ready", "blocked", "unknown"],
    captionCapability: ["interim", "turn-final", "unavailable", "unknown"],
    captionHealth: ["ready", "lost", "unknown"],
    requiredCaptionMode: ["interim", "turn-final"],
    textPath: ["independent-ready", "depends-on-media", "unavailable", "unknown"],
  };
  for (const [field, values] of Object.entries(choices)) {
    if (!values.includes(input[field])) throw new TypeError(`explicit ${field} required`);
  }
  for (const field of ["voicePathQualified", "keyboardWorkflowQualified", "businessSessionQualified"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`explicit ${field} required`);
  }
  const voice = input.voicePathQualified && input.microphone === "granted" && input.playback === "ready";
  const text = input.textPath === "independent-ready" && input.keyboardWorkflowQualified && input.businessSessionQualified;
  const captions = input.captionHealth === "ready" && (input.captionCapability === "interim"
    || input.requiredCaptionMode === "turn-final" && input.captionCapability === "turn-final");
  let decision;
  if (input.requestedMode === "text") decision = text ? "ready-independent-text" : "needs-accessible-assistance";
  else if (voice && input.keyboardWorkflowQualified && input.businessSessionQualified
    && (input.requestedMode === "voice" || captions)) decision = `ready-${input.requestedMode}`;
  else decision = text ? "offer-independent-text-choice" : "needs-accessible-assistance";
  return {
    decision, voiceReady: voice, independentTextReady: text, requestedCaptionModeReady: captions,
    switchesModeAutomatically: false, performsBusinessAction: false, providerCalls: 0,
    actualAssistiveTechnologyTrials: 0, actualWcagConformance: null,
    note: "A display transcript is not a text input channel, user confirmation or a conformance certificate.",
  };
}

export function captionChannelBudget(input) {
  const names = ["voiceMinutes", "captionMinutes", "textTurns", "operationsAllocation", "textOperationsAllocation"];
  for (const name of names) {
    if (!Number.isFinite(input[name]) || input[name] < 0) throw new RangeError(`${name} must be a nonnegative finite assumption`);
  }
  if (input.captionMinutes > input.voiceMinutes) throw new RangeError("this fixture captions only its declared voice minutes");
  for (const name of ["voiceMinuteRate", "captionMinuteRate", "textTurnRate"]) {
    if (input[name] !== null && (!Number.isFinite(input[name]) || input[name] < 0)) throw new RangeError(`explicit ${name} or null required`);
  }
  if (typeof input.voiceUsageFinal !== "boolean") throw new TypeError("explicit voice usage reconciliation required");
  const components = {
    voice: input.voiceMinuteRate === null ? null : input.voiceMinutes * input.voiceMinuteRate,
    captions: input.captionMinuteRate === null ? null : input.captionMinutes * input.captionMinuteRate,
    text: input.textTurnRate === null ? null : input.textTurns * input.textTurnRate,
    operations: input.operationsAllocation + input.textOperationsAllocation,
  };
  const specified = Object.values(components).some(value => value === null) ? null
    : Object.values(components).reduce((sum, value) => sum + value, 0);
  for (const value of [...Object.values(components), specified]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("budget exceeds supported numeric range");
  }
  return { provenance: "synthetic", allRatesHypothetical: true, components, specified,
    finalHypotheticalPlan: input.voiceUsageFinal ? specified : null,
    actualContractTco: null, measuredCaptionAccuracy: null, providerCalls: 0 };
}

export const captionAccessInput = {
  requestedMode: "voice-with-captions", microphone: "granted", playback: "ready",
  captionCapability: "interim", captionHealth: "ready", requiredCaptionMode: "interim",
  textPath: "independent-ready", voicePathQualified: true, keyboardWorkflowQualified: true, businessSessionQualified: true,
};
export const captionBudgetInput = {
  voiceMinutes: 10000, captionMinutes: 10000, textTurns: 0, voiceMinuteRate: 0.1,
  captionMinuteRate: 0.01, textTurnRate: 0.002, operationsAllocation: 200, textOperationsAllocation: 0,
  voiceUsageFinal: true,
};
