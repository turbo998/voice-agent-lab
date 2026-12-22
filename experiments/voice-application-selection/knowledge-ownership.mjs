export const listedRetellKnowledgeRates = {
  voiceInfrastructureMinute: 0.055, knowledgeEnabledMinute: 0.005, billableKnowledgeBaseMonth: 8,
  currency: "USD", verified: "2026-12-23",
  sources: ["https://www.retellai.com/pricing", "https://docs.retellai.com/build/knowledge-base"],
  classification: "published_components_not_complete_quote",
};

export function knowledgeOwnershipPlan(input) {
  const numeric = ["voiceMinutes", "knowledgeEnabledMinutes", "sessions", "questionTurnsPerSession",
    "groundedTurnShare", "qualifiedCacheShare", "singleExtraAttemptShare",
    "retrievalCapacityAllocation", "retrievalOperationsAllocation", "ingestionUpdateAllocation"];
  for (const name of numeric) {
    if (!Number.isFinite(input[name]) || input[name] < 0) throw new RangeError(`${name} requires a nonnegative finite assumption`);
  }
  for (const name of ["groundedTurnShare", "qualifiedCacheShare", "singleExtraAttemptShare"]) {
    if (input[name] > 1) throw new RangeError(`${name} cannot exceed one`);
  }
  for (const name of ["managedBillableExtraKBs", "sharedRetainedBillableExtraKBs"]) {
    if (input[name] !== null && (!Number.isSafeInteger(input[name]) || input[name] < 0)) {
      throw new RangeError(`${name} requires whole billable KBs or explicit null`);
    }
  }
  if (input.ownRetrievalUnitAllocation !== null
    && (!Number.isFinite(input.ownRetrievalUnitAllocation) || input.ownRetrievalUnitAllocation < 0)) {
    throw new RangeError("retrieval unit allocation requires a nonnegative assumption or explicit null");
  }
  if (typeof input.cacheScopeQualified !== "boolean") throw new TypeError("explicit cache scope assumption required");
  if (!input.cacheScopeQualified && input.qualifiedCacheShare > 0) throw new RangeError("do not credit an unqualified cross-scope cache");
  if (input.knowledgeEnabledMinutes > input.voiceMinutes) throw new RangeError("knowledge-enabled time cannot exceed this voice ledger");
  const intendedRetrievalTurns = input.sessions * input.questionTurnsPerSession * input.groundedTurnShare;
  const cacheHits = intendedRetrievalTurns * input.qualifiedCacheShare;
  const misses = intendedRetrievalTurns - cacheHits;
  const extraAttempts = misses * input.singleExtraAttemptShare;
  const retrievalAttempts = misses + extraAttempts;
  const baseVoice = input.voiceMinutes * listedRetellKnowledgeRates.voiceInfrastructureMinute;
  const usage = input.knowledgeEnabledMinutes * listedRetellKnowledgeRates.knowledgeEnabledMinute;
  const storage = input.managedBillableExtraKBs === null ? null
    : input.managedBillableExtraKBs * listedRetellKnowledgeRates.billableKnowledgeBaseMonth;
  const retainedStorage = input.sharedRetainedBillableExtraKBs === null ? null
    : input.sharedRetainedBillableExtraKBs * listedRetellKnowledgeRates.billableKnowledgeBaseMonth;
  const queryAllocation = input.ownRetrievalUnitAllocation === null ? null : retrievalAttempts * input.ownRetrievalUnitAllocation;
  const sharedLayer = queryAllocation === null ? null : queryAllocation + input.retrievalCapacityAllocation
    + input.retrievalOperationsAllocation + input.ingestionUpdateAllocation;
  const managedIncrement = storage === null ? null : usage + storage;
  const managedKnown = storage === null ? null : baseVoice + usage + storage;
  const sharedKnown = sharedLayer === null || retainedStorage === null ? null : baseVoice + sharedLayer + retainedStorage;
  for (const value of [intendedRetrievalTurns, retrievalAttempts, baseVoice, usage, storage, retainedStorage,
    sharedLayer, managedIncrement, managedKnown, sharedKnown]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("plan exceeds supported numeric range");
  }
  return {
    provenance: "synthetic", providerCalls: 0, intendedRetrievalTurns, cacheHits, misses, extraAttempts, retrievalAttempts,
    commonVoiceInfrastructure: baseVoice, managedKnowledgeUsage: usage, managedStorage: storage,
    managedKnowledgeIncrement: managedIncrement, managedKnownComponents: managedKnown,
    sharedQueryAllocation: queryAllocation, sharedRetrievalLayer: sharedLayer, sharedRetainedStorage: retainedStorage,
    sharedKnownComponents: sharedKnown,
    actualInternalManagedQueryCount: null, actualCacheScopeReview: null,
    actualEndToEndRetrievalLatencyMs: null, measuredAnswerQuality: null, actualContractTco: null,
    exactModelIntegrationQualified: false, ownRetrievalRatesAreHypothetical: true,
  };
}

export const knowledgeOwnershipInput = {
  voiceMinutes: 10000, knowledgeEnabledMinutes: 10000,
  managedBillableExtraKBs: 2, sharedRetainedBillableExtraKBs: 0,
  sessions: 2000, questionTurnsPerSession: 5, groundedTurnShare: 0.6,
  qualifiedCacheShare: 0.25, cacheScopeQualified: true, singleExtraAttemptShare: 0.1,
  ownRetrievalUnitAllocation: 0.01, retrievalCapacityAllocation: 200,
  retrievalOperationsAllocation: 250, ingestionUpdateAllocation: 50,
};
