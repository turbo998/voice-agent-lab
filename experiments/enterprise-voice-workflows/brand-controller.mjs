function runScenario(id) {
  const asset = { tenant: "demo-tenant", id: "demo-voice", revision: "voice-v2", consentEpoch: "rights-v2",
    qualifiedModel: "demo-qualified-model", rightsReference: "demo-reviewed-record", status: "approved", expiresAtMs: 2000,
    rightsReviewed: true, providerEligibilityVerified: true, voiceQualificationVerified: true, supportsSsml: true,
    locales: ["en-US", "zh-CN"], channels: ["service"], purposes: ["customer-support"] };
  const request = { voiceId: asset.id, assetRevision: asset.revision, consentEpoch: asset.consentEpoch,
    model: asset.qualifiedModel, locale: "en-US", channel: "service", purpose: "customer-support", contentRevision: "text-v3", requiresSsml: false };
  const input = { tenant: asset.tenant, nowMs: 1500, phase: "generate", asset, request };
  const cached = { ...planBrandVoice(input).snapshot, audioReviewed: true };
  if (id === "revoked") asset.status = "revoked";
  else if (id === "scope") request.purpose = "advertising";
  else if (id === "model") request.model = "unqualified-new-model";
  else if (id === "ssml") { request.requiresSsml = true; asset.supportsSsml = false; }
  else if (id === "cache") { input.phase = "playback"; input.cached = { ...cached, consentEpoch: "rights-v1" }; }
  else if (id === "retire") asset.status = "revoked";
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, decision: planBrandVoice(input), retirement: id === "retire" ? summarizeVoiceRetirement({
    applicationNewUseDisabled: "confirmed", providerEndpointRetired: "pending", providerDataRequestCompleted: "unknown", applicationCachePurged: "pending" }) : null,
    actualAudioOrCloneCreated: false };
}
function calculateCost(input) {
  return brandBudget({ outputMinutes: input.minutes, normalizedRate: 0.06, preparation: input.preparation,
    training: 300, hosting: 150, qaMinutes: input.qaMinutes, humanRate: 0.5 });
}
