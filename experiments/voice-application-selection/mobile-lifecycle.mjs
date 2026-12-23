export function reviewMobileVoiceLifecycle(input) {
  const states = {
    surface: ["browser", "ios-native", "android-native", "cross-platform-native"],
    visibility: ["visible", "hidden", "unknown"],
    requestedMode: ["foreground-only", "approved-background"],
    userIntent: ["continue", "pause", "end"],
    microphone: ["granted", "denied", "unknown"],
    backgroundPath: ["qualified", "not-qualified", "unknown"],
    media: ["live", "interrupted", "closed", "unknown"],
    cloudSession: ["open", "closing", "closed", "unknown"],
    identity: ["current", "expired", "unknown"],
    businessResult: ["not-started", "pending", "confirmed", "unknown"],
    usage: ["final", "pending", "unknown"],
  };
  for (const [field, values] of Object.entries(states)) {
    if (!values.includes(input[field])) throw new TypeError(`explicit ${field} state required`);
  }
  const blockers = [];
  if (input.userIntent !== "continue") blockers.push(`user-${input.userIntent}-requested`);
  if (input.microphone !== "granted") blockers.push("microphone-not-granted");
  if (input.identity !== "current") blockers.push("business-identity-not-current");
  if (input.media !== "live") blockers.push("media-not-live");
  if (input.cloudSession !== "open") blockers.push("cloud-session-not-open");
  if (input.visibility !== "visible") {
    if (input.visibility === "unknown") blockers.push("visibility-unknown");
    if (input.requestedMode !== "approved-background") blockers.push("foreground-mode-needs-visible-app");
    else if (input.backgroundPath !== "qualified") blockers.push("background-path-not-qualified");
  }
  const captureMustStop = input.userIntent !== "continue" || input.microphone !== "granted"
    || input.cloudSession === "closed";
  return {
    status: blockers.length ? "hold-current-voice-experience" : "eligible-for-human-experience-review",
    blockers,
    localCaptureRecommendation: captureMustStop ? "stop-local-capture" : "review-current-path-no-automatic-start",
    cloudClosureConfirmed: input.cloudSession === "closed",
    finalUsageConfirmed: input.usage === "final",
    businessAction: ["pending", "unknown"].includes(input.businessResult)
      ? "reconcile-original-operation-before-any-retry" : "no-operation-replayed",
    automaticCaptureStarted: false,
    automaticBusinessReplay: false,
    actualDeviceTrials: 0,
    providerCalls: 0,
    warning: "These are synthetic review states, not OS permissions, device qualification or an execution grant.",
  };
}

export function mobileVoicePlan(input) {
  for (const name of ["appMaintenance", "deviceQa", "supportAllocation"]) {
    if (!Number.isFinite(input[name]) || input[name] < 0) throw new RangeError(`finite nonnegative ${name} required`);
  }
  for (const name of ["cloudBilledMinutes", "cloudMinuteRate"]) {
    if (input[name] !== null && (!Number.isFinite(input[name]) || input[name] < 0)) {
      throw new RangeError(`${name} requires a nonnegative assumption or explicit null`);
    }
  }
  if (typeof input.usageReconciled !== "boolean") throw new TypeError("explicit usage reconciliation required");
  const appAllocations = input.appMaintenance + input.deviceQa + input.supportAllocation;
  const cloudComponent = input.cloudBilledMinutes === null || input.cloudMinuteRate === null
    ? null : input.cloudBilledMinutes * input.cloudMinuteRate;
  const specifiedPlan = cloudComponent === null ? null : appAllocations + cloudComponent;
  for (const value of [appAllocations, cloudComponent, specifiedPlan]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("plan exceeds supported numeric range");
  }
  return {
    provenance: "synthetic", allRatesHypothetical: true, appAllocations, cloudComponent, specifiedPlan,
    finalSpecifiedPlan: input.usageReconciled ? specifiedPlan : null,
    actualContractTco: null, measuredBackgroundContinuity: null, measuredResumeLatencyMs: null,
    actualDeviceTrials: 0, providerCalls: 0,
    note: "The billed-minute input is independent of page visibility, mute and local conversation duration.",
  };
}

export const mobileLifecycleInput = {
  surface: "android-native", visibility: "visible", requestedMode: "foreground-only", userIntent: "continue",
  microphone: "granted", backgroundPath: "unknown", media: "live", cloudSession: "open",
  identity: "current", businessResult: "pending", usage: "pending",
};
export const mobileBudgetInput = {
  cloudBilledMinutes: 12000, cloudMinuteRate: 0.08, appMaintenance: 300, deviceQa: 500,
  supportAllocation: 200, usageReconciled: true,
};
export const mobileLifecycleCases = [
  { id: "foreground", input: mobileLifecycleInput },
  { id: "hidden", input: { ...mobileLifecycleInput, visibility: "hidden" } },
  { id: "native-background", input: { ...mobileLifecycleInput,
    visibility: "hidden", requestedMode: "approved-background", backgroundPath: "qualified" } },
  { id: "end-unknown", input: { ...mobileLifecycleInput, userIntent: "end", cloudSession: "unknown", usage: "unknown" } },
  { id: "return-expired", input: { ...mobileLifecycleInput, identity: "expired", businessResult: "unknown" } },
];
