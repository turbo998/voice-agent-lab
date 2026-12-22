export const duplexListedRates = {
  model: "gemini-live-duplex-1", surface: "live-interactions-v1beta", currency: "USD",
  audioMinute: 0.09, audioVideoMinute: 0.105, standbyMinute: 0.02,
  thinkingInputMillion: 1.5, cachedThinkingInputMillion: 0.075, thinkingOutputMillion: 7.5,
  source: "https://aistudio.google.com/docs/models/gemini-live-duplex-1#pricing",
  verified: "2026-12-23", classification: "published_component_rates_not_customer_quote",
};

export function duplexComponentBudget(input) {
  if (input.model !== duplexListedRates.model || input.surface !== duplexListedRates.surface) {
    throw new RangeError("listed rates apply only to the exact documented model and API surface");
  }
  if (!["webrtc", "websocket"].includes(input.transport)) throw new TypeError("explicit transport required");
  for (const key of ["audioOnlySeconds", "audioVideoSeconds", "standbySeconds"]) {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0) throw new RangeError(`${key} must be billed whole seconds`);
  }
  if (input.transport !== "webrtc" && input.standbySeconds > 0) {
    throw new RangeError("the verified source does not support WebSocket standby billing");
  }
  const tokenKeys = ["uncachedThinkingInputTokens", "cachedThinkingInputTokens", "thinkingOutputTokens"];
  for (const key of tokenKeys) {
    if (input[key] !== null && (!Number.isSafeInteger(input[key]) || input[key] < 0)) {
      throw new RangeError(`${key} must be a nonnegative token count or explicit null`);
    }
  }
  const sessionCost = input.audioOnlySeconds / 60 * duplexListedRates.audioMinute
    + input.audioVideoSeconds / 60 * duplexListedRates.audioVideoMinute
    + input.standbySeconds / 60 * duplexListedRates.standbyMinute;
  const missing = tokenKeys.filter(key => input[key] === null);
  const thinkingCost = missing.length ? null : (input.uncachedThinkingInputTokens * duplexListedRates.thinkingInputMillion
    + input.cachedThinkingInputTokens * duplexListedRates.cachedThinkingInputMillion
    + input.thinkingOutputTokens * duplexListedRates.thinkingOutputMillion) / 1e6;
  return { provenance: "synthetic", providerCalls: 0, listedRates: duplexListedRates,
    sessionCost, thinkingCost, missing, modelComponentSubtotal: thinkingCost === null ? null : sessionCost + thinkingCost,
    contractTco: null, measuredSpeechLatencyMs: null, measuredQuality: null };
}

const checks = ["endpointEligible", "languageQualified", "voiceCompatible", "brandRightsApproved",
  "businessToolsQualified", "playbackQualified", "rollbackEligible", "usageReconciled", "governanceReviewed"];

export function releaseQualification(candidate) {
  if (typeof candidate.id !== "string" || !candidate.id) throw new TypeError("candidate ID required");
  for (const check of checks) {
    if (!["pass", "fail", "unknown"].includes(candidate.checks?.[check])) {
      throw new TypeError(`explicit status required for ${check}`);
    }
  }
  const blockers = checks.filter(check => candidate.checks[check] !== "pass");
  if (typeof candidate.servedVersion !== "string" || !candidate.servedVersion) blockers.push("servedVersionUnknown");
  if (candidate.evidenceFor !== candidate.id) blockers.push("evidenceForDifferentCandidate");
  return { decision: blockers.length ? "blocked" : "eligible-for-human-release-review",
    blockers, changesProduction: false, independentProviderValidation: false };
}

export const releaseInput = {
  model: "gemini-live-duplex-1", surface: "live-interactions-v1beta", transport: "webrtc",
  audioOnlySeconds: 6750 * 60, audioVideoSeconds: 2250 * 60, standbySeconds: 1000 * 60,
  uncachedThinkingInputTokens: 2000000, cachedThinkingInputTokens: 1000000, thinkingOutputTokens: 500000,
};
export const releaseFixtures = [
  { id: "fixture-A", evidenceFor: "fixture-A", servedVersion: "fixture-version-A",
    checks: Object.fromEntries(checks.map(check => [check, "pass"])) },
  { id: "fixture-EU-availability", evidenceFor: "fixture-EU-availability", servedVersion: "fixture-version-A",
    checks: Object.fromEntries(checks.map(check => [check, check === "endpointEligible" ? "fail" : "pass"])) },
  { id: "fixture-new-alias-resolution", evidenceFor: "fixture-old-candidate", servedVersion: "fixture-version-B",
    checks: Object.fromEntries(checks.map(check => [check, "pass"])) },
  { id: "fixture-missing-usage", evidenceFor: "fixture-missing-usage", servedVersion: null,
    checks: Object.fromEntries(checks.map(check => [check, check === "usageReconciled" ? "unknown" : "pass"])) },
];
