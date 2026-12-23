import assert from "node:assert/strict";
import test from "node:test";
import { contactBudget, erlangC, staffForTarget } from "./capacity.mjs";

test("one-server queue agrees with the closed-form M/M/1 result", () => {
  const r = erlangC({ arrivalsPerHour: 6, handlingMinutes: 5, agents: 1, targetSeconds: 60 });
  assert.equal(r.occupancy, 0.5);
  assert.equal(r.probabilityWait, 0.5);
  assert.equal(r.meanWaitSeconds, 300);
  assert.ok(Math.abs(r.serviceLevel - (1 - 0.5 * Math.exp(-0.1))) < 1e-12);
});

test("unstable and empty queues remain distinct", () => {
  const full = erlangC({ arrivalsPerHour: 12, handlingMinutes: 5, agents: 1, targetSeconds: 20 });
  assert.equal(full.stable, false);
  assert.equal(full.serviceLevel, null);
  const empty = erlangC({ arrivalsPerHour: 0, handlingMinutes: 5, agents: 1, targetSeconds: 20 });
  assert.equal(empty.serviceLevel, 1);
  assert.equal(empty.meanWaitSeconds, 0);
});

test("staffing chooses the first stable pool meeting both constraints", () => {
  const input = { arrivalsPerHour: 36, handlingMinutes: 5, targetSeconds: 20,
    targetServiceLevel: 0.8, maxOccupancy: 0.85 };
  const r = staffForTarget(input);
  assert.equal(r.agents, 6);
  assert.ok(r.serviceLevel >= 0.8);
  assert.ok(erlangC({ ...input, agents: 5 }).serviceLevel < 0.8);
  assert.throws(() => staffForTarget({ ...input, maxAgents: 5 }), /not met/);
  assert.throws(() => staffForTarget({ ...input, targetServiceLevel: 1 }), /targetServiceLevel/);
  assert.throws(() => erlangC({ ...input, agents: 1.5 }), /integer/);
  assert.throws(() => erlangC({ ...input, agents: 5, handlingMinutes: 0 }), /handlingMinutes/);
});

test("handoff overlap adds AI time but does not duplicate caller minutes", () => {
  const input = { contacts: 2000, aiMinutesPerContact: 4, transferFraction: 0.2,
    humanMinutesPerTransfer: 5, overlapMinutesPerTransfer: 0.5,
    aiRate: 0.08, mediaRate: 0.01, humanRate: 0.5, fixedCost: 300, warmReserveCost: 120 };
  const r = contactBudget(input);
  assert.equal(r.customerMinutes, 10000);
  assert.equal(r.aiSessionMinutes, 8200);
  assert.equal(r.total, 2176);
  assert.equal(r.per10000CustomerMinutes, 2176);
  assert.throws(() => contactBudget({ ...input, transferFraction: 1.1 }), /transferFraction/);
  assert.throws(() => contactBudget({ ...input, aiRate: undefined }), /aiRate/);
  assert.throws(() => contactBudget({ ...input, contacts: 0 }), /positive contacts/);
  assert.throws(() => contactBudget({ ...input, overlapMinutesPerTransfer: 6 }), /overlap/);
});
