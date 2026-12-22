import assert from "node:assert/strict";
import test from "node:test";
import { augmentationBudget, brownfieldInput } from "./brownfield.mjs";

test("brownfield budgeting counts consultation streams and both human-call legs", () => {
  const result = augmentationBudget(brownfieldInput);
  assert.equal(result.initialAiMinutes, 10000);
  assert.equal(result.aiSessionMinutes, 11312.5);
  assert.equal(result.phoneLegMinutes, 21812.5);
  assert.equal(result.humanMinutes, 5906.25);
  assert.deepEqual(result.paths.map(path => path.total), [5911.5625, 5590.3125, 7864.0625]);
  assert.equal(result.planningAiSlots, 13);
  assert.equal(result.planningHumanSlots, 7);
  assert.equal(result.firstMeaningfulAudioMs, null);
});

test("a zero initial-AI denominator is unavailable rather than an infinite minute price", () => {
  const result = augmentationBudget({ ...brownfieldInput, initialAiMinutesPerCase: 0 });
  assert.equal(result.paths[0].perInitialAiMinute, null);
});

test("zero handoffs incur no consultation or human-call costs", () => {
  const result = augmentationBudget({ ...brownfieldInput, handoffShare: 0 });
  assert.equal(result.aiSessionMinutes, 10000);
  assert.equal(result.phoneLegMinutes, 10000);
  assert.equal(result.humanCost, 0);
  assert.equal(result.planningHumanSlots, 0);
});

test("a documented held-session billing exemption removes only that consultation stream", () => {
  const first = augmentationBudget(brownfieldInput);
  const second = augmentationBudget({ ...brownfieldInput, aiStreamsDuringConsultation: 1 });
  assert.equal(first.aiSessionMinutes - second.aiSessionMinutes, 656.25);
  assert.equal(first.phoneLegMinutes, second.phoneLegMinutes);
  assert.equal(first.paths[0].total - second.paths[0].total, 65.625);
});

test("missing quotes, impossible fractions, duplicate paths and invalid utilization are rejected", () => {
  for (const mutation of [
    { handoffShare: 1.01 }, { planningUtilization: 0 }, { cases: 0 },
    { phoneLegRate: undefined }, { consultationMinutes: -1 }, { arrivalsPerHour: NaN },
    { paths: [{ ...brownfieldInput.paths[0], operations: undefined }] },
    { paths: [brownfieldInput.paths[0], brownfieldInput.paths[0]] },
  ]) assert.throws(() => augmentationBudget({ ...brownfieldInput, ...mutation }));
});
