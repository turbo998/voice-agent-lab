import assert from "node:assert/strict";
import test from "node:test";
import { ContinuationRegistry, continuationBudget } from "./continuation.mjs";
const record = { tenant: "demo-tenant", businessId: "demo-case", subject: "demo-account", owner: "demo-phone",
  operationId: "demo-original-op", expiresMs: 2000, epoch: 0, operationState: "unknown" };
const claim = { tenant: record.tenant, businessId: record.businessId, subject: record.subject,
  newOwner: "demo-web", expectedEpoch: 0, nowMs: 1500, currentAuthorization: true };
const write = { tenant: record.tenant, businessId: record.businessId, subject: record.subject, owner: "demo-web",
  epoch: 1, nowMs: 1500, currentAuthorization: true, currentConfirmation: true };
test("claim changes ownership, not the original pending business operation", () => {
  const registry = new ContinuationRegistry();
  registry.register(record);
  const result = registry.claim(claim);
  assert.equal(result.epoch, 1);
  assert.equal(result.operationId, record.operationId);
  assert.equal(result.operationState, "unknown");
  assert.equal(registry.authorizeNewWrite(write).allowed, false);
  assert.equal(registry.authorizeNewWrite({ ...write, owner: "demo-phone", epoch: 0 }).allowed, false);
});
test("two channels cannot both claim the same owner epoch", async () => {
  const registry = new ContinuationRegistry();
  registry.register({ ...record, operationState: "none" });
  const results = await Promise.all(["a", "b"].map(newOwner => Promise.resolve().then(() =>
    registry.claim({ ...claim, newOwner }))));
  assert.equal(results.filter(x => x.status === "claimed").length, 1);
  assert.equal(results.filter(x => x.status === "conflict").length, 1);
  assert.equal(registry.authorizeNewWrite({ ...write, owner: "a" }).allowed, true);
});
test("an opaque business reference never substitutes for current subject and authority", () => {
  for (const change of [{ subject: "different" }, { tenant: "other" }, { businessId: "missing" },
    { currentAuthorization: false }, { nowMs: 2000 }]) {
    const registry = new ContinuationRegistry();
    registry.register(record);
    assert.equal(registry.claim({ ...claim, ...change }).status, "unavailable");
  }
});
test("even no-pending-operation writes need current confirmation; committed work is not replayed", () => {
  for (const operationState of ["none", "pending", "unknown", "committed"]) {
    const registry = new ContinuationRegistry();
    registry.register({ ...record, operationState });
    registry.claim(claim);
    assert.equal(registry.authorizeNewWrite(write).allowed, operationState === "none");
    assert.equal(registry.authorizeNewWrite({ ...write, currentConfirmation: false }).allowed, false);
  }
});
test("invalid epochs and costs are explicit", () => {
  const registry = new ContinuationRegistry();
  assert.throws(() => registry.register({ ...record, epoch: NaN }), TypeError);
  registry.register(record);
  assert.throws(() => registry.register(record), Error);
  assert.throws(() => registry.claim({ ...claim, currentAuthorization: "yes" }), TypeError);
  assert.equal(continuationBudget({ minutes: 10000, voiceRate: 0.1, runtimeRate: 0.02,
    overlapMinutes: 100, extraReads: 2000, readRate: 0.001, humanMinutes: 1000, humanRate: 0.5, fixed: 300 }), 2014);
});
