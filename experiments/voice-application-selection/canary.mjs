export function zeroFailureUpperBound(validTrials, confidence) {
  if (!Number.isSafeInteger(validTrials) || validTrials < 1) throw new TypeError("validTrials must be a positive safe integer");
  if (!Number.isFinite(confidence) || confidence <= 0 || confidence >= 1) throw new TypeError("confidence must lie between zero and one");
  const bound = -Math.expm1(Math.log1p(-confidence) / validTrials);
  if (bound <= 0 || !Number.isFinite(bound)) throw new RangeError("Bound is outside representable probability range");
  return bound;
}
export function evaluateCanary(input) {
  for (const key of ["validTrials", "failures", "runnerErrors"]) {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0) throw new TypeError(`${key} must be a nonnegative safe integer`);
  }
  if (input.failures > input.validTrials) throw new RangeError("Failures cannot exceed valid trials");
  for (const key of ["criticalCasesPassed", "fallbackReserved"]) {
    if (typeof input[key] !== "boolean") throw new TypeError(`${key} must be boolean`);
  }
  if (!Number.isFinite(input.targetFailureRate) || input.targetFailureRate <= 0 || input.targetFailureRate >= 1) {
    throw new TypeError("targetFailureRate must lie between zero and one");
  }
  if (!Number.isFinite(input.confidence) || input.confidence <= 0 || input.confidence >= 1) {
    throw new TypeError("confidence must lie between zero and one");
  }
  const bound = input.validTrials > 0 && input.failures === 0
    ? zeroFailureUpperBound(input.validTrials, input.confidence) : null;
  const blockers = [];
  if (!input.criticalCasesPassed) blockers.push("critical_case_evidence_missing");
  if (!input.fallbackReserved) blockers.push("fallback_capacity_missing");
  if (input.runnerErrors) blockers.push("runner_errors_require_diagnosis");
  if (input.failures) blockers.push("observed_failures_require_review");
  if (bound === null || bound > input.targetFailureRate) blockers.push("more_statistical_evidence_required");
  return { zeroFailureBound: bound, blockers,
    action: blockers.length ? "collect_or_remediate" : "manual_release_review",
    note: "Only an illustrative iid zero-failure calculation; not production approval or model confidence." };
}
