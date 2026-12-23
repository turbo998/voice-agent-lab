function runScenario(id) {
  const scenario = mobileLifecycleCases.find(item => item.id === id);
  if (!scenario) throw new Error("Unknown synthetic mobile scenario");
  const input = { ...scenario.input };
  return { input, decision: reviewMobileVoiceLifecycle(input), actualDeviceOrProviderExecution: false };
}
function calculateCost(input) {
  return mobileVoicePlan({
    cloudBilledMinutes: input.cloudMinutes, cloudMinuteRate: 0.08, appMaintenance: input.maintenance,
    deviceQa: input.qa, supportAllocation: 200, usageReconciled: true,
  }).specifiedPlan;
}
