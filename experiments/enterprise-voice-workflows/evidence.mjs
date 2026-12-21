function evidenceText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
export function measureMeaningfulReply(trace) {
  for (const field of ["cohort", "session", "turn"]) evidenceText(trace[field], field);
  if (!["completed", "interrupted", "timeout"].includes(trace.outcome)) throw new TypeError("Explicit response outcome required");
  if (!["resolved", "unresolved", "unknown"].includes(trace.businessOutcome)) throw new TypeError("Explicit business outcome required");
  if (!Array.isArray(trace.events)) throw new TypeError("Explicit trace events required");
  const kinds = new Set();
  for (const event of trace.events) {
    for (const field of ["session", "turn", "clock"]) evidenceText(event[field], field);
    if (!["speech_ended", "first_progress_audio", "first_meaningful_audio", "business_confirmed"].includes(event.kind)) throw new TypeError("Unknown trace event kind");
    if (!Number.isFinite(event.atMs) || event.atMs < 0) throw new TypeError("Finite nonnegative event time required");
    if (kinds.has(event.kind)) throw new TypeError("Duplicate first-event kind requires source reconciliation");
    kinds.add(event.kind);
  }
  if (trace.events.some(event => event.session !== trace.session || event.turn !== trace.turn)) return { status: "trace_scope_mismatch", latencyMs: null };
  if (trace.outcome !== "completed") return { status: trace.outcome, latencyMs: null };
  const start = trace.events.find(event => event.kind === "speech_ended");
  const reply = trace.events.find(event => event.kind === "first_meaningful_audio");
  if (!start || !reply) return { status: "missing_meaningful_reply_pair", latencyMs: null };
  if (start.clock !== reply.clock) return { status: "clock_domains_not_comparable", latencyMs: null };
  if (reply.atMs < start.atMs) return { status: "invalid_event_order", latencyMs: null };
  return { status: "measured_completed_reply", latencyMs: reply.atMs - start.atMs };
}
export function nearestRank(values, percentile) {
  if (!Array.isArray(values) || values.some(value => !Number.isFinite(value) || value < 0)) throw new TypeError("Explicit finite nonnegative observations required");
  if (!Number.isFinite(percentile) || percentile <= 0 || percentile > 1) throw new TypeError("Percentile must be in (0,1]");
  if (!values.length) return null;
  return [...values].sort((a, b) => a - b)[Math.ceil(percentile * values.length) - 1];
}
export function summarizeVoiceEvidence(traces, targetMs) {
  if (!Array.isArray(traces) || !Number.isFinite(targetMs) || targetMs < 0) throw new TypeError("Explicit traces and nonnegative target required");
  const seen = new Set();
  const measured = [];
  const results = [];
  const reasons = {};
  const cohorts = new Set();
  for (const trace of traces) {
    const result = measureMeaningfulReply(trace);
    const key = JSON.stringify([trace.session, trace.turn]);
    if (seen.has(key)) throw new TypeError("A physical session/turn cannot be counted twice");
    seen.add(key);
    cohorts.add(trace.cohort);
    if (cohorts.size > 1) throw new TypeError("Separate model/path/configuration cohorts before comparison");
    results.push({ session: trace.session, turn: trace.turn, ...result });
    if (result.latencyMs !== null) measured.push(result.latencyMs);
    reasons[result.status] = (reasons[result.status] ?? 0) + 1;
  }
  const total = traces.length;
  const verifiedWithinTarget = measured.filter(ms => ms <= targetMs).length;
  return { totalEligibleTurns: total, completedMeasuredTurns: measured.length, reasons,
    p50CompletedOnlyMs: nearestRank(measured, 0.5), p95CompletedOnlyMs: nearestRank(measured, 0.95),
    measuredCoverage: total ? measured.length / total : null,
    verifiedWithinTarget, verifiedWithinTargetFractionOfAllTurns: total ? verifiedWithinTarget / total : null,
    resolvedBusinessOutcomes: traces.filter(trace => trace.businessOutcome === "resolved").length, results };
}
export function procurementBudget(input) {
  for (const field of ["minutes", "runtimeRate", "humanMinutes", "humanRate", "fixed", "retestReserve"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.minutes * input.runtimeRate + input.humanMinutes * input.humanRate + input.fixed + input.retestReserve;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
export function costPerVerifiedResolution(totalCost, counts) {
  if (!Number.isFinite(totalCost) || totalCost < 0) throw new TypeError("Finite nonnegative cost required");
  for (const field of ["total", "resolved", "unresolved", "unknown"]) {
    if (!Number.isSafeInteger(counts[field]) || counts[field] < 0) throw new TypeError(`Explicit ${field} case count required`);
  }
  if (counts.resolved + counts.unresolved + counts.unknown !== counts.total) throw new RangeError("Case outcome counts must reconcile");
  return { costPerVerifiedResolvedCase: counts.resolved ? totalCost / counts.resolved : null,
    verifiedResolvedCount: counts.resolved, unknownCount: counts.unknown, totalCount: counts.total };
}
