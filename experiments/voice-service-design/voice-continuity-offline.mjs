const pageModel=(()=>{
function brandText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function planBrandVoice(input) {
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
function summarizeVoiceRetirement(receipts) {
  const fields = ["applicationNewUseDisabled", "providerEndpointRetired", "providerDataRequestCompleted", "applicationCachePurged"];
  for (const field of fields) if (!["confirmed", "pending", "unknown"].includes(receipts[field])) throw new TypeError(`Explicit ${field} receipt state required`);
  const unconfirmed = fields.filter(field => receipts[field] !== "confirmed");
  return { trackedStepsComplete: unconfirmed.length === 0, unconfirmed,
    scope: "Tracked receipts only, not proof of global erasure or recall of already played/distributed audio" };
}
function brandBudget(input) {
  for (const field of ["outputMinutes", "normalizedRate", "preparation", "training", "hosting", "qaMinutes", "humanRate"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.outputMinutes * input.normalizedRate + input.preparation + input.training + input.hosting + input.qaMinutes * input.humanRate;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}


function number(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}

function voiceContinuityBudget(input) {
  const { connectedMinutes, spokenFraction, locales, channels, samplesPerCell,
    generationsPerSample, audioSecondsPerSample, reviewSecondsPerSample, humanRate,
    qaConnectedMinutesPerPath, native, cascade } = input;
  for (const [name, value] of Object.entries({ connectedMinutes, spokenFraction,
    audioSecondsPerSample, reviewSecondsPerSample, humanRate, qaConnectedMinutesPerPath })) number(name, value);
  for (const [name, value] of Object.entries({ locales, channels, samplesPerCell, generationsPerSample })) {
    if (!Number.isSafeInteger(value) || value < 1) throw new RangeError(`${name} must be a positive safe integer`);
  }
  if (connectedMinutes === 0 || spokenFraction > 1 || audioSecondsPerSample === 0 ||
    reviewSecondsPerSample < audioSecondsPerSample) throw new RangeError("Invalid duration, fraction or review budget");
  const cellsPerPath = locales * channels;
  const generationsPerPath = cellsPerPath * samplesPerCell * generationsPerSample;
  const qaAudioMinutesPerPath = generationsPerPath * audioSecondsPerSample / 60;
  const reviewMinutesPerPath = generationsPerPath * reviewSecondsPerSample / 60;
  const customerOutputMinutes = connectedMinutes * spokenFraction;
  if (qaConnectedMinutesPerPath < qaAudioMinutesPerPath) {
    throw new RangeError("QA connected budget cannot be shorter than its planned output audio");
  }
  const make = (profile, billableVoiceMinutes) => {
    number("otherConnectedRate", profile.otherConnectedRate);
    const otherConnected = connectedMinutes * profile.otherConnectedRate;
    const first = brandBudget({ outputMinutes: billableVoiceMinutes, normalizedRate: profile.voiceRate,
      preparation: profile.preparation, training: 0, hosting: profile.hosting,
      qaMinutes: reviewMinutesPerPath, humanRate }) + otherConnected;
    const recurring = first - profile.preparation;
    const per10000ConnectedMinutes = first / connectedMinutes * 10000;
    for (const value of [first, recurring, per10000ConnectedMinutes]) number("computed cost", value);
    return { billableVoiceMinutes, voiceCost: billableVoiceMinutes * profile.voiceRate,
      reviewCost: reviewMinutesPerPath * humanRate, otherConnected, preparation: profile.preparation,
      hosting: profile.hosting, firstPeriod: first, recurringPeriod: recurring, per10000ConnectedMinutes };
  };
  const nativeBudget = make(native, connectedMinutes + qaConnectedMinutesPerPath);
  const cascadeBudget = make(cascade, customerOutputMinutes + qaAudioMinutesPerPath);
  for (const value of [cellsPerPath, generationsPerPath, qaAudioMinutesPerPath,
    reviewMinutesPerPath, customerOutputMinutes]) number("computed workload", value);
  return { cellsPerPath, generationsPerPath, qaAudioMinutesPerPath,
    reviewMinutesPerPath, customerOutputMinutes, native: nativeBudget, cascade: cascadeBudget,
    scope: "Synthetic per-path QA and budget; no cloned voice, generation or listening measurements" };
}

const defaults={"connectedMinutes":10000,"spokenFraction":0.35,"locales":3,"channels":2,"samplesPerCell":12,"generationsPerSample":3,"audioSecondsPerSample":12,"reviewSecondsPerSample":20,"humanRate":1.5,"qaConnectedMinutesPerPath":60,"native":{"voiceRate":0.05,"otherConnectedRate":0.02,"preparation":800,"hosting":0},"cascade":{"voiceRate":0.08,"otherConnectedRate":0.03,"preparation":1200,"hosting":100}};
const example={tenant:"synthetic-tenant",phase:"generate",nowMs:1000,asset:{tenant:"synthetic-tenant",
 id:"synthetic-voice",revision:"v1",consentEpoch:"c1",qualifiedModel:"model-a",rightsReference:"synthetic-only",
 rightsReviewed:true,providerEligibilityVerified:true,voiceQualificationVerified:true,supportsSsml:false,
 status:"approved",expiresAtMs:2000,locales:["en-US"],channels:["web"],purposes:["support"]},
 request:{voiceId:"synthetic-voice",assetRevision:"v1",consentEpoch:"c1",model:"model-a",locale:"en-US",
 channel:"web",purpose:"support",contentRevision:"p1",requiresSsml:false}};
return {
 runCase(id){const item=structuredClone(example);
 if(id==="different-model")item.request.model="model-b";
 else if(id==="revoked")item.asset.status="revoked";
 else if(id==="markup")item.request.requiresSsml=true;
 else if(id!=="qualified")throw new RangeError("Unknown asset case");
 return {...planBrandVoice(item),evidence:"Synthetic metadata, not actual rights or platform access"};},
 budget(values){const r=voiceContinuityBudget({...defaults,...values});
 return {...r,total:r.native.firstPeriod,displayScope:"Main total is first-period native profile; cascade and recurring profiles are shown separately"};}
};
})();
