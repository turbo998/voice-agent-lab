import assert from "node:assert/strict";
import test from "node:test";
import { SessionUsageLedger, kioskBudget } from "./lifecycle.mjs";
const rates = { audioOnly: 0.1, inputVideo: 0.14, standby: 0.02 };
const event = { sessionId: "demo-session", sequence: 1, audioOnlySeconds: 80, inputVideoSeconds: 20,
  standbySeconds: 0, totalSeconds: 100, lifecycle: "active", finalUsage: false };
const ledger = () => new SessionUsageLedger("demo-session", rates);
test("cumulative usage replaces totals instead of double-charging duplicated events", () => {
  const x = ledger();
  const first = x.accept(event);
  assert.equal(first.releaseReservation, false);
  const duplicate = x.accept(event);
  assert.equal(duplicate.status, "duplicate_ignored");
  assert.equal(duplicate.accruedCost, first.accruedCost);
  const final = x.accept({ ...event, sequence: 2, audioOnlySeconds: 180, inputVideoSeconds: 30,
    standbySeconds: 90, totalSeconds: 300, lifecycle: "ended", finalUsage: true });
  assert.ok(Math.abs(final.accruedCost - 0.4) < 1e-12);
  assert.equal(final.releaseReservation, true);
  assert.equal(x.accept(event).status, "ignored_stale");
});
test("stopped media or unknown close is not complete settlement; final usage is separate", () => {
  const x = ledger();
  assert.equal(x.summary().accruedCost, null);
  assert.equal(x.accept({ ...event, lifecycle: "unknown" }).releaseReservation, false);
  assert.equal(x.accept({ ...event, sequence: 2, lifecycle: "ended" }).releaseReservation, false);
  assert.equal(x.accept({ ...event, sequence: 3, lifecycle: "ended", finalUsage: true }).releaseReservation, true);
  assert.throws(() => x.accept({ ...event, sequence: 4 }), Error);
});
test("inconsistent units, decreasing counters, another session and conflicting duplicates fail", () => {
  const x = ledger();
  x.accept(event);
  for (const change of [{ totalSeconds: 101 }, { sequence: 2, totalSeconds: 99, audioOnlySeconds: 79 },
    { sessionId: "other" }, { inputVideoSeconds: 19, audioOnlySeconds: 81 }, { sequence: NaN }]) {
    assert.throws(() => x.accept({ ...event, ...change }));
  }
  assert.throws(() => x.accept({ ...event, sequence: 2, finalUsage: true }), Error);
  const extreme = new SessionUsageLedger("demo-session", { audioOnly: 1e308, inputVideo: 0.1, standby: 0.1 });
  assert.throws(() => extreme.accept(event), RangeError);
  assert.equal(extreme.summary().accruedCost, null);
});
test("kiosk budget separates assumed voice standby, avatar and backend charges", () => {
  const input = { activeMinutes: 7000, standbyMinutes: 3000, activeRate: 0.1, standbyRate: 0.02,
    avatarMinutes: 4000, avatarRate: 0.12, backendCost: 150, operationsCost: 200, humanCost: 500, fixed: 300 };
  assert.equal(kioskBudget(input), 2390);
  assert.throws(() => kioskBudget({ ...input, standbyRate: undefined }), TypeError);
  assert.throws(() => kioskBudget({ ...input, avatarMinutes: 10001 }), RangeError);
});
