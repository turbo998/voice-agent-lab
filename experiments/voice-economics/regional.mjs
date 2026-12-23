function count(name, value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name} must be a nonnegative integer`);
}

export function regionalCallPlan(request, regions) {
  if (!["new_call", "active_recovery"].includes(request?.kind) ||
      !Array.isArray(request.allowedRegions) || !request.expectedProfile ||
      !["none", "verified", "unknown"].includes(request.businessOutcome) ||
      typeof request.recoveryIdentityReady !== "boolean") throw new Error("explicit routing and recovery policy required");
  if (!Array.isArray(regions) || new Set(regions.map(r => r.id)).size !== regions.length) throw new Error("unique regions required");
  const evaluated = regions.map(region => {
    if (typeof region.id !== "string" || !region.id || typeof region.healthy !== "boolean" ||
        typeof region.profile !== "string") throw new Error("typed region profile required");
    for (const key of ["priority", "freeMediaSessions", "freeAgentSessions", "freeModelSessions", "newStartsAvailable"]) {
      count(key, region[key]);
    }
    const slots = Math.min(region.freeMediaSessions, region.freeAgentSessions, region.freeModelSessions,
      region.newStartsAvailable);
    const reasons = [];
    if (!request.allowedRegions.includes(region.id)) reasons.push("processing_region_not_allowed");
    if (!region.healthy) reasons.push("regional_path_unhealthy");
    if (region.profile !== request.expectedProfile) reasons.push("profile_not_equivalent");
    if (slots === 0) reasons.push("no_complete_path_capacity");
    return { id: region.id, priority: region.priority, planningSlots: slots, eligible: reasons.length === 0, reasons };
  });
  const eligible = evaluated.filter(r => r.eligible).sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id));
  const candidate = eligible[0] ?? null;
  const base = { reservation: "not_reserved", seamlessMigration: false,
    businessWrites: request.businessOutcome === "unknown" ? "hold_and_reconcile_original_operation" : "separate_authorization_required",
    evaluated };
  if (!candidate) return { ...base, action: "no_permitted_candidate", candidate: null, planningSlots: 0 };
  if (request.kind === "active_recovery" && !request.recoveryIdentityReady) {
    return { ...base, action: "trusted_recovery_required", candidate: null, planningSlots: 0 };
  }
  return { ...base, action: request.kind === "new_call" ? "plan_new_session" : "plan_session_reestablishment",
    candidate: candidate.id, planningSlots: candidate.planningSlots };
}

export function regionalBudget({ minutes, rate, primaryFixed, standbyFixed, replicatedState, exercises }) {
  for (const [key, value] of Object.entries({ minutes, rate, primaryFixed, standbyFixed, replicatedState, exercises })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${key} must be finite and nonnegative`);
  }
  const productionVoice = minutes * rate;
  const total = productionVoice + primaryFixed + standbyFixed + replicatedState + exercises;
  if (!Number.isFinite(total)) throw new RangeError("regional budget overflow");
  return { productionVoice, primaryFixed, standbyFixed, replicatedState, exercises, total,
    per10000Minutes: minutes === 0 ? null : total / minutes * 10000 };
}
