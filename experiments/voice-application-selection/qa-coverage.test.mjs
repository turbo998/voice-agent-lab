import assert from "node:assert/strict";
import test from "node:test";
import { qaCoverage, qaCoverageInput, qaReviewInput, qaReviewPlan } from "./qa-coverage.mjs";

test("sample pass share never becomes whole-population quality or evaluator accuracy", () => {
  const r = qaCoverage(qaCoverageInput);
  assert.equal(r.passShareAmongScored, 150 / 180);
  assert.equal(r.populationCompletedCoverage, 0.09);
  assert.equal(r.selectedWithoutCompletedOutput, 20);
  assert.equal(r.populationWithoutCompletedEvaluation, 1820);
  assert.equal(r.populationTruePassRate, null);
  assert.equal(r.realEvaluatorAccuracy, null);
  assert.equal(r.disagreementShareAmongReviewed, 0.4);
});

test("missing output and unscored evaluations remain distinct from failed calls", () => {
  const r = qaCoverage({ ...qaCoverageInput, modelPassCalls: 140, modelFailCalls: 20 });
  assert.equal(r.completedWithoutPassFailLabel, 20);
  assert.equal(r.selectedWithoutCompletedOutput, 20);
  assert.equal(r.passShareAmongScored, 140 / 160);
  const empty = qaCoverage(Object.fromEntries(Object.keys(qaCoverageInput).map(key => [key, 0])));
  assert.equal(empty.passShareAmongScored, null);
  assert.equal(empty.populationCompletedCoverage, null);
});

test("analyzed-minute components, review effort and explicit remaining credits have separate units", () => {
  const r = qaReviewPlan(qaReviewInput);
  assert.equal(r.qaMinuteFee, 90);
  assert.equal(r.knownHumanAndOperations, 545);
  assert.equal(r.specifiedQaPlan, 635);
  assert.equal(qaReviewPlan({ ...qaReviewInput, explicitRemainingCreditMinutes: 100 }).specifiedQaPlan, 625);
  assert.equal(qaReviewPlan({ ...qaReviewInput, explicitRemainingCreditMinutes: null }).specifiedQaPlan, null);
  assert.equal(qaReviewPlan({ ...qaReviewInput, usageFinal: false }).finalSpecifiedQaPlan, null);
});

test("inconsistent cohorts and absent assumptions fail rather than manufacture coverage or free analysis", () => {
  assert.throws(() => qaCoverage({ ...qaCoverageInput, completedCalls: 201 }));
  assert.throws(() => qaCoverage({ ...qaCoverageInput, humanDisagreements: 51 }));
  assert.throws(() => qaReviewPlan({ ...qaReviewInput, explicitRemainingCreditMinutes: undefined }));
  assert.throws(() => qaReviewPlan({ ...qaReviewInput, humanMinuteAllocation: -1 }));
});
