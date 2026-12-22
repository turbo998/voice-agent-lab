import { listedRetellKnowledgeRates } from "./knowledge-ownership.mjs";

export function coachingDeliveryReview(input) {
  for (const name of ["activeScope", "suggestionScope", "activeEpoch", "suggestionEpoch"]) {
    if (typeof input[name] !== "string" || !input[name]) throw new TypeError(`explicit ${name} required`);
  }
  const choices = {
    messageClass: ["internal-advice", "approved-customer-response"],
    destination: ["agent-desktop", "agent-only-audio", "customer-audio", "unknown"],
    recipient: ["current-human-agent", "current-customer", "unknown"],
    privateAudioPath: ["qualified", "unsupported", "unknown"],
    customerAudioPath: ["qualified", "unsupported", "unknown"],
    sourceState: ["live", "paused", "unknown"],
  };
  for (const [name, values] of Object.entries(choices)) {
    if (!values.includes(input[name])) throw new TypeError(`explicit ${name} required`);
  }
  for (const name of ["actorAuthorizedForCall", "noticePolicyQualified", "customerResponseReviewed"]) {
    if (typeof input[name] !== "boolean") throw new TypeError(`explicit ${name} required`);
  }
  const blockers = [];
  if (!input.actorAuthorizedForCall) blockers.push("actor-not-authorized-for-call");
  if (!input.noticePolicyQualified) blockers.push("notice-policy-not-qualified");
  if (input.activeScope !== input.suggestionScope || input.activeEpoch !== input.suggestionEpoch) blockers.push("stale-or-other-conversation");
  if (input.sourceState !== "live") blockers.push("no-live-evidence-for-this-realtime-suggestion");
  if (input.messageClass === "internal-advice") {
    if (input.recipient !== "current-human-agent" || !["agent-desktop", "agent-only-audio"].includes(input.destination)) blockers.push("internal-advice-audience-mismatch");
    if (input.destination === "agent-only-audio" && input.privateAudioPath !== "qualified") blockers.push("private-audio-path-not-qualified");
  } else if (input.recipient !== "current-customer" || input.destination !== "customer-audio"
    || input.customerAudioPath !== "qualified" || !input.customerResponseReviewed) {
    blockers.push("customer-response-review-or-route-missing");
  }
  return { decision: blockers.length ? "hold" : "eligible-for-human-delivery-review", blockers,
    sendsAudioOrText: false, changesCallOwnership: false, providerCalls: 0 };
}

export function supervisionComponentPlan(input) {
  if (input.profile !== "retell-standard-us-number") throw new RangeError("published components are scoped to this declared Retell US standard-number fixture");
  const fields = ["connectedMinutes", "aiActiveMinutes", "billablePhoneNumbers", "monitorConnectionMinutes", "assistMinutes",
    "staffWorkMinutes", "assistMinuteAllocation", "staffMinuteAllocation", "operationsAllocation"];
  for (const name of fields) {
    if (!Number.isFinite(input[name]) || input[name] < 0) throw new RangeError(`finite nonnegative ${name} required`);
  }
  if (!Number.isSafeInteger(input.billablePhoneNumbers)) throw new RangeError("whole billable phone numbers required");
  if (input.aiActiveMinutes > input.connectedMinutes) throw new RangeError("AI active minutes exceed this single-call-path ledger");
  if (typeof input.takeoverUsageReconciled !== "boolean") throw new TypeError("explicit takeover usage reconciliation required");
  const components = {
    voiceInfrastructure: input.aiActiveMinutes * listedRetellKnowledgeRates.voiceInfrastructureMinute,
    originalCallerTelephony: input.connectedMinutes * 0.015,
    phoneNumberMonth: input.billablePhoneNumbers * 2,
    retellMonitoringIncrement: input.monitorConnectionMinutes * 0,
    privateAssistAllocation: input.assistMinutes * input.assistMinuteAllocation,
    staffAllocation: input.staffWorkMinutes * input.staffMinuteAllocation,
    operations: input.operationsAllocation,
  };
  const specified = Object.values(components).reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(specified)) throw new RangeError("plan exceeds supported numeric range");
  return { provenance: "synthetic", components, specified,
    postTakeoverCallerTelephonyComponent: (input.connectedMinutes - input.aiActiveMinutes) * 0.015,
    reconciledSpecifiedPlan: input.takeoverUsageReconciled ? specified : null,
    actualContractTco: null, privateAssistIntegrationQualified: null, actualCalls: 0, providerCalls: 0,
    pricingSources: ["https://www.retellai.com/pricing", "https://docs.retellai.com/features/live-monitoring"],
    warning: "Voice infra/US telephony/monitoring are scoped published components; assist/staff/operations are hypothetical. LLM, voice and other unquoted scope are not zero.",
  };
}

export const coachingDeliveryInput = {
  activeScope: "fixture-call-A", suggestionScope: "fixture-call-A", activeEpoch: "epoch-A", suggestionEpoch: "epoch-A",
  messageClass: "internal-advice", destination: "agent-desktop", recipient: "current-human-agent",
  privateAudioPath: "unknown", customerAudioPath: "qualified", sourceState: "live", actorAuthorizedForCall: true,
  noticePolicyQualified: true, customerResponseReviewed: false,
};
export const supervisionPlanInput = {
  profile: "retell-standard-us-number", connectedMinutes: 10000, aiActiveMinutes: 8000, billablePhoneNumbers: 1,
  monitorConnectionMinutes: 1200, assistMinutes: 3000, staffWorkMinutes: 3200,
  assistMinuteAllocation: 0.03, staffMinuteAllocation: 0.4, operationsAllocation: 200, takeoverUsageReconciled: true,
};
