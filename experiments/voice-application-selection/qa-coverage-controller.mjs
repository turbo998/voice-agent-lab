function runScenario(id) {
  const input = { ...qaCoverageInput };
  if (id === "missing-labels") Object.assign(input, { modelPassCalls: 140, modelFailCalls: 20 });
  else if (id === "less-complete") Object.assign(input, { completedCalls: 100, modelPassCalls: 90, modelFailCalls: 10 });
  else if (id === "no-review") Object.assign(input, { humanReviewedCalls: 0, humanDisagreements: 0 });
  else if (id !== "base") throw new Error("Unknown synthetic QA scenario");
  return { input, decision: qaCoverage(input), actualCallEvaluation: false };
}
function calculateCost(input) {
  return qaReviewPlan({ ...qaReviewInput, billableQaMinutes: input.qaMinutes,
    humanReviewMinutes: input.reviewMinutes, operationsAllocation: input.operations }).specifiedQaPlan;
}
