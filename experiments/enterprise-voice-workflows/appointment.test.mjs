import assert from "node:assert/strict";
import test from "node:test";
import { AppointmentLedger, appointmentBudget } from "./appointment.mjs";
const hold = { tenant: "demo-tenant", slot: "demo-09:00", customer: "demo-customer",
  leaseId: "demo-lease", expectedRevision: 0, turn: 1, nowMs: 1000, expiresMs: 2000 };
const confirm = { tenant: hold.tenant, slot: hold.slot, customer: hold.customer,
  leaseId: hold.leaseId, leaseRevision: 1, operationId: "demo-operation", currentTurn: 1,
  currentAuthorization: true, confirmed: true, nowMs: 1500 };
test("two callers with the same revision cannot both hold the same slot", async () => {
  const ledger = new AppointmentLedger();
  const results = await Promise.all(["a", "b"].map(customer => Promise.resolve().then(() =>
    ledger.hold({ ...hold, customer, leaseId: `demo-${customer}` }))));
  assert.equal(results.filter(x => x.status === "held").length, 1);
  assert.equal(results.filter(x => x.status === "recheck").length, 1);
});
test("a current confirmed lease books once and retries return the existing result", () => {
  const ledger = new AppointmentLedger();
  ledger.hold(hold);
  assert.deepEqual(ledger.confirm(confirm), { status: "booked", revision: 2, replay: false });
  assert.deepEqual(ledger.confirm({ ...confirm, nowMs: 9000 }), { status: "booked", revision: 2, replay: true });
  assert.equal(ledger.inspect(hold).revision, 2);
  assert.equal(ledger.confirm({ ...confirm, slot: "different-slot" }).reason, "operation_reused_for_different_request");
  assert.equal(ledger.confirm({ ...confirm, currentAuthorization: false }).reason, "authorization_required");
});
test("expiry, changed intent and another customer cannot commit an old lease", () => {
  for (const change of [{ nowMs: 2000 }, { currentTurn: 2 }, { customer: "another" },
    { leaseRevision: 0 }, { confirmed: false }, { currentAuthorization: false }]) {
    const ledger = new AppointmentLedger();
    ledger.hold(hold);
    assert.equal(ledger.confirm({ ...confirm, ...change }).status, "blocked");
  }
});
test("expired holds can be replaced only using the current revision; tenants remain independent", () => {
  const ledger = new AppointmentLedger();
  ledger.hold(hold);
  assert.equal(ledger.hold({ ...hold, nowMs: 2100, expiresMs: 3000 }).reason, "revision_changed");
  const renewed = ledger.hold({ ...hold, nowMs: 2100, expiresMs: 3000, expectedRevision: 1, leaseId: "demo-new" });
  assert.equal(renewed.revision, 2);
  assert.equal(ledger.confirm(confirm).status, "blocked");
  assert.equal(ledger.hold({ ...hold, tenant: "demo-other-tenant" }).status, "held");
});
test("invalid inputs fail explicitly and additional billable waiting is not omitted", () => {
  const ledger = new AppointmentLedger();
  assert.throws(() => ledger.hold({ ...hold, nowMs: NaN }), TypeError);
  assert.throws(() => ledger.hold({ ...hold, expiresMs: 1000 }), RangeError);
  assert.throws(() => ledger.confirm({ ...confirm, confirmed: "yes" }), TypeError);
  const input = { minutes: 10000, voiceRate: 0.1, runtimeRate: 0.02, heldCalls: 2000,
    extraHoldSeconds: 6, humanMinutes: 1200, humanRate: 0.5, fixed: 300 };
  const result = appointmentBudget(input);
  assert.equal(result.extraMinutes, 200);
  assert.equal(result.total, 2124);
  assert.throws(() => appointmentBudget({ ...input, voiceRate: undefined }), TypeError);
});
