function runScenario(id) {
  const window = new VisualEvidenceWindow({ maxAgeMs: 1000, capacity: 3 });
  const frame = { id: "demo-frame", tenant: "demo-tenant", session: "demo-session", source: "demo-camera",
    purpose: "support-label", capturedAt: 1000, turn: 1 };
  const context = { tenant: frame.tenant, session: frame.session, source: frame.source, purpose: frame.purpose,
    turn: frame.turn, nowMs: 1500, authorized: true, captureConsent: true };
  window.offer(frame);
  if (id === "stale") context.nowMs = 2000;
  else if (id === "changed") context.source = "demo-other-camera";
  else if (id === "cross-session") context.session = "demo-other-session";
  else if (id === "revoked") window.revoke();
  else if (id !== "fresh") throw new Error("Unknown synthetic scenario");
  return { metadataOnly: true, frame, context, result: window.select(context),
    actualImageOrModelCall: false };
}
function calculateCost(input) {
  return visualBudget({ minutes: input.minutes, voiceRate: 0.1, runtimeRate: 0.02,
    analyzedSnapshots: input.snapshots, visionPerSnapshot: input.snapshotRate,
    humanMinutes: 800, humanRate: 0.5, fixed: 300 });
}
