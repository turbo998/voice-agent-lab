import assert from "node:assert/strict";
import test from "node:test";
import { summarizeSurvey } from "./survey.mjs";

const contract = { questionRevision: "service-rating-v1", scale: "1-5" };
const row = (id, state, rating = null) => ({ id, questionRevision: contract.questionRevision,
  state, rating, customerConfirmed: state === "answered" });

test("nonresponses remain in eligible denominator but not the respondent score", () => {
  const r = summarizeSurvey(contract, ["a", "b", "c", "d"],
    [row("a", "answered", 5), row("b", "answered", 3), row("c", "declined"), row("d", "not_invited")]);
  assert.equal(r.respondentMean, 4);
  assert.equal(r.respondentTopTwoShare, 0.5);
  assert.equal(r.responseAmongEligible, 0.5);
  assert.equal(r.responseAmongInvited, 2 / 3);
  assert.deepEqual(r.hypotheticalEligibleTopTwoBounds, { lower: 0.25, upper: 0.75 });
});

test("missing records and no answers do not become zero satisfaction", () => {
  const r = summarizeSurvey(contract, ["a", "b"], [row("a", "ambiguous")]);
  assert.equal(r.unobserved, 1);
  assert.equal(r.invitationRate, null);
  assert.equal(r.responseAmongInvited, null);
  assert.equal(r.respondentMean, null);
  assert.equal(r.respondentTopTwoShare, null);
  assert.equal(summarizeSurvey(contract, [], []).responseAmongEligible, null);
});

test("inferred sentiment, wrong scales, duplicate or unconfirmed ratings cannot enter CSAT", () => {
  assert.throws(() => summarizeSurvey(contract, ["a"], [row("a", "answered", "Positive")]), /rating/);
  assert.throws(() => summarizeSurvey(contract, ["a"], [{ ...row("a", "answered", 5), customerConfirmed: false }]), /rating/);
  assert.throws(() => summarizeSurvey(contract, ["a"], [row("a", "answered", 0)]), /rating/);
  assert.throws(() => summarizeSurvey(contract, ["a"], [row("a", "declined", 0)]), /null/);
  assert.throws(() => summarizeSurvey(contract, ["a"], [row("a", "declined"), row("a", "declined")]), /duplicate/);
  assert.throws(() => summarizeSurvey(contract, ["a"], [{ ...row("a", "declined"), questionRevision: "old" }]), /revision/);
});
