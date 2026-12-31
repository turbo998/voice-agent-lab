import assert from "node:assert/strict";
import test from "node:test";
import { voiceContinuityBudget } from "./voice-continuity.mjs";

const input = { connectedMinutes: 10000, spokenFraction: 0.35, locales: 3, channels: 2,
  samplesPerCell: 12, generationsPerSample: 3, audioSecondsPerSample: 12,
  reviewSecondsPerSample: 20, humanRate: 1.5, qaConnectedMinutesPerPath: 60,
  native: { voiceRate: 0.05, otherConnectedRate: 0.02, preparation: 800, hosting: 0 },
  cascade: { voiceRate: 0.08, otherConnectedRate: 0.03, preparation: 1200, hosting: 100 } };

test("separates customer output, connected time and per-path QA labor", () => {
  const result = voiceContinuityBudget(input);
  assert.equal(result.customerOutputMinutes, 3500);
  assert.equal(result.cellsPerPath, 6);
  assert.equal(result.generationsPerPath, 216);
  assert.equal(result.qaAudioMinutesPerPath, 43.2);
  assert.equal(result.reviewMinutesPerPath, 72);
  assert.equal(result.native.reviewCost, 108);
  assert.equal(result.native.firstPeriod, 1611);
  assert.ok(Math.abs(result.cascade.firstPeriod - 1991.456) < 1e-8);
});

test("less output speech reduces the assumed output-metered path, not connected native time", () => {
  const base = voiceContinuityBudget(input);
  const quiet = voiceContinuityBudget({ ...input, spokenFraction: 0.20 });
  assert.equal(base.native.firstPeriod, quiet.native.firstPeriod);
  assert.ok(Math.abs(base.cascade.firstPeriod - quiet.cascade.firstPeriod - 120) < 1e-8);
});

test("adding a locale increases QA for each path without double-counting the competing path", () => {
  const result = voiceContinuityBudget({ ...input, locales: 4 });
  assert.equal(result.cellsPerPath, 8);
  assert.equal(result.generationsPerPath, 288);
  assert.equal(result.native.reviewCost, 144);
  assert.equal(result.cascade.reviewCost, 144);
  assert.equal(result.native.firstPeriod - result.native.recurringPeriod, 800);
});

test("invalid QA, fractions and missing rates fail explicitly", () => {
  for (const changed of [{ spokenFraction: 1.1 }, { locales: 0 }, { qaConnectedMinutesPerPath: 40 },
    { reviewSecondsPerSample: 10 }, { connectedMinutes: 0 }, { samplesPerCell: Infinity }]) {
    assert.throws(() => voiceContinuityBudget({ ...input, ...changed }), RangeError);
  }
  assert.throws(() => voiceContinuityBudget({ ...input, native: { ...input.native, voiceRate: null } }), TypeError);
});
