import { duplexComponentBudget } from "./release-qualification.mjs";

export function deviceActivationBudget(input) {
  const { devices, operatingDays, operatingHoursPerDay, settledAudioSeconds, settledStandbySeconds,
    unsettledSessions, cloudUse, transport, activationAllocationPerDevice, deviceOperatingAllocationPerDevice,
    appRuntimePerBilledMinute, fleetOperations, supportAllocation } = input;
  for (const [name, value] of Object.entries({ devices, operatingDays, settledAudioSeconds,
    settledStandbySeconds, unsettledSessions })) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name} requires nonnegative whole units`);
  }
  for (const [name, value] of Object.entries({ operatingHoursPerDay, activationAllocationPerDevice,
    deviceOperatingAllocationPerDevice, appRuntimePerBilledMinute, fleetOperations, supportAllocation })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (devices === 0 || operatingDays === 0 || operatingHoursPerDay === 0 || operatingHoursPerDay > 24) {
    throw new RangeError("a positive fleet/window with at most 24 operating hours/day is required");
  }
  if (cloudUse !== "bounded-user-session") {
    throw new RangeError("the cited Gemini profile is not intended for always-on applications; do not extend this estimate to that purpose");
  }
  const nominalDeviceWindowMinutes = devices * operatingDays * operatingHoursPerDay * 60;
  const settledCloudMinutes = (settledAudioSeconds + settledStandbySeconds) / 60;
  if (!Number.isFinite(nominalDeviceWindowMinutes) || settledCloudMinutes > nominalDeviceWindowMinutes) {
    throw new RangeError("ledger exceeds the single-frontend-per-device planning envelope");
  }
  const native = duplexComponentBudget({
    model: "gemini-live-duplex-1", surface: "live-interactions-v1beta", transport,
    audioOnlySeconds: settledAudioSeconds, audioVideoSeconds: 0, standbySeconds: settledStandbySeconds,
    uncachedThinkingInputTokens: null, cachedThinkingInputTokens: null, thinkingOutputTokens: null,
  });
  const allocations = {
    activation: devices * activationAllocationPerDevice,
    deviceOperation: devices * deviceOperatingAllocationPerDevice,
    appRuntime: settledCloudMinutes * appRuntimePerBilledMinute,
    fleetOperations, support: supportAllocation,
  };
  const specifiedSubtotal = native.sessionCost + Object.values(allocations).reduce((sum, value) => sum + value, 0);
  if (!Number.isFinite(specifiedSubtotal)) throw new RangeError("budget exceeds supported numeric range");
  return {
    provenance: "synthetic", providerCalls: 0, actualDevicesTested: 0, actualWakeEvents: 0,
    nominalDeviceWindowMinutes, settledCloudMinutes,
    windowOutsideSettledCloudMinutes: nominalDeviceWindowMinutes - settledCloudMinutes,
    native, allocations, specifiedSubtotal,
    activationPathAssumption: "button-or-qualified-local-only",
    assumedCloudKeywordVerificationEnabled: false,
    sessionTimeLedgerFullySettled: unsettledSessions === 0,
    finalSessionTimeCostUsd: unsettledSessions === 0 ? native.sessionCost : null,
    actualLicenseQuoteUsd: null, completeTcoUsd: null, deviceIntegrationQualified: false,
    measuredWakeFalseAcceptRate: null, measuredDevicePower: null, measuredPeakConcurrency: null,
    warning: "Nominal window outside settled cloud usage is not proof of microphone-off, no local capture or no further unsettled billing.",
  };
}

export const deviceActivationInput = {
  devices: 1000, operatingDays: 30, operatingHoursPerDay: 8,
  settledAudioSeconds: 600000, settledStandbySeconds: 0, unsettledSessions: 0,
  cloudUse: "bounded-user-session", transport: "webrtc",
  activationAllocationPerDevice: 0.2, deviceOperatingAllocationPerDevice: 0.3,
  appRuntimePerBilledMinute: 0.01, fleetOperations: 500, supportAllocation: 200,
};
