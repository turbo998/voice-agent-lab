export function reviewVoiceFallback(input) {
  const enums = {
    mechanism: ["inference-tts", "plugin-tts", "plugin-llm", "realtime-adapter", "retell-tts"],
    runtime: ["python", "nodejs", "managed"],
    realtimeMode: ["turn-based", "full-duplex", "not-applicable"],
    output: ["none", "audio-started", "text-or-tools-started"],
    failure: ["recoverable", "unrecoverable"],
    businessResult: ["not-started", "pending", "confirmed", "unknown"],
  };
  for (const [field, values] of Object.entries(enums)) {
    if (!values.includes(input[field])) throw new TypeError(`explicit ${field} required`);
  }
  const checks = ["language", "processingScope", "voiceRights", "toolContract", "capacity"];
  for (const name of checks) {
    if (!["pass", "fail", "unknown"].includes(input.candidate?.[name])) throw new TypeError(`explicit candidate ${name} required`);
  }
  const blockers = checks.filter(name => input.candidate[name] !== "pass").map(name => `${name}-not-qualified`);
  let documentedBehavior;
  if (input.mechanism === "realtime-adapter") {
    if (input.runtime !== "python") blockers.push("documented-realtime-adapter-is-python-only");
    if (input.realtimeMode !== "turn-based") blockers.push("full-duplex-or-unspecified-mode-not-supported");
    documentedBehavior = input.failure === "recoverable"
      ? "plugin-reconnects-recoverable-error-not-adapter-swap"
      : "interrupt-transfer-chat-context-regenerate-reply-drop-user-audio-during-swap";
  } else if (input.mechanism === "plugin-llm") {
    documentedBehavior = input.output === "text-or-tools-started"
      ? "default-raises-error-instead-of-restarting-partial-response" : "try-ordered-plugin-llms-after-retries";
    if (input.output === "text-or-tools-started") blockers.push("default-partial-output-guard");
  } else if (input.mechanism === "plugin-tts") {
    if (input.output === "audio-started") {
      blockers.push("no-mid-utterance-adapter-switch-after-audio");
      documentedBehavior = input.runtime === "python"
        ? "warning-and-early-utterance-end" : "non-retryable-error-event";
    } else documentedBehavior = "try-next-plugin-tts-after-retries";
  } else if (input.mechanism === "inference-tts") {
    documentedBehavior = input.output === "audio-started"
      ? "service-may-replay-whole-turn-with-backup-voice" : "service-managed-tts-chain";
  } else documentedBehavior = "managed-tts-fallback-not-whole-agent-or-carrier-migration";
  if (["plugin-tts", "plugin-llm"].includes(input.mechanism) && input.runtime === "managed") {
    blockers.push("plugin-adapter-needs-agent-runtime");
    documentedBehavior = "unsupported-agent-runtime";
  }
  if (input.mechanism === "retell-tts" && input.runtime !== "managed") {
    blockers.push("retell-tts-profile-is-service-managed");
  }
  return {
    status: blockers.length ? "hold-backup-route-review" : "eligible-for-human-backup-route-review",
    blockers, documentedBehavior,
    businessAction: ["pending", "unknown"].includes(input.businessResult)
      ? "reconcile-original-before-business-retry" : "no-original-business-replay",
    originalToolResubmitted: false, providerSwitchExecuted: false,
    seamlessAudioGuaranteed: false, fullServiceContinuityQualified: false, providerCalls: 0,
    note: "Published default behavior plus additional enterprise review gates, not an SDK implementation or automatic enforcement.",
  };
}

export function fallbackReservePlan(input) {
  for (const field of ["primaryBilledMinutes", "fallbackBilledMinutes", "recoveryProbeRequests",
    "reserveAllocation", "operationsAllocation"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new RangeError(`finite nonnegative ${field} required`);
  }
  for (const field of ["primaryMinuteRate", "fallbackMinuteRate", "probeRequestAllocation"]) {
    if (input[field] !== null && (!Number.isFinite(input[field]) || input[field] < 0)) throw new RangeError(`explicit ${field} or null required`);
  }
  if (typeof input.usageFinal !== "boolean") throw new TypeError("explicit usage finality required");
  if (!Number.isSafeInteger(input.recoveryProbeRequests)) throw new RangeError("whole recovery probe requests required");
  const components = {
    primary: input.primaryMinuteRate === null ? null : input.primaryBilledMinutes * input.primaryMinuteRate,
    fallback: input.fallbackMinuteRate === null ? null : input.fallbackBilledMinutes * input.fallbackMinuteRate,
    recoveryProbes: input.probeRequestAllocation === null ? null : input.recoveryProbeRequests * input.probeRequestAllocation,
    reserve: input.reserveAllocation, operations: input.operationsAllocation,
  };
  const specified = Object.values(components).some(value => value === null) ? null
    : Object.values(components).reduce((sum, value) => sum + value, 0);
  for (const value of [...Object.values(components), specified]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("reserve plan exceeds supported numeric range");
  }
  return { provenance: "synthetic", allRatesHypothetical: true, components, specified,
    finalSpecifiedPlan: input.usageFinal ? specified : null,
    actualContractTco: null, measuredFailoverLatencyMs: null, measuredAvailability: null, providerCalls: 0 };
}

export const fallbackReviewInput = {
  mechanism: "realtime-adapter", runtime: "python", realtimeMode: "turn-based", output: "audio-started",
  failure: "unrecoverable", businessResult: "pending",
  candidate: { language: "pass", processingScope: "pass", voiceRights: "pass", toolContract: "pass", capacity: "pass" },
};
export const fallbackBudgetInput = {
  primaryBilledMinutes: 9500, fallbackBilledMinutes: 500, primaryMinuteRate: 0.08, fallbackMinuteRate: 0.12,
  recoveryProbeRequests: 2000, probeRequestAllocation: 0.001, reserveAllocation: 600, operationsAllocation: 300, usageFinal: true,
};
export const fallbackCases = [
  { id: "base", input: fallbackReviewInput },
  { id: "duplex", input: { ...fallbackReviewInput, realtimeMode: "full-duplex" } },
  { id: "node", input: { ...fallbackReviewInput, runtime: "nodejs" } },
  { id: "scope", input: { ...fallbackReviewInput, candidate: { ...fallbackReviewInput.candidate, processingScope: "unknown" } } },
  { id: "partial-llm", input: { ...fallbackReviewInput, mechanism: "plugin-llm", output: "text-or-tools-started" } },
];
