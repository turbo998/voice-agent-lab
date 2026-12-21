import assert from "node:assert/strict";
import test from "node:test";
import { planBrandVoice, summarizeVoiceRetirement, brandBudget } from "./brand.mjs";
const asset = { tenant: "demo-tenant", id: "demo-voice", revision: "voice-v2", consentEpoch: "rights-v2",
  qualifiedModel: "demo-qualified-model", rightsReference: "demo-reviewed-record", status: "approved", expiresAtMs: 2000,
  rightsReviewed: true, providerEligibilityVerified: true, voiceQualificationVerified: true, supportsSsml: true,
  locales: ["en-US", "zh-CN"], channels: ["service"], purposes: ["customer-support"] };
const request = { voiceId: asset.id, assetRevision: asset.revision, consentEpoch: asset.consentEpoch,
  model: asset.qualifiedModel, locale: "en-US", channel: "service", purpose: "customer-support", contentRevision: "text-v3", requiresSsml: false };
const input = { tenant: asset.tenant, nowMs: 1500, phase: "generate", asset, request };
test("reviewed rights, provider eligibility and voice quality are independent gates", () => {
  assert.equal(planBrandVoice(input).status, "ready_for_guarded_synthesis_not_generated");
  for (const field of ["rightsReviewed", "providerEligibilityVerified", "voiceQualificationVerified"]) {
    assert.equal(planBrandVoice({ ...input, asset: { ...asset, [field]: false } }).status, "obtain_independent_rights_provider_and_quality_evidence");
  }
});
test("withdrawn, expired and superseded rights stop both new use and old replay without claiming deletion", () => {
  for (const change of [{ asset: { ...asset, status: "revoked" } }, { nowMs: 2000 },
    { request: { ...request, consentEpoch: "rights-v1" } }]) {
    const result = planBrandVoice({ ...input, ...change });
    assert.equal(result.status, "stop_new_use_and_stale_replay");
    assert.equal(result.deletionProven, false);
  }
});
test("voice/model revisions and actual markup support must be requalified rather than silently substituted", () => {
  assert.equal(planBrandVoice({ ...input, request: { ...request, model: "unqualified-new-model" } }).status, "requalify_exact_voice_model_pair");
  assert.equal(planBrandVoice({ ...input, request: { ...request, requiresSsml: true }, asset: { ...asset, supportsSsml: false } }).status, "select_qualified_markup_capable_path");
  for (const change of [{ locale: "fr-FR" }, { channel: "advertising" }, { purpose: "new-purpose" }]) {
    assert.equal(planBrandVoice({ ...input, request: { ...request, ...change } }).status, "request_outside_approved_voice_use_scope");
  }
});
test("cached audio requires current scope, content, asset/model and actual review metadata", () => {
  const cached = { ...planBrandVoice(input).snapshot, audioReviewed: true };
  assert.equal(planBrandVoice({ ...input, phase: "playback", cached }).status, "ready_for_guarded_playback_not_played");
  for (const change of [{ consentEpoch: "rights-v1" }, { contentRevision: "text-v2" }, { audioReviewed: false }, { tenant: "other" }]) {
    assert.equal(planBrandVoice({ ...input, phase: "playback", cached: { ...cached, ...change } }).status, "reject_stale_or_unreviewed_cached_audio");
  }
  assert.equal(planBrandVoice({ ...input, tenant: "other" }).status, "reject_cross_tenant_or_voice_asset");
});
test("retirement keeps unknown provider-data receipts separate from disabled application access", () => {
  const receipts = { applicationNewUseDisabled: "confirmed", providerEndpointRetired: "confirmed",
    providerDataRequestCompleted: "unknown", applicationCachePurged: "pending" };
  const result = summarizeVoiceRetirement(receipts);
  assert.equal(result.trackedStepsComplete, false);
  assert.deepEqual(result.unconfirmed, ["providerDataRequestCompleted", "applicationCachePurged"]);
  assert.equal(summarizeVoiceRetirement({ ...receipts, providerDataRequestCompleted: "confirmed", applicationCachePurged: "confirmed" }).trackedStepsComplete, true);
});
test("incomplete scope and costs fail explicitly; normalized audio rates remain synthetic inputs", () => {
  assert.throws(() => planBrandVoice({ ...input, asset: { ...asset, purposes: [] } }), TypeError);
  assert.throws(() => summarizeVoiceRetirement({}), TypeError);
  assert.equal(brandBudget({ outputMinutes: 10000, normalizedRate: 0.06, preparation: 900, training: 300, hosting: 150, qaMinutes: 200, humanRate: 0.5 }), 2050);
});
