export function reviewContactMemory(input) {
  const states = {
    channel: ["phone", "sms", "web"],
    conversationState: ["active", "ended", "unknown"],
    storagePolicy: ["standard", "redacted", "zdr"],
    transcript: ["usable", "missing", "redaction-failed", "unknown"],
    memory: ["approved-current", "stale", "cleared", "unreviewed", "unknown"],
    readPath: ["qualified", "unknown", "unsupported"],
    requestedUse: ["continuity", "account-fact", "authorization"],
  };
  for (const [field, values] of Object.entries(states)) {
    if (!values.includes(input[field])) throw new TypeError(`explicit ${field} state required`);
  }
  for (const field of ["readingEnabled", "savingEnabled", "policyApproved", "trustedSubjectBound", "currentCorrection", "smsAutoCloseConfigured"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`explicit ${field} required`);
  }
  const providerSavePrerequisites = input.savingEnabled && input.channel !== "web"
    && input.conversationState === "ended" && (input.channel !== "sms" || input.smsAutoCloseConfigured)
    && input.storagePolicy !== "zdr" && input.transcript === "usable";
  let status;
  if (!input.readingEnabled) status = "memory-reading-disabled";
  else if (!input.policyApproved || !input.trustedSubjectBound || input.readPath !== "qualified") status = "hold-context-review";
  else if (input.requestedUse === "authorization") status = "memory-never-grants-authorization";
  else if (input.requestedUse === "account-fact") status = "read-current-authoritative-business-system";
  else if (input.memory === "cleared") status = "no-stored-context-to-use";
  else if (input.memory !== "approved-current") status = "hold-stale-or-unreviewed-memory";
  else status = input.currentCorrection ? "prefer-current-correction-for-this-task" : "review-approved-continuity-context";
  return {
    status, providerProfileSavePrerequisitesMet: providerSavePrerequisites,
    enterpriseSaveReviewReady: providerSavePrerequisites && input.policyApproved && input.trustedSubjectBound,
    contextReadExecuted: false, memoryWriteExecuted: false, identityEstablishedByMemory: false,
    otherCopiesDeletionConfirmed: false, actualCustomerRecords: 0, providerCalls: 0,
    note: "Product prerequisites and extra enterprise review gates are separate; this fixture performs neither lookup nor enforcement.",
  };
}

export function contactMemoryPlan(input) {
  const counts = ["billableSaveRuns", "backfillConversations", "customFieldMerges"];
  for (const field of counts) {
    if (input[field] !== null && (!Number.isSafeInteger(input[field]) || input[field] < 0)) {
      throw new RangeError(`whole ${field} or explicit null required`);
    }
  }
  if (!Number.isFinite(input.governanceIntegrationAllocation) || input.governanceIntegrationAllocation < 0) {
    throw new RangeError("finite nonnegative governance/integration allocation required");
  }
  const components = Object.fromEntries(counts.map(field => [field, input[field] === null ? null : input[field] * 0.005]));
  const writeComponents = Object.values(components).some(value => value === null) ? null
    : Object.values(components).reduce((sum, value) => sum + value, 0);
  const specified = writeComponents === null ? null : writeComponents + input.governanceIntegrationAllocation;
  if (specified !== null && !Number.isFinite(specified)) throw new RangeError("memory plan exceeds supported numeric range");
  return {
    provenance: "synthetic", components, writeComponents, specified,
    governanceIntegrationAllocation: input.governanceIntegrationAllocation,
    actualContractTco: null, actualCustomerRetentionOutcome: null, actualPersonalizationGain: null,
    actualCustomerRecords: 0, providerCalls: 0,
    rates: { usdPerRunOrProcessedConversationOrMerge: 0.005, verified: "2026-12-24",
      sources: ["https://docs.retellai.com/features/contact-memory", "https://docs.retellai.com/integrations/crm-overview"] },
    note: "Published write components only; governance allocation is hypothetical. No per-call/minute/read price is inferred.",
  };
}

export const contactMemoryInput = {
  channel: "phone", conversationState: "ended", smsAutoCloseConfigured: true,
  storagePolicy: "redacted", transcript: "usable", memory: "approved-current",
  readPath: "qualified",
  requestedUse: "continuity", readingEnabled: true, savingEnabled: true,
  policyApproved: true, trustedSubjectBound: true, currentCorrection: false,
};
export const contactMemoryBudgetInput = {
  billableSaveRuns: 1400, backfillConversations: 600, customFieldMerges: 800, governanceIntegrationAllocation: 600,
};
export const contactMemoryCases = [
  { id: "base", input: contactMemoryInput },
  { id: "phone-only", input: { ...contactMemoryInput, trustedSubjectBound: false } },
  { id: "account", input: { ...contactMemoryInput, requestedUse: "account-fact" } },
  { id: "clear", input: { ...contactMemoryInput, memory: "cleared" } },
  { id: "web", input: { ...contactMemoryInput, channel: "web", readPath: "unknown" } },
  { id: "zdr", input: { ...contactMemoryInput, storagePolicy: "zdr" } },
];
