export function qaCoverage(input) {
  const fields = ["populationCalls", "eligibleCalls", "selectedCalls", "completedCalls",
    "modelPassCalls", "modelFailCalls", "humanReviewedCalls", "humanDisagreements"];
  for (const name of fields) {
    if (!Number.isSafeInteger(input[name]) || input[name] < 0) throw new RangeError(`nonnegative whole ${name} required`);
  }
  if (input.eligibleCalls > input.populationCalls || input.selectedCalls > input.eligibleCalls
    || input.completedCalls > input.selectedCalls
    || input.modelPassCalls + input.modelFailCalls > input.completedCalls
    || input.humanReviewedCalls > input.completedCalls || input.humanDisagreements > input.humanReviewedCalls) {
    throw new RangeError("QA cohorts, labels and review counts must be nested consistently");
  }
  const scored = input.modelPassCalls + input.modelFailCalls;
  const ratio = (numerator, denominator) => denominator ? numerator / denominator : null;
  return {
    provenance: "synthetic",
    excludedByCohort: input.populationCalls - input.eligibleCalls,
    selectedWithoutCompletedOutput: input.selectedCalls - input.completedCalls,
    completedWithoutPassFailLabel: input.completedCalls - scored,
    populationWithoutCompletedEvaluation: input.populationCalls - input.completedCalls,
    selectedCompletionShare: ratio(input.completedCalls, input.selectedCalls),
    populationCompletedCoverage: ratio(input.completedCalls, input.populationCalls),
    passShareAmongScored: ratio(input.modelPassCalls, scored),
    humanReviewedShareOfCompleted: ratio(input.humanReviewedCalls, input.completedCalls),
    disagreementShareAmongReviewed: ratio(input.humanDisagreements, input.humanReviewedCalls),
    populationTruePassRate: null,
    realEvaluatorAccuracy: null,
    complianceCertified: false,
    automaticBusinessAction: false,
    actualCallsEvaluated: 0,
    providerCalls: 0,
    warning: "Synthetic observed-label fractions are not global quality, random-sampling guarantees or evaluator accuracy.",
  };
}

export function qaReviewPlan(input) {
  for (const name of ["billableQaMinutes", "humanReviewMinutes", "humanMinuteAllocation",
    "operationsAllocation", "calibrationAllocation"]) {
    if (!Number.isFinite(input[name]) || input[name] < 0) throw new RangeError(`finite nonnegative ${name} required`);
  }
  if (input.explicitRemainingCreditMinutes !== null
    && (!Number.isFinite(input.explicitRemainingCreditMinutes) || input.explicitRemainingCreditMinutes < 0)) {
    throw new RangeError("explicit remaining workspace credit minutes or null required");
  }
  if (typeof input.usageFinal !== "boolean") throw new TypeError("explicit usage finality required");
  const knownHumanAndOperations = input.humanReviewMinutes * input.humanMinuteAllocation
    + input.operationsAllocation + input.calibrationAllocation;
  const qaMinuteFee = input.explicitRemainingCreditMinutes === null ? null
    : Math.max(0, input.billableQaMinutes - input.explicitRemainingCreditMinutes) * 0.1;
  const specifiedQaPlan = qaMinuteFee === null ? null : qaMinuteFee + knownHumanAndOperations;
  for (const value of [knownHumanAndOperations, qaMinuteFee, specifiedQaPlan]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("QA plan exceeds supported numeric range");
  }
  return {
    provenance: "synthetic", qaMinuteFee, knownHumanAndOperations, specifiedQaPlan,
    finalSpecifiedQaPlan: input.usageFinal ? specifiedQaPlan : null,
    actualContractTco: null, actualWorkspaceCreditBalance: null, realQaAccuracy: null, providerCalls: 0,
    listedQaMinuteRate: { usd: 0.1, verified: "2026-12-24",
      source: "https://docs.retellai.com/ai-qa/overview",
      scope: "Published analyzed-minute component only; remaining credit is an explicit fixture, not automatically renewed allowance" },
    note: "Human/operations/calibration allocations are hypothetical. Voice runtime, extraction and other unquoted scope are not zero.",
  };
}

export const qaCoverageInput = {
  populationCalls: 2000, eligibleCalls: 1200, selectedCalls: 200, completedCalls: 180,
  modelPassCalls: 150, modelFailCalls: 30, humanReviewedCalls: 50, humanDisagreements: 20,
};
export const qaReviewInput = {
  billableQaMinutes: 900, explicitRemainingCreditMinutes: 0,
  humanReviewMinutes: 250, humanMinuteAllocation: 0.5,
  operationsAllocation: 300, calibrationAllocation: 120, usageFinal: true,
};
