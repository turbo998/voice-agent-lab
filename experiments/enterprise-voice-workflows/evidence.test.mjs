import assert from "node:assert/strict";
import test from "node:test";
import { measureMeaningfulReply, summarizeVoiceEvidence, nearestRank, procurementBudget, costPerVerifiedResolution } from "./evidence.mjs";
const trace = (id, ms, outcome = "completed") => ({ cohort: "synthetic-path", session: "demo-session", turn: id,
  outcome, businessOutcome: "unknown", events: [
    { session: "demo-session", turn: id, clock: "client-monotonic", kind: "speech_ended", atMs: 2000 },
    { session: "demo-session", turn: id, clock: "client-monotonic", kind: "first_progress_audio", atMs: 2100 },
    ...(ms === null ? [] : [{ session: "demo-session", turn: id, clock: "client-monotonic", kind: "first_meaningful_audio", atMs: 2000 + ms }]) ] });
test("fast filler is not the first meaningful audible response", () => {
  assert.equal(measureMeaningfulReply(trace("a", 1400)).latencyMs, 1400);
  assert.equal(measureMeaningfulReply(trace("b", null)).latencyMs, null);
});
test("cross-clock, wrong-turn and negative durations remain explicit missing evidence", () => {
  const crossClock = trace("a", 500);
  crossClock.events[2].clock = "server";
  assert.equal(measureMeaningfulReply(crossClock).status, "clock_domains_not_comparable");
  const wrongTurn = trace("b", 500);
  wrongTurn.events[2].turn = "other";
  assert.equal(measureMeaningfulReply(wrongTurn).status, "trace_scope_mismatch");
  const backwards = trace("c", 500);
  backwards.events[2].atMs = 1999;
  assert.equal(measureMeaningfulReply(backwards).status, "invalid_event_order");
});
test("conditional P95 preserves interrupted/missing denominators rather than making them zero-latency successes", () => {
  const summary = summarizeVoiceEvidence([trace("a", 500), trace("b", 900), trace("c", 1400), trace("d", null, "interrupted")], 1000);
  assert.equal(summary.p95CompletedOnlyMs, 1400);
  assert.equal(summary.completedMeasuredTurns, 3);
  assert.equal(summary.totalEligibleTurns, 4);
  assert.equal(summary.measuredCoverage, 0.75);
  assert.equal(summary.verifiedWithinTargetFractionOfAllTurns, 0.5);
  assert.equal(summarizeVoiceEvidence([trace("x", null)], 1000).p95CompletedOnlyMs, null);
  assert.equal(summarizeVoiceEvidence([], 1000).measuredCoverage, null);
});
test("duplicate physical turns and mixed provider/path cohorts cannot inflate a comparison", () => {
  const one = trace("a", 500);
  assert.throws(() => summarizeVoiceEvidence([one, one], 1000), TypeError);
  assert.throws(() => summarizeVoiceEvidence([one, { ...trace("b", 900), cohort: "other-path" }], 1000), TypeError);
  assert.throws(() => measureMeaningfulReply({ ...one, events: [...one.events, one.events[0]] }), TypeError);
});
test("stage P95 values do not add up to the end-to-end P95", () => {
  const stageA = [100, 100, 900], stageB = [900, 100, 100];
  assert.equal(nearestRank(stageA, 0.95) + nearestRank(stageB, 0.95), 1800);
  assert.equal(nearestRank(stageA.map((value, i) => value + stageB[i]), 0.95), 1000);
});
test("cost per verified resolution retains unknown outcomes and returns null for no verified denominator", () => {
  const cost = procurementBudget({ minutes: 10000, runtimeRate: 0.12, humanMinutes: 1000, humanRate: 0.5, fixed: 300, retestReserve: 300 });
  assert.equal(cost, 2300);
  assert.equal(costPerVerifiedResolution(cost, { total: 1000, resolved: 800, unresolved: 100, unknown: 100 }).costPerVerifiedResolvedCase, 2.875);
  assert.equal(costPerVerifiedResolution(cost, { total: 1, resolved: 0, unresolved: 0, unknown: 1 }).costPerVerifiedResolvedCase, null);
  assert.throws(() => costPerVerifiedResolution(cost, { total: 1000, resolved: 800, unresolved: 100, unknown: 0 }), RangeError);
});
