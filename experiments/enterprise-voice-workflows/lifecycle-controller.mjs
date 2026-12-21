function runScenario(id) {
  const x = new SessionUsageLedger("demo-session", { audioOnly: 0.1, inputVideo: 0.14, standby: 0.02 });
  const event = { sessionId: "demo-session", sequence: 1, audioOnlySeconds: 80, inputVideoSeconds: 20,
    standbySeconds: 0, totalSeconds: 100, lifecycle: "active", finalUsage: false };
  const first = x.accept(event);
  if (id === "active") return { first, note: "Muted microphone/hidden avatar is not inferred as standby." };
  if (id === "duplicate") return { first, second: x.accept(event) };
  if (id === "unknown") return { first, second: x.accept({ ...event, sequence: 2, lifecycle: "unknown" }) };
  if (id === "ended-pending") return { first, second: x.accept({ ...event, sequence: 2, lifecycle: "ended" }) };
  if (id === "final") return { first, second: x.accept({ ...event, sequence: 2, lifecycle: "ended", finalUsage: true }) };
  throw new Error("Unknown synthetic scenario");
}
function calculateCost(input) {
  return kioskBudget({ activeMinutes: input.activeMinutes, standbyMinutes: input.standbyMinutes,
    activeRate: 0.1, standbyRate: 0.02, avatarMinutes: input.avatarMinutes, avatarRate: 0.12,
    backendCost: 150, operationsCost: 200, humanCost: 500, fixed: 300 });
}
