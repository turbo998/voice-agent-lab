import assert from "node:assert/strict";
import test from "node:test";
import { planAdmission, admissionBudget } from "./admission.mjs";
const ready = { languagePath: "validated", nowMs: 1500, checkedAt: 1000, maxAgeMs: 1000,
  newConnectionAllowance: 2, mediaSlots: 5, businessSlots: 2, humanSlots: 2,
  minimumHumanSlots: 1, remainingBudgetUsd: 10, sessionCeilingUsd: 0.6, modelCapacityVerified: true };
test("one new call requires each independently scoped quota, not a min of incompatible units", () => {
  assert.equal(planAdmission(ready).recommendation, "reserve_then_create");
  for (const change of [{ newConnectionAllowance: 0 }, { mediaSlots: 0 }, { businessSlots: 0 },
    { humanSlots: 0 }, { modelCapacityVerified: false }, { remainingBudgetUsd: 0.59 }]) {
    assert.equal(planAdmission({ ...ready, ...change }).recommendation, "do_not_create");
  }
});
test("unknown limits stay unknown and unsupported languages cannot silently default", () => {
  for (const field of ["newConnectionAllowance", "mediaSlots", "businessSlots", "humanSlots",
    "remainingBudgetUsd", "sessionCeilingUsd", "modelCapacityVerified"]) {
    const result = planAdmission({ ...ready, [field]: null });
    assert.equal(result.recommendation, "do_not_create", field);
    assert.ok(result.reasons.some(x => x.includes("unknown")), field);
  }
  for (const languagePath of ["pending", "unsupported"]) {
    const result = planAdmission({ ...ready, languagePath });
    assert.equal(result.recommendation, "do_not_create");
    assert.equal(result.fallback, "offer_human_subject_to_actual_admission");
  }
});
test("stale/future snapshots cannot authorize provider creation; planning does not reserve anything", () => {
  for (const checkedAt of [500, 1501]) {
    assert.ok(planAdmission({ ...ready, checkedAt }).reasons.includes("fresh_capacity_snapshot_required"));
  }
  assert.deepEqual(planAdmission(ready), planAdmission(ready));
  assert.equal(ready.mediaSlots, 5);
  assert.equal(planAdmission({ ...ready, humanSlots: 0, minimumHumanSlots: 0 }).recommendation, "reserve_then_create");
});
test("invalid inputs and missing cost components fail explicitly", () => {
  for (const change of [{ mediaSlots: undefined }, { businessSlots: -1 }, { nowMs: NaN }, { modelCapacityVerified: "yes" }]) {
    assert.throws(() => planAdmission({ ...ready, ...change }), TypeError);
  }
  const budget = { minutes: 10000, voiceRate: 0.1, runtimeRate: 0.02,
    overflowHumanMinutes: 1000, humanRate: 0.5, fixed: 300, reservedCapacityCost: 50 };
  assert.equal(admissionBudget(budget), 2050);
  assert.throws(() => admissionBudget({ ...budget, reservedCapacityCost: undefined }), TypeError);
});
