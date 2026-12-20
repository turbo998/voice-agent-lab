import assert from "node:assert/strict";
import test from "node:test";
import { estimateCost, evaluateReceipt } from "./receipt.mjs";

export const ready = {
  tenant: "tenant-demo", session: "session-demo", destination: "queue-demo",
  receiptTenant: "tenant-demo", receiptSession: "session-demo", receiptDestination: "queue-demo",
  version: 2, receiptVersion: 2, nowMs: 100, expiresMs: 200,
  authenticatedReader: true, desktopAcknowledged: true, mediaConnected: true, ownerAccepted: true,
};

test("requires the complete current receipt, not just a provider transfer event", () => {
  assert.equal(evaluateReceipt(ready).releaseAiLeg, true);
  for (const change of [
    { receiptTenant: "other-tenant" }, { receiptSession: "other-session" },
    { receiptDestination: "other-queue" }, { receiptVersion: 1 }, { receiptVersion: 3 },
    { nowMs: 200 }, { authenticatedReader: false }, { desktopAcknowledged: false },
    { mediaConnected: false }, { ownerAccepted: false },
  ]) {
    assert.equal(evaluateReceipt({ ...ready, ...change }).releaseAiLeg, false, JSON.stringify(change));
  }
});

test("duplicate receipts are pure, while interruption invalidates the prior version", () => {
  const first = evaluateReceipt(ready);
  assert.deepEqual(evaluateReceipt(ready), first);
  assert.deepEqual(evaluateReceipt(Object.fromEntries(Object.entries(ready).reverse())), first);
  assert.equal(evaluateReceipt({ ...ready, version: 3 }).releaseAiLeg, false);
});

test("malformed evidence is explicit rather than silently accepted or defaulted", () => {
  for (const change of [{ version: NaN }, { receiptVersion: -1 }, { ownerAccepted: "yes" },
    { receiptSession: "" }, { expiresMs: Infinity }, { nowMs: 0.5 }]) {
    assert.throws(() => evaluateReceipt({ ...ready, ...change }), TypeError);
  }
});

test("the 10,000-minute illustrative TCO includes transferred human minutes", () => {
  const input = { minutes: 10_000, nativeRate: 0.12, cascadeRate: 0.07, nativeShare: 0.6,
    channelRate: 0.015, operationsRate: 0.01, fixedCost: 200, humanMinutes: 3000, humanRate: 0.5 };
  assert.deepEqual(estimateCost(input), { voiceRate: 0.1, aiAndPlatform: 1450, human: 1500, total: 2950 });
  assert.equal(estimateCost({ ...input, nativeShare: 1 }).total, 3150);
  assert.equal(estimateCost({ ...input, nativeShare: 0 }).total, 2650);
  assert.throws(() => estimateCost({ ...input, nativeShare: 1.1 }), RangeError);
  assert.throws(() => estimateCost({ ...input, minutes: NaN }), TypeError);
  assert.throws(() => estimateCost({ ...input, minutes: 1e308, nativeRate: 1e308 }), RangeError);
  const { fixedCost, ...missing } = input;
  assert.throws(() => estimateCost(missing), TypeError);
});
