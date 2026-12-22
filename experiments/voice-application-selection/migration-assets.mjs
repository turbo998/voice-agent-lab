export function migrationEconomics(input) {
  if (!Number.isFinite(input.monthlyMinutes) || input.monthlyMinutes < 0) throw new RangeError("monthlyMinutes must be finite and nonnegative");
  const prices = ["oldMinuteRate", "newMinuteRate", "oldMonthlyOperations", "newMonthlyOperations",
    "inventoryAllocation", "toolRebuildAllocation", "voiceKnowledgeAllocation", "acceptanceAllocation", "parallelRunAllocation"];
  for (const name of prices) {
    if (input[name] !== null && (!Number.isFinite(input[name]) || input[name] < 0)) {
      throw new RangeError(`${name} requires a nonnegative assumption or explicit null`);
    }
  }
  const missing = prices.filter(name => input[name] === null);
  const sum = names => names.some(name => input[name] === null) ? null : names.reduce((total, name) => total + input[name], 0);
  const oldMonthlyPlan = input.oldMinuteRate === null || input.oldMonthlyOperations === null ? null
    : input.monthlyMinutes * input.oldMinuteRate + input.oldMonthlyOperations;
  const newMonthlyPlan = input.newMinuteRate === null || input.newMonthlyOperations === null ? null
    : input.monthlyMinutes * input.newMinuteRate + input.newMonthlyOperations;
  const transitionPlan = sum(["inventoryAllocation", "toolRebuildAllocation", "voiceKnowledgeAllocation",
    "acceptanceAllocation", "parallelRunAllocation"]);
  const monthlySavings = oldMonthlyPlan === null || newMonthlyPlan === null ? null : oldMonthlyPlan - newMonthlyPlan;
  for (const value of [oldMonthlyPlan, newMonthlyPlan, transitionPlan, monthlySavings]) {
    if (value !== null && !Number.isFinite(value)) throw new RangeError("plan exceeds supported numeric range");
  }
  const simplePaybackMonths = transitionPlan !== null && monthlySavings !== null && monthlySavings > 0
    ? transitionPlan / monthlySavings : null;
  if (simplePaybackMonths !== null && !Number.isFinite(simplePaybackMonths)) throw new RangeError("payback exceeds supported numeric range");
  return {
    provenance: "synthetic", allRatesHypothetical: true, monthlyMinutes: input.monthlyMinutes, missing,
    oldMonthlyPlan, newMonthlyPlan, transitionPlan, monthlySavings, simplePaybackMonths,
    interpretation: missing.length ? "incomplete-hypothetical-plan"
      : monthlySavings <= 0 ? "no-positive-recurring-savings" : "conditional-plan-only",
    actualContractTco: null, targetMigrationQualification: null,
    measuredBrandVoiceEquivalence: null, actualMigrationTrials: 0, providerCalls: 0, changesProduction: false,
  };
}

export const migrationEconomicsInput = {
  monthlyMinutes: 100000, oldMinuteRate: 0.1, newMinuteRate: 0.07,
  oldMonthlyOperations: 1000, newMonthlyOperations: 2000,
  inventoryAllocation: 1500, toolRebuildAllocation: 2500, voiceKnowledgeAllocation: 2000,
  acceptanceAllocation: 1500, parallelRunAllocation: 1500,
};
