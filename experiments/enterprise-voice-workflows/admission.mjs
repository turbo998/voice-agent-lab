export function planAdmission(input) {
  if (!["validated", "unsupported", "pending"].includes(input.languagePath)) throw new TypeError("Invalid language path state");
  for (const field of ["nowMs", "checkedAt", "maxAgeMs", "minimumHumanSlots"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
  }
  if (!input.maxAgeMs) throw new RangeError("maxAgeMs must be positive");
  for (const field of ["newConnectionAllowance", "mediaSlots", "businessSlots", "humanSlots"]) {
    if (input[field] !== null && (!Number.isSafeInteger(input[field]) || input[field] < 0)) {
      throw new TypeError(`${field} must be null or a nonnegative safe integer`);
    }
  }
  for (const field of ["remainingBudgetUsd", "sessionCeilingUsd"]) {
    if (input[field] !== null && (!Number.isFinite(input[field]) || input[field] < 0)) {
      throw new TypeError(`${field} must be null or a nonnegative finite value`);
    }
  }
  if (![true, false, null].includes(input.modelCapacityVerified)) throw new TypeError("modelCapacityVerified must be boolean or null");
  const reasons = [];
  if (input.languagePath !== "validated") reasons.push(`language_${input.languagePath}`);
  if (input.checkedAt > input.nowMs || input.nowMs - input.checkedAt >= input.maxAgeMs) reasons.push("fresh_capacity_snapshot_required");
  for (const field of ["newConnectionAllowance", "mediaSlots", "businessSlots"]) {
    if (input[field] === null) reasons.push(`${field}_unknown`);
    else if (input[field] < 1) reasons.push(`${field}_exhausted`);
  }
  if (input.humanSlots === null) reasons.push("human_capacity_unknown");
  else if (input.humanSlots < input.minimumHumanSlots) reasons.push("required_human_reserve_missing");
  if (input.modelCapacityVerified !== true) reasons.push(input.modelCapacityVerified === null ? "model_capacity_unknown" : "model_capacity_exhausted");
  if (input.remainingBudgetUsd === null || input.sessionCeilingUsd === null) reasons.push("budget_unknown");
  else if (input.sessionCeilingUsd === 0 || input.remainingBudgetUsd < input.sessionCeilingUsd) reasons.push("budget_reservation_required");
  return { recommendation: reasons.length === 0 ? "reserve_then_create" : "do_not_create",
    reasons, fallback: reasons.length === 0 ? "not_needed"
      : input.humanSlots !== null && input.humanSlots > 0
        ? "offer_human_subject_to_actual_admission" : "offer_text_or_callback_if_approved",
    snapshotOnly: true };
}
export function admissionBudget(input) {
  for (const field of ["minutes", "voiceRate", "runtimeRate", "overflowHumanMinutes", "humanRate", "fixed", "reservedCapacityCost"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.minutes * (input.voiceRate + input.runtimeRate)
    + input.overflowHumanMinutes * input.humanRate + input.fixed + input.reservedCapacityCost;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
