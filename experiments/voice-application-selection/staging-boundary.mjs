export function reviewStagingBoundary(input) {
  if (!["shared-named-deployment", "separate-test-project", "self-hosted-test"].includes(input.mode)) {
    throw new TypeError("explicit supported mode required");
  }
  const checks = ["routeVerified", "credentialsReviewed", "testDataAndToolsIsolated", "telemetryReviewed", "lifecycleReviewed"];
  for (const field of [...checks, "hardIsolationRequired", "sessionsMustSurviveRedeploy", "alwaysWarmRequired"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`explicit ${field} required`);
  }
  const blockers = checks.filter(field => !input[field]).map(field => `review-required:${field}`);
  const shared = input.mode === "shared-named-deployment";
  if (shared && input.hardIsolationRequired) blockers.push("same-agent-deployments-share-secret-material");
  if (shared && input.sessionsMustSurviveRedeploy) blockers.push("nonproduction-redeploy-has-no-drain");
  if (shared && input.alwaysWarmRequired) blockers.push("nonproduction-scales-to-zero-on-all-plans");
  return {
    status: blockers.length ? "hold-environment-review" : "eligible-for-human-environment-review",
    blockers, documentedSharedSecretScope: shared,
    actualDeploymentChanges: 0, actualSecretsRead: 0, actualProviderCalls: 0,
    actualIsolationProof: null, actualSessionSurvival: null, actualCallerHeardLatencyMs: null,
    note: "Synthetic evidence checklist only. A project name, prefix or true input flag is not an implemented control or independent verification.",
  };
}

export function stagingBudget(input) {
  for (const field of ["audioMinutes", "audioMinuteAllocation", "awakeHours", "computeHourAllocation", "maintenance"]) {
    if (input[field] !== null && (!Number.isFinite(input[field]) || input[field] < 0)) throw new RangeError(`explicit nonnegative ${field} or null required`);
  }
  const components = {
    testAudio: input.audioMinutes === null || input.audioMinuteAllocation === null ? null : input.audioMinutes * input.audioMinuteAllocation,
    awakeCompute: input.awakeHours === null || input.computeHourAllocation === null ? null : input.awakeHours * input.computeHourAllocation,
    maintenance: input.maintenance,
  };
  const specified = Object.values(components).some(value => value === null) ? null
    : Object.values(components).reduce((sum, value) => sum + value, 0);
  if ([...Object.values(components), specified].some(value => value !== null && !Number.isFinite(value))) throw new RangeError("budget exceeds supported numeric range");
  return {
    provenance: "synthetic", allRatesHypothetical: true, components, specified,
    platformSubscription: null, completeContractTco: null, actualProviderCalls: 0,
    note: "Specified subtotal excludes unpriced plan fees, production voice, transport, storage, egress and tax. Nothing is provisioned.",
  };
}

export function reviewTestSlots(input) {
  for (const field of ["productionReserved", "otherTestsActive", "requested"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new RangeError(`whole nonnegative ${field} required`);
  }
  if (input.requested < 1 || !Number.isSafeInteger(input.productionReserved + input.otherTestsActive)) throw new RangeError("invalid requested load or occupied sum");
  if (input.limit !== null && (!Number.isSafeInteger(input.limit) || input.limit < 0)) throw new RangeError("explicit whole nonnegative limit or null required");
  const available = input.limit === null ? null : Math.max(0, input.limit - input.productionReserved - input.otherTestsActive);
  return {
    available, status: available === null ? "hold-unknown-limit" : input.requested > available ? "hold-requested-load" : "review-test-load",
    actualCapacityReserved: false, actualLoadTrials: 0, actualLatencyMs: null,
    note: "Hypothetical concurrent-session pool, not quota discovery/reservation. RPM/TPM constraints require different models.",
  };
}

export const stagingInput = {
  mode: "shared-named-deployment", routeVerified: true, credentialsReviewed: true,
  testDataAndToolsIsolated: true, telemetryReviewed: true, lifecycleReviewed: true,
  hardIsolationRequired: false, sessionsMustSurviveRedeploy: false, alwaysWarmRequired: false,
};
export const stagingBudgetInput = { audioMinutes: 200, audioMinuteAllocation: 0.1, awakeHours: 12, computeHourAllocation: 0.08, maintenance: 300 };
export const stagingCases = [
  { id: "shared-review", input: stagingInput },
  { id: "hard-isolation", input: { ...stagingInput, hardIsolationRequired: true } },
  { id: "routing", input: { ...stagingInput, routeVerified: false } },
  { id: "active-sessions", input: { ...stagingInput, sessionsMustSurviveRedeploy: true } },
  { id: "always-warm", input: { ...stagingInput, alwaysWarmRequired: true } },
  { id: "project-unverified", input: { ...stagingInput, mode: "separate-test-project", credentialsReviewed: false } },
  { id: "self-hosted-unverified", input: { ...stagingInput, mode: "self-hosted-test", lifecycleReviewed: false } },
];
