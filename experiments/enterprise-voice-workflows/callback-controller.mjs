function runScenario(id) {
  const input = { nowMs: Date.parse("2026-12-22T15:00:00Z"), notBeforeMs: Date.parse("2026-12-21T00:00:00Z"),
    notAfterMs: Date.parse("2026-12-23T00:00:00Z"), currentVersion: 1, requestedVersion: 1, attemptState: "none",
    customerRequested: true, contactPermissionCurrent: true, policyCheckCurrent: true, caseOpen: true,
    capacityAvailable: true, timezone: "America/New_York", days: [1,2,3,4,5],
    startMinute: 540, endMinute: 1020, excludedLocalDates: [] };
  if (id === "revoked") input.contactPermissionCurrent = false;
  else if (id === "quiet") input.nowMs = Date.parse("2026-12-22T02:00:00Z");
  else if (id === "unknown") input.attemptState = "unknown";
  else if (id === "closed") input.caseOpen = false;
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, decision: planServiceCallback(input), actualDialing: false };
}
function calculateCost(input) {
  return callbackBudget({ inboundMinutes: input.minutes, callbackMinutes: input.callbacks,
    voiceRuntimeRate: 0.12, callbackPhoneRate: 0.015, humanMinutes: 1000, humanRate: 0.5,
    fixed: 300, uncertainReserve: input.reserve });
}
