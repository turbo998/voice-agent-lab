function runScenario(id) {
  const make = (turn, ms, outcome = "completed") => ({ cohort: "synthetic-path", session: "demo-session", turn,
    outcome, businessOutcome: "unknown", events: [
      { session: "demo-session", turn, clock: "client-monotonic", kind: "speech_ended", atMs: 2000 },
      { session: "demo-session", turn, clock: "client-monotonic", kind: "first_progress_audio", atMs: 2100 },
      ...(ms === null ? [] : [{ session: "demo-session", turn, clock: "client-monotonic", kind: "first_meaningful_audio", atMs: 2000 + ms }]) ] });
  const traces = [make("a", 500), make("b", 900), make("c", 1400), make("d", null, "interrupted")];
  if (id === "filler") traces.forEach(trace => { trace.events = trace.events.filter(event => event.kind !== "first_meaningful_audio"); });
  else if (id === "clock") traces.forEach(trace => { const event = trace.events.find(event => event.kind === "first_meaningful_audio"); if (event) event.clock = "server"; });
  else if (id === "partial") traces[2].events.pop();
  else if (id === "timeout") traces.forEach(trace => { trace.outcome = "timeout"; });
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { provenance: "synthetic", decision: summarizeVoiceEvidence(traces, 1000), actualVoiceMeasurements: false };
}
function calculateCost(input) {
  return procurementBudget({ minutes: input.minutes, runtimeRate: 0.12, humanMinutes: input.humanMinutes,
    humanRate: 0.5, fixed: 300, retestReserve: input.reserve });
}
