import assert from "node:assert/strict";
import test from "node:test";
import { regionalBudget, regionalCallPlan } from "./regional.mjs";

const request = { kind: "new_call", allowedRegions: ["region-a", "region-b"],
  expectedProfile: "support-v1", businessOutcome: "none", recoveryIdentityReady: false };
const regions = [
  { id: "region-a", priority: 1, healthy: true, profile: "support-v1",
    freeMediaSessions: 100, freeAgentSessions: 60, freeModelSessions: 50, newStartsAvailable: 45 },
  { id: "region-b", priority: 2, healthy: true, profile: "support-v1",
    freeMediaSessions: 80, freeAgentSessions: 60, freeModelSessions: 40, newStartsAvailable: 50 },
];

test("regional routing obeys policy and whole-path capacity before preference", () => {
  const down = regions.map((r, i) => ({ ...r, healthy: i !== 0 }));
  const failover = regionalCallPlan(request, down);
  assert.equal(failover.candidate, "region-b");
  assert.equal(failover.planningSlots, 40);
  assert.equal(failover.reservation, "not_reserved");
  assert.equal(regionalCallPlan({ ...request, allowedRegions: ["region-a"] }, down).action, "no_permitted_candidate");
  assert.equal(regionalCallPlan(request, [down[0], { ...down[1], freeModelSessions: 0 }]).candidate, null);
  assert.equal(regionalCallPlan(request, [down[0], { ...down[1], profile: "unreviewed-v2" }]).candidate, null);
});

test("active-session recovery is never called seamless migration or business replay", () => {
  const active = { ...request, kind: "active_recovery", businessOutcome: "unknown" };
  assert.equal(regionalCallPlan(active, regions).action, "trusted_recovery_required");
  const plan = regionalCallPlan({ ...active, recoveryIdentityReady: true }, regions);
  assert.equal(plan.action, "plan_session_reestablishment");
  assert.equal(plan.seamlessMigration, false);
  assert.equal(plan.businessWrites, "hold_and_reconcile_original_operation");
  assert.equal(plan.reservation, "not_reserved");
});

test("candidate ordering is deterministic and invalid quotas cannot look like spare capacity", () => {
  assert.equal(regionalCallPlan(request, regions).candidate, regionalCallPlan(request, regions.toReversed()).candidate);
  assert.throws(() => regionalCallPlan(request, [{ ...regions[0], newStartsAvailable: -1 }]), /nonnegative integer/);
  assert.throws(() => regionalCallPlan(request, [regions[0], regions[0]]), /unique/);
  const budget = regionalBudget({ minutes: 10000, rate: 0.08, primaryFixed: 200,
    standbyFixed: 200, replicatedState: 100, exercises: 150 });
  assert.equal(budget.total, 1450);
  assert.equal(regionalBudget({ minutes: 0, rate: 0.08, primaryFixed: 200,
    standbyFixed: 200, replicatedState: 100, exercises: 150 }).per10000Minutes, null);
});
