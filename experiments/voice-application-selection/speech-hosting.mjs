export function speechHostingBudget(input) {
  const { minutes, ttsActiveShare, charactersPerTtsMinute, apiSttPerMinute, apiTtsPerMillionCharacters,
    apiOperations, commonCost, peakSessions, planningSessionsPerWorker, utilization, standbyWorkers,
    gpuHours, gpuHourly, selfOperations, storageMonthly, selfVariablePerMinute, licenseMonthly } = input;
  const required = { minutes, ttsActiveShare, charactersPerTtsMinute, apiSttPerMinute, apiTtsPerMillionCharacters,
    apiOperations, commonCost, peakSessions, planningSessionsPerWorker, utilization, standbyWorkers,
    gpuHours, gpuHourly, selfOperations, storageMonthly, selfVariablePerMinute };
  for (const [name, value] of Object.entries(required)) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (minutes === 0 || utilization === 0 || utilization > 1 || ttsActiveShare > 1
    || planningSessionsPerWorker === 0 || !Number.isSafeInteger(standbyWorkers)) {
    throw new RangeError("invalid workload, utilization or worker count");
  }
  if (licenseMonthly !== null && (!Number.isFinite(licenseMonthly) || licenseMonthly < 0)) {
    throw new RangeError("licenseMonthly must be an explicit nonnegative quote or null");
  }
  const activeWorkers = Math.ceil(peakSessions / (planningSessionsPerWorker * utilization));
  const workers = activeWorkers + standbyWorkers;
  const gpuCost = workers * gpuHours * gpuHourly;
  const ttsCharacters = minutes * ttsActiveShare * charactersPerTtsMinute;
  const apiVariablePerMinute = apiSttPerMinute + ttsActiveShare * charactersPerTtsMinute / 1e6 * apiTtsPerMillionCharacters;
  const apiTotal = minutes * apiVariablePerMinute + apiOperations + commonCost;
  const selfFixedWithoutLicense = gpuCost + selfOperations + storageMonthly + commonCost;
  const selfKnownSubtotal = selfFixedWithoutLicense + minutes * selfVariablePerMinute;
  const selfTotal = licenseMonthly === null ? null : selfKnownSubtotal + licenseMonthly;
  const variableAdvantage = apiVariablePerMinute - selfVariablePerMinute;
  const fixedDifference = licenseMonthly === null ? null
    : selfFixedWithoutLicense + licenseMonthly - (apiOperations + commonCost);
  return {
    provenance: "synthetic", providerCalls: 0, measuredSessionsPerWorker: null, measuredSpeechLatencyMs: null,
    productionCapacityValidated: false, actualGpuSku: null, actualGpuRetailPrice: null,
    activeWorkers, workers, gpuCost, ttsCharacters, apiVariablePerMinute, apiTotal,
    selfKnownSubtotal, selfTotal,
    breakEvenMinutes: fixedDifference === null || variableAdvantage <= 0 ? null
      : Math.max(0, fixedDifference / variableAdvantage),
  };
}

export const speechHostingInput = {
  minutes: 10000, ttsActiveShare: 0.4, charactersPerTtsMinute: 600,
  apiSttPerMinute: 0.02, apiTtsPerMillionCharacters: 20, apiOperations: 300, commonCost: 400,
  peakSessions: 40, planningSessionsPerWorker: 20, utilization: 0.7, standbyWorkers: 1,
  gpuHours: 730, gpuHourly: 1.10, selfOperations: 1800, storageMonthly: 200,
  selfVariablePerMinute: 0.002, licenseMonthly: 0,
};
