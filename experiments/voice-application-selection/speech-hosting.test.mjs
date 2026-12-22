import assert from "node:assert/strict";
import test from "node:test";
import { speechHostingBudget, speechHostingInput } from "./speech-hosting.mjs";

test("peak planning and standby workers count even at low monthly utilization", () => {
  const r = speechHostingBudget(speechHostingInput);
  assert.equal(r.activeWorkers, 3);
  assert.equal(r.workers, 4);
  assert.ok(Math.abs(r.gpuCost - 3212) < 1e-8);
  assert.equal(r.ttsCharacters, 2400000);
  assert.equal(r.apiTotal, 948);
  assert.ok(Math.abs(r.selfTotal - 5632) < 1e-8);
  assert.ok(Math.abs(r.breakEvenMinutes - 215438.5964912281) < 1e-6);
  assert.equal(r.productionCapacityValidated, false);
  assert.equal(r.measuredSessionsPerWorker, null);
});

test("unquoted model licensing leaves full cost and break-even unresolved", () => {
  const r = speechHostingBudget({ ...speechHostingInput, licenseMonthly: null });
  assert.equal(r.selfTotal, null);
  assert.equal(r.breakEvenMinutes, null);
  assert.ok(r.selfKnownSubtotal > 0);
});

test("scheduled compute does not erase operations, storage or business costs", () => {
  const r = speechHostingBudget({ ...speechHostingInput, gpuHours: 176 });
  assert.ok(Math.abs(r.selfTotal - 3194.4) < 1e-8);
  assert.ok(r.selfTotal > r.gpuCost + 2000);
});

test("missing quotes, invalid utilization and fractional standby are explicit errors", () => {
  for (const mutation of [{ gpuHourly: undefined }, { utilization: 0 }, { planningSessionsPerWorker: 0 },
    { licenseMonthly: undefined }, { standbyWorkers: 0.5 }, { ttsActiveShare: 1.1 }]) {
    assert.throws(() => speechHostingBudget({ ...speechHostingInput, ...mutation }));
  }
  assert.equal(speechHostingBudget({ ...speechHostingInput, selfVariablePerMinute: 0.05 }).breakEvenMinutes, null);
});
