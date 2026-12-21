function runScenario(id) {
  const input = { planningDate: "2026-12-22", requiredThroughDate: "2029-01-01", resourceCreatedDate: "2026-09-01",
    product: "call_automation", teamsPath: "tpe", existingWorkload: true, expansionRequested: false,
    capabilityMatrixVerified: true, licensingVerified: true, sdkUpgradeVerified: true };
  const cutover = { targetCapabilitiesVerified: true, numberRoutingVerified: true, identityConsentMapped: true,
    singleBusinessOwnerEnforced: true, rollbackReady: true, recordingExportVerified: true, providerClosureConfirmed: false,
    unresolvedWrites: 0, activeLegacySessions: 0, pendingScheduledJobs: 0, unarchivedRecordingChunks: 0 };
  if (id === "new-number") Object.assign(input, { product: "number_direct", resourceCreatedDate: "2026-11-01" });
  else if (id === "rooms") input.product = "rooms";
  else if (id === "capability") Object.assign(input, { teamsPath: "meeting_interop", capabilityMatrixVerified: false });
  else if (id === "drain") cutover.activeLegacySessions = 8;
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  const decision = assessVoiceLifecycle(input);
  if (decision.status !== "review_documented_teams_configuration") cutover.targetCapabilitiesVerified = false;
  return { input, decision, cutover: planVoiceCutover(cutover), actualMigration: false };
}
function calculateCost(input) {
  return migrationBudget({ minutes: input.minutes, newRuntimeRate: 0.12, overlapMinutes: input.overlapMinutes, legacyRate: 0.08,
    licenses: 20, licenseRate: 15, migrationHours: input.hours, engineeringRate: 100, exportFixed: 120 });
}
