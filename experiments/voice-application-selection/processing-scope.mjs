export function qualifyProcessingFlow(policy, hops) {
  for (const key of ["processingBoundaries", "storageBoundaries", "requiredHops", "allowedDataClasses"]) {
    if (!Array.isArray(policy[key]) || policy[key].length === 0
      || policy[key].some(value => typeof value !== "string" || !value)
      || new Set(policy[key]).size !== policy[key].length) {
      throw new TypeError(`${key} requires explicit unique entries`);
    }
  }
  if (typeof policy.candidate !== "string" || !policy.candidate || !Array.isArray(hops)) {
    throw new TypeError("candidate and explicit hop inventory required");
  }
  const ids = new Set();
  const blockers = [];
  for (const hop of hops) {
    if (typeof hop.id !== "string" || !hop.id || ids.has(hop.id)) throw new TypeError("hop IDs must be unique");
    ids.add(hop.id);
    if (!Array.isArray(hop.dataClasses) || hop.dataClasses.some(value => typeof value !== "string")
      || !["verified-fixture", "pending", "rejected"].includes(hop.review)) {
      throw new TypeError(`explicit data classes and review state required for ${hop.id}`);
    }
    if (hop.review !== "verified-fixture") blockers.push(`${hop.id}:evidence-pending-or-rejected`);
    if (hop.evidenceFor !== policy.candidate) blockers.push(`${hop.id}:different-candidate`);
    if (!policy.processingBoundaries.includes(hop.processingBoundary)) blockers.push(`${hop.id}:processing-boundary`);
    if (hop.storageBoundary !== "not-stored" && !policy.storageBoundaries.includes(hop.storageBoundary)) {
      blockers.push(`${hop.id}:storage-boundary`);
    }
    if (hop.dataClasses.some(value => !policy.allowedDataClasses.includes(value))) blockers.push(`${hop.id}:data-class`);
  }
  for (const id of policy.requiredHops) if (!ids.has(id)) blockers.push(`${id}:inventory-missing`);
  return { decision: blockers.length ? "blocked-for-review" : "eligible-for-architecture-review", blockers,
    providerCalls: 0, changesDeployment: false, legalComplianceCertified: false };
}

export function dataBoundaryBudget(input) {
  const { minutes, archiveMbPerMinute, retentionBillingMonths, copies, storagePerGbMonth,
    modelPerMinute, channelPerMinute, observabilityPerMinute, privateConnectivity,
    governanceOperations, humanReview } = input;
  for (const [name, value] of Object.entries({ minutes, archiveMbPerMinute, retentionBillingMonths, copies,
    storagePerGbMonth, modelPerMinute, channelPerMinute, observabilityPerMinute,
    privateConnectivity, governanceOperations, humanReview })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (!Number.isSafeInteger(copies) || copies < 1) throw new RangeError("copies must be a positive whole number");
  const newArchiveGb = minutes * archiveMbPerMinute / 1000;
  const steadyStoredGb = newArchiveGb * retentionBillingMonths * copies;
  const storageCost = steadyStoredGb * storagePerGbMonth;
  const components = { model: minutes * modelPerMinute, channel: minutes * channelPerMinute,
    observability: minutes * observabilityPerMinute, storage: storageCost,
    privateConnectivity, governanceOperations, humanReview };
  const total = Object.values(components).reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(total)) throw new RangeError("budget exceeds the supported numeric range");
  return { provenance: "synthetic", newArchiveGb, steadyStoredGb, storageCost, components, planningTotal: total,
    actualContractTco: null, actualProcessingVerified: false, deletionProven: false, measuredSpeechLatencyMs: null };
}

export const processingPolicy = {
  candidate: "fixture-config-A", processingBoundaries: ["fixture-approved-zone"],
  storageBoundaries: ["fixture-approved-zone"],
  requiredHops: ["media", "speech-input", "llm", "speech-output", "tools", "telemetry", "recording"],
  allowedDataClasses: ["audio", "transcript", "approved-case-fields", "redacted-diagnostics"],
};
const baseline = processingPolicy.requiredHops.map(id => ({
  id, review: "verified-fixture", evidenceFor: processingPolicy.candidate,
  processingBoundary: "fixture-approved-zone",
  storageBoundary: ["telemetry", "recording"].includes(id) ? "fixture-approved-zone" : "not-stored",
  dataClasses: id === "tools" ? ["approved-case-fields"] : id === "telemetry" ? ["redacted-diagnostics"] : ["audio", "transcript"],
}));
export const processingFixtures = [
  { id: "complete-inventory", hops: baseline },
  { id: "local-storage-global-model", hops: baseline.map(hop => hop.id === "llm" ? { ...hop, processingBoundary: "global" } : hop) },
  { id: "global-telemetry", hops: baseline.map(hop => hop.id === "telemetry" ? { ...hop, processingBoundary: "global" } : hop) },
  { id: "missing-output-evidence", hops: baseline.filter(hop => hop.id !== "speech-output") },
  { id: "unapproved-fallback", hops: [...baseline, { ...baseline[2], id: "fallback-model", processingBoundary: "global" }] },
];
export const dataBoundaryInput = {
  minutes: 10000, archiveMbPerMinute: 2, retentionBillingMonths: 3, copies: 2,
  storagePerGbMonth: 0.02, modelPerMinute: 0.10, channelPerMinute: 0.015,
  observabilityPerMinute: 0.01, privateConnectivity: 200, governanceOperations: 600, humanReview: 500,
};
