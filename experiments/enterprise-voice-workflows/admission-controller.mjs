function runScenario(id) {
  const snapshot = { languagePath: "validated", nowMs: 1500, checkedAt: 1000, maxAgeMs: 1000,
    newConnectionAllowance: 2, mediaSlots: 5, businessSlots: 2, humanSlots: 2, minimumHumanSlots: 1,
    remainingBudgetUsd: 10, sessionCeilingUsd: 0.6, modelCapacityVerified: true };
  if (id === "rate") snapshot.newConnectionAllowance = 0;
  else if (id === "model") snapshot.modelCapacityVerified = false;
  else if (id === "unknown") snapshot.mediaSlots = null;
  else if (id === "language") snapshot.languagePath = "unsupported";
  else if (id === "human") snapshot.humanSlots = 0;
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { snapshot, decision: planAdmission(snapshot), providerOrReservationCalls: 0 };
}
function calculateCost(input) {
  return admissionBudget({ minutes: input.minutes, voiceRate: 0.1, runtimeRate: 0.02,
    overflowHumanMinutes: input.humanMinutes, humanRate: 0.5, fixed: 300,
    reservedCapacityCost: input.reservedCost });
}
