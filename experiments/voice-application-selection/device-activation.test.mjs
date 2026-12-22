import assert from "node:assert/strict";
import test from "node:test";
import { deviceActivationBudget, deviceActivationInput } from "./device-activation.mjs";

test("device availability time is not automatically billed cloud session time", () => {
  const r = deviceActivationBudget(deviceActivationInput);
  assert.equal(r.nominalDeviceWindowMinutes, 14400000);
  assert.equal(r.settledCloudMinutes, 10000);
  assert.equal(r.windowOutsideSettledCloudMinutes, 14390000);
  assert.equal(r.native.sessionCost, 900);
  assert.equal(r.specifiedSubtotal, 2200);
  assert.equal(r.deviceIntegrationQualified, false);
  assert.equal(r.completeTcoUsd, null);
});

test("ordinary quiet cloud time and verified API standby have different component meters", () => {
  const quiet = deviceActivationBudget({ ...deviceActivationInput, settledAudioSeconds: 660000 });
  const standby = deviceActivationBudget({ ...deviceActivationInput, settledStandbySeconds: 60000 });
  assert.equal(quiet.native.sessionCost, 990);
  assert.equal(standby.native.sessionCost, 920);
  assert.equal(quiet.specifiedSubtotal, 2300);
  assert.equal(standby.specifiedSubtotal, 2230);
});

test("unconfirmed closes do not make the final session-time bill complete", () => {
  const r = deviceActivationBudget({ ...deviceActivationInput, unsettledSessions: 2 });
  assert.equal(r.native.sessionCost, 900);
  assert.equal(r.sessionTimeLedgerFullySettled, false);
  assert.equal(r.finalSessionTimeCostUsd, null);
});

test("more idle devices increase device allocations, not the same settled model ledger", () => {
  const base = deviceActivationBudget(deviceActivationInput);
  const more = deviceActivationBudget({ ...deviceActivationInput, devices: 2000 });
  assert.equal(more.native.sessionCost, base.native.sessionCost);
  assert.equal(more.allocations.activation, base.allocations.activation * 2);
  assert.equal(more.allocations.deviceOperation, base.allocations.deviceOperation * 2);
});

test("unsupported purposes, unsupported standby and missing allocations are explicit errors", () => {
  for (const mutation of [{ cloudUse: "always-on" }, { transport: "websocket", settledStandbySeconds: 60 },
    { operatingHoursPerDay: 25 }, { devices: 0 }, { activationAllocationPerDevice: undefined }]) {
    assert.throws(() => deviceActivationBudget({ ...deviceActivationInput, ...mutation }));
  }
});
