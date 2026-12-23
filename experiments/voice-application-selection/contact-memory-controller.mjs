function runScenario(id) {
  const scenario = contactMemoryCases.find(item => item.id === id);
  if (!scenario) throw new Error("Unknown synthetic memory case");
  return { input: scenario.input, decision: reviewContactMemory(scenario.input), actualReadOrWrite: false };
}
function calculateCost(input) {
  return contactMemoryPlan({ ...contactMemoryBudgetInput, billableSaveRuns: input.saveRuns,
    backfillConversations: input.backfill, customFieldMerges: input.merges }).specified;
}
