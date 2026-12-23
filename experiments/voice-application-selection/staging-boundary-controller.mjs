function runScenario(id) {
  const item = stagingCases.find(value => value.id === id);
  if (!item) throw new RangeError("Unknown environment planning case");
  return { input: item.input, decision: reviewStagingBoundary(item.input), actualCloudOperation: false };
}
function calculateCost(values) {
  return stagingBudget({ ...stagingBudgetInput, audioMinutes: values.audioMinutes,
    awakeHours: values.awakeHours, maintenance: values.maintenance }).specified;
}
