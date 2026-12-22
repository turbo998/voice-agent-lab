export function erlangC({ arrivalsPerHour, serviceMinutes, agents, targetSeconds }) {
  for (const [name, value] of Object.entries({ arrivalsPerHour, serviceMinutes, targetSeconds })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (serviceMinutes === 0 || !Number.isSafeInteger(agents) || agents < 1 || agents > 10000) {
    throw new RangeError("positive service time and 1..10000 whole agents required");
  }
  const offeredLoad = arrivalsPerHour * serviceMinutes / 60;
  if (!Number.isFinite(offeredLoad)) throw new RangeError("offered load exceeds the supported numeric range");
  const utilization = offeredLoad / agents;
  if (utilization >= 1) return { offeredLoad, utilization, stable: false, waitProbability: null,
    expectedWaitSeconds: null, withinTargetProbability: null };
  let blocking = 1;
  for (let n = 1; n <= agents; n++) blocking = offeredLoad * blocking / (n + offeredLoad * blocking);
  const waitProbability = blocking / (1 - utilization + utilization * blocking);
  const expectedWaitSeconds = waitProbability * serviceMinutes * 60 / (agents - offeredLoad);
  const withinTargetProbability = 1 - waitProbability
    * Math.exp(-(agents - offeredLoad) * targetSeconds / (serviceMinutes * 60));
  return { offeredLoad, utilization, stable: true, waitProbability, expectedWaitSeconds, withinTargetProbability };
}

export function peakOverflow(input) {
  const { arrivalsPerHour, peakHours, aiMinutesPerCase, handoffShare, consultationMinutes,
    aiStreamsDuringConsultation, humanMinutesAfterConsultation, aiSlots, humanAgents,
    humanCallbackShare, drainHours, futureInboundPerHour, targetSeconds } = input;
  for (const [name, value] of Object.entries({ arrivalsPerHour, peakHours, aiMinutesPerCase,
    handoffShare, consultationMinutes, aiStreamsDuringConsultation, humanMinutesAfterConsultation,
    aiSlots, humanAgents, humanCallbackShare, drainHours, futureInboundPerHour, targetSeconds })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (handoffShare > 1 || humanCallbackShare > 1 || peakHours === 0 || drainHours === 0
    || !Number.isSafeInteger(aiSlots) || aiSlots < 1) {
    throw new RangeError("invalid fractions, peak/drain duration or AI slots");
  }
  const humanServiceMinutes = consultationMinutes + humanMinutesAfterConsultation;
  const pressure = (arrivals, humanMultiplier = 1) => {
    const aiOfferedLoad = arrivals / 60 * (aiMinutesPerCase
      + handoffShare * consultationMinutes * aiStreamsDuringConsultation);
    if (!Number.isFinite(aiOfferedLoad)) throw new RangeError("AI load exceeds the supported numeric range");
    const humanArrivalsPerHour = arrivals * handoffShare * humanMultiplier;
    return { arrivalsPerHour: arrivals, aiOfferedLoad, aiMeanLoadBelowSlots: aiOfferedLoad < aiSlots, humanArrivalsPerHour,
      human: erlangC({ arrivalsPerHour: humanArrivalsPerHour, serviceMinutes: humanServiceMinutes,
        agents: humanAgents, targetSeconds }) };
  };
  const callbackPlans = arrivalsPerHour * peakHours * handoffShare * humanCallbackShare;
  const futureHumanArrivalsPerHour = futureInboundPerHour * handoffShare + callbackPlans / drainHours;
  return {
    provenance: "synthetic", providerCalls: 0, actualCallsPlaced: 0, actualModelLatencyMs: null,
    peak: pressure(arrivalsPerHour),
    callbackPeak: pressure(arrivalsPerHour, 1 - humanCallbackShare),
    callbackPlans,
    aiCallbackAssumption: "No AI capacity reduction is credited for human callbacks; actual consultation/verification timing needs traces.",
    future: { newCustomerCasesPerHour: futureInboundPerHour, callbackHumanArrivalsPerHour: callbackPlans / drainHours,
      humanArrivalsPerHour: futureHumanArrivalsPerHour, aiCallbackCapacityValidated: false,
      human: erlangC({ arrivalsPerHour: futureHumanArrivalsPerHour, serviceMinutes: humanServiceMinutes,
        agents: humanAgents, targetSeconds }) },
    assumptions: "Stationary Poisson arrivals, exponential human service, identical agents, infinite patience; not a production queue or finite-burst forecast.",
  };
}

export const peakOverflowInput = {
  arrivalsPerHour: 900, peakHours: 1, aiMinutesPerCase: 4, handoffShare: 0.35,
  consultationMinutes: 0.75, aiStreamsDuringConsultation: 2, humanMinutesAfterConsultation: 8,
  aiSlots: 50, humanAgents: 40, humanCallbackShare: 0.4, drainHours: 2, futureInboundPerHour: 200,
  targetSeconds: 20,
};
