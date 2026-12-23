export function reviewSimulationPlane(input) {
  const states = {
    plane: ["offline-fixture", "text-simulation", "audio-simulation", "client-pilot"],
    modelType: ["turn-based", "full-duplex"],
    persona: ["general", "usim-v1"],
    language: ["en", "other"],
    scenarioSource: ["reviewed-file", "generate-from-source"],
    deployment: ["isolated-test", "production", "local-fixture"],
    question: ["business-state", "dialogue", "audible-interruption", "real-client-latency"],
  };
  for (const [field, values] of Object.entries(states)) {
    if (!values.includes(input[field])) throw new TypeError(`explicit ${field} required`);
  }
  for (const field of ["sourceUploadApproved", "testBackendIsolated", "startupContextReviewed", "interruptionRequired"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`explicit ${field} required`);
  }
  const blockers = [];
  if (input.plane !== "offline-fixture" && input.deployment !== "isolated-test") blockers.push("use-isolated-test-deployment");
  if (!input.testBackendIsolated) blockers.push("real-tool-side-effects-not-isolated");
  if (!input.startupContextReviewed) blockers.push("simulation-context-not-reviewed");
  if (input.scenarioSource === "generate-from-source" && !input.sourceUploadApproved) blockers.push("source-upload-not-approved");
  if (input.plane === "text-simulation" && input.modelType === "full-duplex") blockers.push("checked-full-duplex-profile-has-no-text-simulations");
  if (input.persona === "usim-v1" && input.language !== "en") blockers.push("checked-persona-is-english-only");
  if (input.persona === "usim-v1" && (input.interruptionRequired || input.question === "audible-interruption")) {
    blockers.push("checked-persona-does-not-exercise-interruptions");
  }
  const planeCoversQuestion = input.question === "business-state"
    || input.question === "dialogue" && input.plane !== "offline-fixture"
    || input.question === "audible-interruption" && ["audio-simulation", "client-pilot"].includes(input.plane)
    || input.question === "real-client-latency" && input.plane === "client-pilot";
  if (!planeCoversQuestion) blockers.push("test-plane-does-not-cover-requested-question");
  return {
    status: blockers.length ? "hold-test-plan-review" : "eligible-for-human-test-plan-review",
    blockers, planeCoversQuestion,
    actualProviderCalls: 0, actualTestConversations: 0,
    actualPassRate: null, actualCallerHeardLatencyMs: null, actualProductionReadiness: null,
    toolExecutionPerformed: false, sourceUploaded: false,
    note: "A reviewed plan is not an executed test, approved source transfer or real measurement.",
  };
}

export function simulationPlanBudget(input) {
  for (const field of ["scenarioCount", "samplesPerScenario"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new RangeError(`whole nonnegative ${field} required`);
  }
  if (input.samplesPerScenario < 1) throw new RangeError("at least one declared sample required");
  const plannedConversations = input.scenarioCount * input.samplesPerScenario;
  if (!Number.isSafeInteger(plannedConversations)) throw new RangeError("planned conversation count exceeds supported range");
  for (const field of ["billableAudioMinutes", "modelAllocationPerConversation", "audioMinuteAllocation",
    "humanReviewMinutes", "humanMinuteAllocation", "curationAllocation"]) {
    if (input[field] !== null && (!Number.isFinite(input[field]) || input[field] < 0)) throw new RangeError(`explicit ${field} or null required`);
  }
  const components = {
    modelActors: input.modelAllocationPerConversation === null ? null : plannedConversations * input.modelAllocationPerConversation,
    audio: input.billableAudioMinutes === null || input.audioMinuteAllocation === null ? null : input.billableAudioMinutes * input.audioMinuteAllocation,
    review: input.humanReviewMinutes === null || input.humanMinuteAllocation === null ? null : input.humanReviewMinutes * input.humanMinuteAllocation,
    curation: input.curationAllocation,
  };
  const specified = Object.values(components).some(value => value === null) ? null
    : Object.values(components).reduce((sum, value) => sum + value, 0);
  for (const value of [...Object.values(components), specified]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("simulation plan exceeds supported numeric range");
  }
  return {
    provenance: "synthetic", allRatesHypothetical: true, plannedConversations, components, specified,
    actualContractTco: null, actualProviderCalls: 0, actualPassRate: null,
    note: "Audio minutes are explicit planned billing scope, not inferred completed calls or a vendor quote.",
  };
}

export function simulationConcurrencyPlan(input) {
  for (const field of ["requested", "runLimit", "projectLimit", "occupiedProjectSlots"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new RangeError(`whole nonnegative ${field} required`);
  }
  if (input.requested < 1 || input.occupiedProjectSlots > input.projectLimit) throw new RangeError("invalid requested or occupied capacity");
  if (input.audioMinutes !== null && (!Number.isFinite(input.audioMinutes) || input.audioMinutes < 0)) throw new RangeError("explicit nonnegative audioMinutes or null required");
  const effective = Math.min(input.requested, input.runLimit, input.projectLimit - input.occupiedProjectSlots);
  return {
    effective,
    idealWorkloadLowerBoundMinutes: effective > 0 && input.audioMinutes !== null ? input.audioMinutes / effective : null,
    actualWallTimeMinutes: null, actualCallerHeardLatencyMs: null, actualProviderCalls: 0,
    note: "Synthetic balanced-workload bound; excludes startup, unequal durations, grading and retries. Limits are declared inputs, not an account quota lookup.",
  };
}

export const simulationPlaneInput = {
  plane: "audio-simulation", modelType: "full-duplex", persona: "general", language: "en",
  scenarioSource: "reviewed-file", deployment: "isolated-test", question: "audible-interruption",
  sourceUploadApproved: false, testBackendIsolated: true, startupContextReviewed: true, interruptionRequired: true,
};
export const simulationBudgetInput = {
  scenarioCount: 20, samplesPerScenario: 3, billableAudioMinutes: 90,
  modelAllocationPerConversation: 0.05, audioMinuteAllocation: 0.1,
  humanReviewMinutes: 120, humanMinuteAllocation: 0.5, curationAllocation: 200,
};
export const simulationPlaneCases = [
  { id: "audio-plan", input: simulationPlaneInput },
  { id: "text", input: { ...simulationPlaneInput, plane: "text-simulation" } },
  { id: "persona", input: { ...simulationPlaneInput, persona: "usim-v1" } },
  { id: "upload", input: { ...simulationPlaneInput, scenarioSource: "generate-from-source" } },
  { id: "tools", input: { ...simulationPlaneInput, testBackendIsolated: false } },
  { id: "client-slo", input: { ...simulationPlaneInput, question: "real-client-latency" } },
];
