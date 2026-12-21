import assert from "node:assert/strict";
import test from "node:test";
import { planServiceCallback, callbackBudget } from "./callback.mjs";
const ready = { nowMs: Date.parse("2026-12-22T15:00:00Z"),
  notBeforeMs: Date.parse("2026-12-21T00:00:00Z"), notAfterMs: Date.parse("2026-12-23T00:00:00Z"),
  currentVersion: 1, requestedVersion: 1, attemptState: "none", customerRequested: true,
  contactPermissionCurrent: true, policyCheckCurrent: true, caseOpen: true, capacityAvailable: true,
  timezone: "America/New_York", days: [1,2,3,4,5], startMinute: 540, endMinute: 1020, excludedLocalDates: [] };
test("customer requests, current permission, case state and policy are checked before dispatch", () => {
  assert.equal(planServiceCallback(ready).action, "ready_for_guarded_dispatch_not_dialed");
  for (const change of [{ customerRequested: false }, { contactPermissionCurrent: false }, { caseOpen: false }]) {
    assert.equal(planServiceCallback({ ...ready, ...change }).action, "cancel_plan");
  }
  assert.equal(planServiceCallback({ ...ready, policyCheckCurrent: false }).action, "await_current_policy_review");
  assert.equal(planServiceCallback({ ...ready, currentVersion: 2 }).action, "discard_superseded_request");
  assert.equal(planServiceCallback({ ...ready, contactPermissionCurrent: false, attemptState: "unknown" }).action,
    "cancel_new_dispatch_and_reconcile_existing");
});
test("unknown or pending creation cannot be replaced by a second intended call", () => {
  for (const attemptState of ["pending", "unknown"]) {
    assert.equal(planServiceCallback({ ...ready, attemptState }).action, "reconcile_original_attempt");
  }
  assert.equal(planServiceCallback({ ...ready, attemptState: "completed" }).action, "report_existing_attempt");
});
test("UTC bounds, local hours, excluded dates and capacity are independent constraints", () => {
  assert.equal(planServiceCallback({ ...ready, nowMs: Date.parse("2026-12-22T02:00:00Z") }).action, "wait_for_approved_window");
  assert.equal(planServiceCallback({ ...ready, nowMs: ready.notAfterMs }).action, "request_new_customer_window");
  assert.equal(planServiceCallback({ ...ready, excludedLocalDates: ["2026-12-22"] }).action, "wait_for_approved_window");
  assert.equal(planServiceCallback({ ...ready, capacityAvailable: false }).action, "queue_without_dialing");
});
test("IANA daylight-saving conversion is not a fixed UTC offset", () => {
  const spring = { ...ready, days: [0], startMinute: 60, endMinute: 120,
    notBeforeMs: Date.parse("2026-03-08T00:00:00Z"), notAfterMs: Date.parse("2026-03-09T00:00:00Z") };
  assert.equal(planServiceCallback({ ...spring, nowMs: Date.parse("2026-03-08T06:30:00Z") }).local.minute, 90);
  const afterJump = planServiceCallback({ ...spring, nowMs: Date.parse("2026-03-08T07:30:00Z") });
  assert.equal(afterJump.local.minute, 210);
  assert.equal(afterJump.action, "wait_for_approved_window");
});
test("invalid inputs and missing cost components fail explicitly", () => {
  assert.throws(() => planServiceCallback({ ...ready, timezone: "not-a-zone" }), RangeError);
  assert.throws(() => planServiceCallback({ ...ready, contactPermissionCurrent: "yes" }), TypeError);
  assert.throws(() => planServiceCallback({ ...ready, startMinute: 1200, endMinute: 100 }), RangeError);
  assert.equal(callbackBudget({ inboundMinutes: 10000, callbackMinutes: 1000, voiceRuntimeRate: 0.12,
    callbackPhoneRate: 0.015, humanMinutes: 1000, humanRate: 0.5, fixed: 300, uncertainReserve: 50 }), 2185);
});
