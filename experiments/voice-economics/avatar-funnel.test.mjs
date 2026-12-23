import assert from "node:assert/strict";
import test from "node:test";
import { avatarScenario } from "./avatar-funnel.mjs";

const input = { visits: 10000, engagement: 0.25, conversationMinutes: 3, extraActiveMinutes: 0.5,
  voiceRate: 0.08, avatarRate: 0.25, voiceFixed: 150, avatarFixed: 350,
  baselineConversion: 0.04, avatarConversion: 0.05, contributionPerOrder: 40 };

test("active avatar overhead changes break-even without adding caller minutes", () => {
  const r = avatarScenario(input);
  assert.equal(r.customerMinutes, 7500);
  assert.equal(r.avatarActiveMinutes, 8750);
  assert.equal(r.voiceCost, 750);
  assert.equal(r.avatarCost, 3137.5);
  assert.equal(r.additionalCost, 2387.5);
  assert.ok(Math.abs(r.breakEvenAbsoluteUplift - 0.00596875) < 1e-12);
  assert.ok(Math.abs(r.netAdditionalContribution - 1612.5) < 1e-9);
  assert.equal(avatarScenario({ ...input, extraActiveMinutes: 1.5 }).additionalCost, 3012.5);
});

test("no engagement or no order contribution stays undefined rather than becoming free", () => {
  const empty = avatarScenario({ ...input, engagement: 0 });
  assert.equal(empty.avatarCost, 350);
  assert.equal(empty.avatarPer10000CustomerMinutes, null);
  assert.equal(avatarScenario({ ...input, contributionPerOrder: 0 }).breakEvenAbsoluteUplift, null);
  assert.throws(() => avatarScenario({ ...input, engagement: 1.1 }), /rates/);
  assert.throws(() => avatarScenario({ ...input, avatarRate: undefined }), /avatarRate/);
});
