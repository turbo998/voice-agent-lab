function meetingLanguage(value) {
  if (typeof value !== "string" || !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(value)) throw new TypeError("Explicit language tag required");
  return value.toLowerCase();
}
export function planMeetingStreams(input) {
  const source = meetingLanguage(input.sourceLanguage);
  if (typeof input.meetingId !== "string" || !input.meetingId.trim()) throw new TypeError("meetingId required");
  if (!Number.isSafeInteger(input.activeSourceCount) || input.activeSourceCount < 0) throw new TypeError("Invalid source count");
  for (const field of ["meetingAuthorized", "humanInterpreterActive", "allTargetsRequired"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicit`);
  }
  if (!Array.isArray(input.requests) || (input.verifiedTargets !== null && !Array.isArray(input.verifiedTargets))) {
    throw new TypeError("Explicit listener requests and verified targets required");
  }
  const targets = new Map();
  for (const request of input.requests) {
    const language = meetingLanguage(request.language);
    if (!Number.isSafeInteger(request.listeners) || request.listeners < 0) throw new TypeError("Invalid listener count");
    const count = (targets.get(language) ?? 0) + request.listeners;
    if (!Number.isSafeInteger(count)) throw new RangeError("Listener count overflow");
    if (count) targets.set(language, count);
  }
  const verified = input.verifiedTargets === null ? null : new Set(input.verifiedTargets.map(meetingLanguage));
  const originalListeners = targets.get(source) ?? 0;
  const missing = [...targets.keys()].filter(target => target !== source && !verified?.has(target));
  const base = { meetingId: input.meetingId, originalListeners, unavailableTargets: missing };
  if (!input.meetingAuthorized) return { ...base, status: "meeting_authorization_required", streams: [] };
  if (input.humanInterpreterActive) return { ...base, status: "human_has_translation_floor", streams: [] };
  if (input.activeSourceCount !== 1) return { ...base, status: input.activeSourceCount === 0
    ? "wait_for_active_source" : "separate_source_tracks_or_human", streams: [] };
  if (input.allTargetsRequired && missing.length) return { ...base, status: "verify_all_required_targets", streams: [] };
  const streams = [...targets].filter(([target]) => target !== source && verified?.has(target))
    .map(([target, listeners]) => ({ meetingId: input.meetingId, sourceLanguage: source, targetLanguage: target, listeners }));
  return { ...base, status: missing.length ? "explicit_partial_language_service" : "planned",
    streams, independentTargetSessions: streams.length,
    warning: "One stream per target is an application topology, not a provider billing guarantee." };
}
export function meetingBudget(input) {
  for (const field of ["sourceMinutes", "targets", "inputTokensPerSecond", "outputMinutesPerTarget",
    "outputTokensPerSecond", "inputPricePerMillion", "outputPricePerMillion", "listenerMinutes",
    "mediaRate", "humanHours", "humanHourlyRate", "fixed"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  if (!Number.isSafeInteger(input.targets)) throw new TypeError("targets must be an integer");
  const translation = input.targets * (input.sourceMinutes * 60 * input.inputTokensPerSecond * input.inputPricePerMillion
    + input.outputMinutesPerTarget * 60 * input.outputTokensPerSecond * input.outputPricePerMillion) / 1e6;
  const media = input.listenerMinutes * input.mediaRate;
  const human = input.humanHours * input.humanHourlyRate;
  const total = translation + media + human + input.fixed;
  if (![translation, media, human, total].every(Number.isFinite)) throw new RangeError("Budget overflow");
  return { translation, media, human, total };
}
