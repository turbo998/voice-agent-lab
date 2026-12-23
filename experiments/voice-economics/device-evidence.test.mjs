import assert from "node:assert/strict";
import test from "node:test";
import { assessDeviceReport } from "./device-evidence.mjs";

const now = Date.parse("2026-12-24T02:20:00+08:00");
const scope = { deviceId: "demo-display", configurationId: "display-fw2", approvedConfigurations: ["display-fw2"] };
const report = { deviceId: scope.deviceId, configurationId: scope.configurationId,
  property: "notificationsEnabled", source: "reported", value: true,
  observedAtMs: now - 60000, receivedAtMs: now - 1000, observationClockTrusted: true };

test("desired acceptance never becomes a device confirmation", () => {
  assert.equal(assessDeviceReport(scope, { ...report, source: "desired" }, now, 120).status, "requested_not_reported");
  const r = assessDeviceReport(scope, report, now, 120);
  assert.equal(r.status, "recent_report");
  assert.equal(r.value, true);
  assert.equal(assessDeviceReport(scope, { ...report, value: false }, now, 120).value, false);
});

test("a fresh cloud receipt cannot refresh an old or unverifiable observation", () => {
  const stale = assessDeviceReport(scope, { ...report, observedAtMs: now - 3600000, receivedAtMs: now }, now, 120);
  assert.equal(stale.reason, "observation_stale");
  assert.equal(stale.value, null);
  assert.equal(assessDeviceReport(scope, { ...report, observedAtMs: null }, now, 120).reason, "observation_time_missing");
  assert.equal(assessDeviceReport(scope, { ...report, observationClockTrusted: false }, now, 120).reason, "observation_clock_untrusted");
  assert.equal(assessDeviceReport(scope, { ...report, receivedAtMs: now + 1 }, now, 120).reason, "clock_inconsistent");
  assert.equal(assessDeviceReport(scope, { ...report, observedAtMs: now - 120000 }, now, 120).status, "recent_report");
  assert.equal(assessDeviceReport(scope, { ...report, observedAtMs: now - 120001 }, now, 120).reason, "observation_stale");
});

test("the authorized device and current supported configuration remain bound", () => {
  assert.throws(() => assessDeviceReport(scope, { ...report, deviceId: "other-device" }, now, 120), /scope/);
  assert.equal(assessDeviceReport(scope, { ...report, configurationId: "display-fw1" }, now, 120).reason, "configuration_not_verified");
  assert.equal(assessDeviceReport({ ...scope, approvedConfigurations: [] }, report, now, 120).value, null);
  assert.throws(() => assessDeviceReport(scope, report, now, -1), /freshness/);
});
