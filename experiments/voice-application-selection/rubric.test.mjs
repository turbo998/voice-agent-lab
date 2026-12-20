import assert from "node:assert/strict";
import test from "node:test";
import { evaluateRubric } from "./rubric.mjs";
const items = [
  { id: "accuracy", weight: 0.4, score: 1, evidence: "synthetic segment a" },
  { id: "discovery", weight: 0.35, score: 0.5, evidence: "synthetic segment b" },
  { id: "next_step", weight: 0.25, score: 0.75, evidence: "synthetic segment c" },
];
test("missing evidence is neither zero nor an inflated partial average", () => {
  const result = evaluateRubric(items.map(x => x.id === "discovery" ? { ...x, score: null } : x));
  assert.equal(result.score, null);
  assert.deepEqual(result.missing, ["discovery"]);
  assert.equal(result.complete, false);
  assert.equal(evaluateRubric(items.map(x => ({ ...x, evidence: "" }))).score, null);
});
test("completed evidence preserves weighted scoring and remains review-only", () => {
  const result = evaluateRubric(items);
  assert.ok(Math.abs(result.score - 0.7625) < 1e-12);
  assert.equal(result.action, "coach_review_required");
  assert.deepEqual(evaluateRubric([...items].reverse()), result);
  assert.equal(evaluateRubric(items.map(x => ({ ...x, score: 0 }))).score, 0);
});
test("invalid and duplicated rubric inputs fail explicitly", () => {
  assert.throws(() => evaluateRubric([]), TypeError);
  assert.throws(() => evaluateRubric([...items, items[0]]), TypeError);
  for (const score of [NaN, -0.1, 1.1, undefined]) {
    assert.throws(() => evaluateRubric([{ ...items[0], score }]), TypeError);
  }
  assert.throws(() => evaluateRubric([{ ...items[0], weight: 0 }]), TypeError);
});
