import assert from "node:assert/strict";
import test from "node:test";
import { erlangC, peakOverflow, peakOverflowInput } from "./peak-overflow.mjs";

test("queueing recurrence reproduces an M/M/1 waiting-time calculation", () => {
  const r = erlangC({ arrivalsPerHour: 6, serviceMinutes: 5, agents: 1, targetSeconds: 0 });
  assert.equal(r.offeredLoad, 0.5);
  assert.equal(r.waitProbability, 0.5);
  assert.equal(r.expectedWaitSeconds, 300);
  assert.equal(r.withinTargetProbability, 0.5);
});

test("unstable queues stay undefined instead of reporting a zero wait", () => {
  const r = erlangC({ arrivalsPerHour: 12, serviceMinutes: 5, agents: 1, targetSeconds: 20 });
  assert.equal(r.stable, false);
  assert.equal(r.expectedWaitSeconds, null);
  assert.equal(r.withinTargetProbability, null);
});

test("AI-only expansion does not stabilize an overloaded human queue", () => {
  const base = peakOverflow(peakOverflowInput);
  const aiOnly = peakOverflow({ ...peakOverflowInput, aiSlots: 80 });
  assert.equal(base.peak.aiMeanLoadBelowSlots, false);
  assert.equal(aiOnly.peak.aiMeanLoadBelowSlots, true);
  assert.equal(aiOnly.peak.human.stable, false);
  assert.equal(peakOverflow({ ...peakOverflowInput, aiSlots: 80, humanAgents: 60 }).peak.human.stable, true);
});

test("callbacks shift work into an explicitly sized future window, not out of the system", () => {
  const r = peakOverflow(peakOverflowInput);
  assert.equal(r.callbackPlans, 126);
  assert.equal(r.callbackPeak.humanArrivalsPerHour, 189);
  assert.equal(r.callbackPeak.aiOfferedLoad, r.peak.aiOfferedLoad);
  assert.equal(r.callbackPeak.aiMeanLoadBelowSlots, false);
  assert.equal(r.future.humanArrivalsPerHour, 133);
  assert.equal(r.future.aiCallbackCapacityValidated, false);
  assert.equal(r.callbackPeak.human.stable, true);
  assert.equal(r.future.human.stable, true);
  assert.equal(r.actualCallsPlaced, 0);
});

test("a stable expanded queue can still miss the explicit service-level target", () => {
  const r = erlangC({ arrivalsPerHour: 780 * 0.35, serviceMinutes: 8.75, agents: 45, targetSeconds: 20 });
  assert.equal(r.stable, true);
  assert.ok(r.withinTargetProbability < 0.8);
  assert.ok(r.expectedWaitSeconds > 20);
});

test("zero arrivals are valid while missing evidence and impossible fractions are rejected", () => {
  assert.equal(erlangC({ arrivalsPerHour: 0, serviceMinutes: 5, agents: 1, targetSeconds: 20 }).expectedWaitSeconds, 0);
  assert.throws(() => peakOverflow({ ...peakOverflowInput, humanCallbackShare: undefined }));
  assert.throws(() => peakOverflow({ ...peakOverflowInput, humanCallbackShare: 1.1 }));
  assert.throws(() => peakOverflow({ ...peakOverflowInput, drainHours: 0 }));
  assert.throws(() => erlangC({ arrivalsPerHour: 10, serviceMinutes: 5, agents: 1.5, targetSeconds: 20 }));
});
