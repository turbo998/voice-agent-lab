import assert from "node:assert/strict";
import test from "node:test";
import { trainingPilotBudget, trainingTransferEvidence, transferBudgetInput, transferEvidenceInput } from "./training-transfer.mjs";

test("completer-only percentages do not hide missing outcomes or establish causal benefit", () => {
  const r = trainingTransferEvidence(transferEvidenceInput);
  assert.ok(Math.abs(r.completerOnlyContrast - 0.15) < 1e-12);
  assert.ok(Math.abs(r.descriptiveBounds.lower + 0.03) < 1e-12);
  assert.ok(Math.abs(r.descriptiveBounds.upper - 0.27) < 1e-12);
  assert.equal(r.practice.post.unknown, 20);
  assert.equal(r.comparison.post.unknown, 10);
  assert.ok(r.descriptiveBounds.lower < transferEvidenceInput.numericalTarget);
  assert.equal(r.causalEffectEstablished, false);
  assert.equal(r.confidenceInterval, null);
});

test("an unobserved follow-up stays unknown rather than becoming a zero success rate", () => {
  const r = trainingTransferEvidence({ ...transferEvidenceInput,
    practice: { ...transferEvidenceInput.practice, postObserved: 0, postSucceeded: 0 } });
  assert.equal(r.practice.post.observedRate, null);
  assert.equal(r.completerOnlyContrast, null);
  assert.equal(r.practice.post.possibleSucceededShare, 1);
});

test("inconsistent counts and missing numerical goals fail explicitly", () => {
  assert.throws(() => trainingTransferEvidence({ ...transferEvidenceInput, numericalTarget: undefined }));
  assert.throws(() => trainingTransferEvidence({ ...transferEvidenceInput,
    practice: { ...transferEvidenceInput.practice, postSucceeded: 81 } }));
  assert.throws(() => trainingTransferEvidence({ ...transferEvidenceInput,
    comparison: { ...transferEvidenceInput.comparison, assigned: 0 } }));
});

test("pilot economics include both study arms, independent review and learner time", () => {
  const r = trainingPilotBudget(transferBudgetInput);
  assert.equal(r.practiceMinutes, 10000);
  assert.equal(r.assigned, 200);
  assert.equal(r.assessments, 400);
  assert.equal(r.learnerMinutes, 22000);
  assert.equal(r.plannedCash, 4600);
  assert.equal(r.learnerOpportunity, 8800);
  assert.equal(r.plannedEconomicTotal, 13400);
  assert.equal(r.perAssignedLearner, 67);
  assert.equal(r.actualCostPerLearningGain, null);
});

test("zero assigned learners is not a free per-learner price and unknown rates are not zero", () => {
  const r = trainingPilotBudget({ ...transferBudgetInput, practiceLearners: 0, comparisonLearners: 0 });
  assert.equal(r.perAssignedLearner, null);
  assert.throws(() => trainingPilotBudget({ ...transferBudgetInput, learnerOpportunityPerMinute: undefined }));
});
