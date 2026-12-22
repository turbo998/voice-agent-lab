import assert from "node:assert/strict";
import test from "node:test";
import { meetingProcurementBudget, meetingProcurementInput } from "./meeting-procurement.mjs";

test("unused user allowances cannot cover another user's excess", () => {
  const result = meetingProcurementBudget(meetingProcurementInput);
  assert.equal(result.listenerMinutes, 80000);
  assert.equal(result.aboveAllowanceMinutes, 600);
  assert.ok(result.listenerMinutes < meetingProcurementInput.userInterpretationMinutes.length * 1200);
  assert.equal(result.teamsSimultaneous.knownSubtotal, 3400);
  assert.equal(result.teamsSimultaneous.total, null);
  assert.equal(result.teamsConsecutive.total, null);
});

test("language generation and listener delivery are different cost units", () => {
  const result = meetingProcurementBudget(meetingProcurementInput);
  assert.equal(result.generatedTargetMinutes, 18000);
  assert.equal(result.nativeSessionMinutes, 30000);
  assert.equal(result.translatedCharacters, 10800000);
  assert.equal(result.cascade.total, 2038);
  assert.equal(result.native.total, 3660);
  const moreListeners = meetingProcurementBudget({ ...meetingProcurementInput,
    userInterpretationMinutes: [...meetingProcurementInput.userInterpretationMinutes, 1000] });
  assert.equal(moreListeners.cascade.sttCost, result.cascade.sttCost);
  assert.equal(moreListeners.cascade.translationCost, result.cascade.translationCost);
  assert.equal(moreListeners.cascade.deliveryCost - result.cascade.deliveryCost, 2);
});

test("a known seat budget still does not establish entitlement or model quality", () => {
  const result = meetingProcurementBudget({ ...meetingProcurementInput, userInterpretationMinutes: [1200] });
  assert.equal(result.teamsSimultaneous.total, 240);
  assert.equal(result.teamsSimultaneous.eligibilityVerified, false);
  assert.equal(result.translationQuality, null);
  assert.equal(result.speechLatencyMs, null);
});

test("missing quotes, malformed usage and fractional language counts fail explicitly", () => {
  for (const mutation of [{ sttPerMinute: undefined }, { speechActivityShare: 1.1 },
    { targetLanguages: 1.5 }, { userInterpretationMinutes: [] }, { userInterpretationMinutes: [-1] }]) {
    assert.throws(() => meetingProcurementBudget({ ...meetingProcurementInput, ...mutation }));
  }
});
