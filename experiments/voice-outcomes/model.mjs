export function number(value, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new TypeError(`${name}: finite nonnegative number required`);
  }
  return value;
}

export function outcome(input) {
  if (input.authoritativeReceipt !== true) return "business-result-unverified";
  if (input.observationComplete !== true) return "await-observation-window";
  if (input.sameCaseRecontact === true) return "reopened-not-durable-resolution";
  if (input.sameCaseRecontact !== false) return "recontact-status-unknown";
  return input.customerNotified === true ? "durable-resolution-candidate" : "notify-confirmed-outcome";
}

export function translation(input) {
  if (input.listenerAuthorized !== true) return "no-private-delivery";
  if (input.humanFloor === true) return "human-interpreter-controls-output";
  if (input.humanFloor !== false) return "floor-status-unknown";
  if (typeof input.sourceRevision !== "string" || !input.sourceRevision ||
      typeof input.outputRevision !== "string" || !input.outputRevision) return "revision-evidence-missing";
  if (input.sourceRevision !== input.outputRevision) return "withdraw-obsolete-render";
  if (input.finalSource !== true) return "interim-caption-not-approved-minutes";
  return input.ownerReviewed === true ? "approved-minutes-candidate" : "final-translation-review";
}

export function retention(input) {
  if (input.deletionRequested === true) {
    if (input.appDeletionReceipt !== true || input.providerDeletionReceipt !== true ||
        input.downstreamDeletionReceipt !== true) return "deletion-pending-per-system";
    return "scoped-deletion-receipts-complete";
  }
  if (input.deletionRequested !== false) return "review-deletion-status";
  if (input.currentConsent !== true) return "stop-new-coaching-capture";
  if (input.purposeApproved !== true) return "no-performance-reuse";
  return input.storageScopesKnown === true ? "consented-bounded-coaching" : "review-all-storage-scopes";
}

export function playback(input) {
  if (input.quoteValid !== true) return "refresh-authoritative-quote";
  for (const key of ["currentItem", "spokenItem", "currentRevision", "spokenRevision"]) {
    if (typeof input[key] !== "string" || !input[key]) return "offer-evidence-missing";
  }
  if (input.currentItem !== input.spokenItem || input.currentRevision !== input.spokenRevision) {
    return "stop-flush-and-render-current-offer";
  }
  return input.playbackReceipt === true ? "offer-played-not-purchase-consent" : "await-client-playback";
}

export function warranty(input) {
  if (input.authenticated !== true || input.assetOwned !== true) return "authorized-service-review";
  if (input.serialFromRegistry !== true) return "photo-is-not-asset-identity";
  if (input.entitlementKnown !== true) return "lookup-current-entitlement";
  if (input.entitlementApproved !== true) return "explain-coverage-or-human-review";
  return input.customerConfirmed === true ? "eligible-service-draft" : "confirm-service-scope";
}

export function exitPlan(input) {
  if (input.exportReceipt !== true) return "export-incomplete";
  if (input.voiceRightsPortable !== true) return "renegotiate-or-replace-voice";
  if (input.contractsPortable !== true || input.businessStateVerified !== true) return "rebuild-business-integration";
  if (input.unresolvedUsage !== false) return "reconcile-final-usage";
  return input.destinationQualified === true ? "controlled-cutover-candidate" : "destination-acceptance-required";
}

export function economics(i) {
  for (const key of ["minutes", "uniqueCases", "resolvedCandidates", "reopenedCases", "variablePerMinute",
    "fixed", "recontactMinutes", "handoffMinutes"]) number(i[key], key);
  for (const key of ["uniqueCases", "resolvedCandidates", "reopenedCases"]) {
    if (!Number.isInteger(i[key])) throw new RangeError(`${key}: integer case count required`);
  }
  if (i.resolvedCandidates > i.uniqueCases || i.reopenedCases > i.resolvedCandidates) {
    throw new RangeError("Reopened cases must be a subset of resolved candidates and unique cases");
  }
  const missing = ["backend", "humanPerMinute", "renderer"].filter(key => i[key] === null);
  for (const key of ["backend", "humanPerMinute", "renderer"]) if (i[key] !== null) number(i[key], key);
  let subtotal = (i.minutes + i.recontactMinutes) * i.variablePerMinute + i.fixed;
  if (i.backend !== null) subtotal += i.backend;
  if (i.humanPerMinute !== null) subtotal += i.handoffMinutes * i.humanPerMinute;
  if (i.renderer !== null) subtotal += i.renderer;
  number(subtotal, "known subtotal");
  const durable = i.observationComplete === true ? i.resolvedCandidates - i.reopenedCases : null;
  const total = missing.length ? null : subtotal;
  return { knownSubtotal: subtotal, missing, total, durableResolved: durable,
    costPerDurableResolution: total !== null && durable !== null && durable > 0 ? total / durable : null,
    observedWindow: i.observationComplete === true ? "synthetic_complete_window" : "incomplete_or_unknown",
    realSpeechLatencyMs: null, contractTco: null };
}

export function breakEven(i) {
  const keys = ["selfFixed", "managedFixed", "selfVariable", "managedVariable"];
  for (const key of keys) if (i[key] !== null) number(i[key], key);
  if (keys.some(key => i[key] === null)) return { minutes: null, status: "missing-contract-component" };
  const premium = i.managedVariable - i.selfVariable;
  const extraFixed = i.selfFixed - i.managedFixed;
  if (premium <= 0) return { minutes: null, status: "no-volume-driven-self-build-payback" };
  if (extraFixed <= 0) return { minutes: 0, status: "self-build-not-more-expensive-in-this-cost-model" };
  const minutes = extraFixed / premium;
  number(minutes, "break-even");
  return { minutes, status: "synthetic-cost-only-threshold-not-quality-equivalence" };
}
