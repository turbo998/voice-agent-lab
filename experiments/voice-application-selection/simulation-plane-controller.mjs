function runScenario(id) {
  const scenario = simulationPlaneCases.find(item => item.id === id);
  if (!scenario) throw new Error("Unknown synthetic test-plane case");
  return { input: scenario.input, decision: reviewSimulationPlane(scenario.input), actualSimulationRun: false };
}
function calculateCost(input) {
  return simulationPlanBudget({ ...simulationBudgetInput, scenarioCount: input.scenarios,
    samplesPerScenario: input.samples, billableAudioMinutes: input.audioMinutes }).specified;
}
