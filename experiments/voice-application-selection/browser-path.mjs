export function browserControlReview(input) {
  const statuses = {
    media: ["connecting", "live", "ended", "unknown"],
    trustedControl: ["ready", "lost", "unknown"],
    transcript: ["ready", "lost", "off", "unknown"],
    businessIdentity: ["verified", "unverified", "unknown"],
    sdkContract: ["qualified", "unknown"],
  };
  for (const [field, values] of Object.entries(statuses)) {
    if (!values.includes(input[field])) throw new TypeError(`explicit ${field} status required`);
  }
  if (typeof input.transcriptRequired !== "boolean") throw new TypeError("explicit transcript policy required");
  const blockers = [];
  if (input.media !== "live") blockers.push("media-not-live");
  if (input.trustedControl !== "ready") blockers.push("trusted-control-not-ready");
  if (input.businessIdentity !== "verified") blockers.push("business-identity-not-verified");
  if (input.sdkContract !== "qualified") blockers.push("sdk-contract-not-qualified");
  if (input.transcriptRequired && input.transcript !== "ready") blockers.push("required-transcript-not-ready");
  return {
    mediaConnected: input.media === "live", blockers,
    decision: blockers.length ? "hold-controlled-business-review" : "eligible-for-human-control-review",
    observation: input.transcript === "ready" ? "transcript-ready" : `transcript-${input.transcript}`,
    warnings: input.transcript === "lost" || input.transcript === "unknown"
      ? ["transcript-availability-is-not-implied-by-live-audio"] : [],
    performsBusinessAction: false, providerCalls: 0,
  };
}

export function browserHostingPlan(input, mediaRoute) {
  if (!["provider-direct", "app-media-relay"].includes(mediaRoute)) throw new TypeError("explicit media route required");
  for (const [name, value] of Object.entries(input)) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be a nonnegative finite assumption`);
  }
  const required = ["cloudMinutes", "plannedPeakSessions", "brokerAllocation", "businessToolsAllocation",
    "controlOutboundGb", "outboundRatePerGb", "relayOutboundGb", "relayRuntimePerMinute",
    "commonOperations", "additionalRelayOperations"];
  for (const name of required) {
    if (!Number.isFinite(input[name])) throw new TypeError(`missing ${name}`);
  }
  if (!Number.isSafeInteger(input.plannedPeakSessions)) throw new RangeError("planned peak must be whole sessions");
  const relay = mediaRoute === "app-media-relay";
  const control = input.brokerAllocation + input.businessToolsAllocation
    + input.controlOutboundGb * input.outboundRatePerGb + input.commonOperations;
  const ownMediaOutboundGb = relay ? input.relayOutboundGb : 0;
  const relayPlan = relay ? ownMediaOutboundGb * input.outboundRatePerGb
    + input.cloudMinutes * input.relayRuntimePerMinute + input.additionalRelayOperations : 0;
  if (!Number.isFinite(control + relayPlan)) throw new RangeError("plan exceeds supported numeric range");
  return {
    provenance: "synthetic", allRatesHypothetical: true, mediaRoute,
    controlPlanUsd: Number(control.toFixed(2)), relayPlanUsd: Number(relayPlan.toFixed(2)),
    specifiedInfrastructurePlanUsd: Number((control + relayPlan).toFixed(2)),
    ownMediaOutboundGb, plannedPeakSessions: input.plannedPeakSessions,
    measuredRelayCapacity: null, measuredEndToEndLatencyMs: null,
    modelQuoteUsd: null, managedPlatformQuoteUsd: null, completeTcoUsd: null, providerCalls: 0,
    note: "Direct means no own application media relay, not zero control traffic, no provider processing or a physically relay-free network.",
  };
}

export const browserControlInput = {
  media: "live", trustedControl: "ready", transcript: "ready", transcriptRequired: true,
  businessIdentity: "verified", sdkContract: "qualified",
};
export const browserHostingInput = {
  cloudMinutes: 10000, plannedPeakSessions: 40,
  brokerAllocation: 80, businessToolsAllocation: 150,
  controlOutboundGb: 2, outboundRatePerGb: 0.08, relayOutboundGb: 20,
  relayRuntimePerMinute: 0.015, commonOperations: 300, additionalRelayOperations: 200,
};
