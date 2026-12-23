function runScenario(id) {
  const scenario = fallbackCases.find(item => item.id === id);
  if (!scenario) throw new Error("Unknown synthetic fallback case");
  const input = { ...scenario.input, candidate: { ...scenario.input.candidate } };
  return { input, decision: reviewVoiceFallback(input), actualProviderSwitch: false };
}
function calculateCost(input) {
  return fallbackReservePlan({ ...fallbackBudgetInput, primaryBilledMinutes: input.primaryMinutes,
    fallbackBilledMinutes: input.backupMinutes, reserveAllocation: input.reserve }).specified;
}
