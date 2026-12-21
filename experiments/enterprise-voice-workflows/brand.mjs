function brandText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
export function planBrandVoice(input) {
  brandText(input.tenant, "tenant");
  if (!["generate", "playback"].includes(input.phase)) throw new TypeError("Explicit generation/playback phase required");
  if (!Number.isSafeInteger(input.nowMs) || input.nowMs < 0) throw new TypeError("Valid current epoch milliseconds required");
  const asset = input.asset, request = input.request;
  for (const field of ["tenant", "id", "revision", "consentEpoch", "qualifiedModel", "rightsReference"]) brandText(asset[field], `asset.${field}`);
  for (const field of ["voiceId", "assetRevision", "consentEpoch", "model", "locale", "channel", "purpose", "contentRevision"]) brandText(request[field], `request.${field}`);
  for (const field of ["rightsReviewed", "providerEligibilityVerified", "voiceQualificationVerified", "supportsSsml"]) {
    if (typeof asset[field] !== "boolean") throw new TypeError(`Explicit ${field} required`);
  }
  if (typeof request.requiresSsml !== "boolean") throw new TypeError("Explicit markup requirement required");
  if (!["approved", "suspended", "revoked"].includes(asset.status)) throw new TypeError("Explicit current asset state required");
  if (!Number.isSafeInteger(asset.expiresAtMs) || asset.expiresAtMs < 0) throw new TypeError("Explicit rights expiry required");
  for (const field of ["locales", "channels", "purposes"]) {
    if (!Array.isArray(asset[field]) || !asset[field].length || asset[field].some(value => typeof value !== "string" || !value.trim())) throw new TypeError(`Explicit ${field} scope required`);
  }
  if (asset.tenant !== input.tenant || asset.id !== request.voiceId) return { status: "reject_cross_tenant_or_voice_asset", actionExecuted: false };
  if (asset.status !== "approved" || input.nowMs >= asset.expiresAtMs || request.consentEpoch !== asset.consentEpoch) {
    return { status: "stop_new_use_and_stale_replay", actionExecuted: false, deletionProven: false };
  }
  const missing = ["rightsReviewed", "providerEligibilityVerified", "voiceQualificationVerified"].filter(field => !asset[field]);
  if (missing.length) return { status: "obtain_independent_rights_provider_and_quality_evidence", missing, actionExecuted: false };
  if (request.assetRevision !== asset.revision || request.model !== asset.qualifiedModel) return { status: "requalify_exact_voice_model_pair", actionExecuted: false };
  if (!asset.locales.includes(request.locale) || !asset.channels.includes(request.channel) || !asset.purposes.includes(request.purpose)) {
    return { status: "request_outside_approved_voice_use_scope", actionExecuted: false };
  }
  if (request.requiresSsml && !asset.supportsSsml) return { status: "select_qualified_markup_capable_path", actionExecuted: false };
  const snapshot = { tenant: input.tenant, voiceId: asset.id, assetRevision: asset.revision, consentEpoch: asset.consentEpoch,
    model: request.model, locale: request.locale, channel: request.channel, purpose: request.purpose, contentRevision: request.contentRevision };
  if (input.phase === "playback") {
    if (!input.cached || input.cached.audioReviewed !== true || Object.entries(snapshot).some(([field, value]) => input.cached[field] !== value)) {
      return { status: "reject_stale_or_unreviewed_cached_audio", actionExecuted: false };
    }
    return { status: "ready_for_guarded_playback_not_played", snapshot, actionExecuted: false };
  }
  return { status: "ready_for_guarded_synthesis_not_generated", snapshot, actionExecuted: false };
}
export function summarizeVoiceRetirement(receipts) {
  const fields = ["applicationNewUseDisabled", "providerEndpointRetired", "providerDataRequestCompleted", "applicationCachePurged"];
  for (const field of fields) if (!["confirmed", "pending", "unknown"].includes(receipts[field])) throw new TypeError(`Explicit ${field} receipt state required`);
  const unconfirmed = fields.filter(field => receipts[field] !== "confirmed");
  return { trackedStepsComplete: unconfirmed.length === 0, unconfirmed,
    scope: "Tracked receipts only, not proof of global erasure or recall of already played/distributed audio" };
}
export function brandBudget(input) {
  for (const field of ["outputMinutes", "normalizedRate", "preparation", "training", "hosting", "qaMinutes", "humanRate"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.outputMinutes * input.normalizedRate + input.preparation + input.training + input.hosting + input.qaMinutes * input.humanRate;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
