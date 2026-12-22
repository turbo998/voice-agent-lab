function nonnegative(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  return value;
}

export function augmentationBudget(input) {
  const { cases, initialAiMinutesPerCase, handoffShare, consultationMinutes, humanMinutesPerHandoff,
    aiStreamsDuringConsultation, phoneLegsDuringConsultation, phoneLegsAfterHandoff,
    phoneLegRate, humanMinuteRate, arrivalsPerHour, planningUtilization, paths } = input;
  for (const [name, value] of Object.entries({ cases, initialAiMinutesPerCase, handoffShare,
    consultationMinutes, humanMinutesPerHandoff, aiStreamsDuringConsultation,
    phoneLegsDuringConsultation, phoneLegsAfterHandoff, phoneLegRate, humanMinuteRate, arrivalsPerHour })) {
    nonnegative(value, name);
  }
  if (!Number.isInteger(cases) || cases === 0) throw new RangeError("cases must be a positive integer");
  if (handoffShare > 1) throw new RangeError("handoffShare must be at most one");
  if (!Number.isFinite(planningUtilization) || planningUtilization <= 0 || planningUtilization > 1) {
    throw new RangeError("planningUtilization must be in (0, 1]");
  }
  if (!Array.isArray(paths) || paths.length === 0) throw new RangeError("at least one cost path is required");
  const ids = new Set();
  for (const path of paths) {
    if (typeof path.id !== "string" || !path.id || ids.has(path.id)) throw new TypeError("cost path IDs must be unique");
    ids.add(path.id);
    for (const key of ["aiSessionMinuteRate", "operations", "migrationAllocation", "licenseOverlap"]) {
      nonnegative(path[key], `${path.id}.${key}`);
    }
  }
  const initialAiMinutes = cases * initialAiMinutesPerCase;
  const handoffs = cases * handoffShare;
  const consultationWallMinutes = handoffs * consultationMinutes;
  const aiSessionMinutes = initialAiMinutes + consultationWallMinutes * aiStreamsDuringConsultation;
  const humanTalkMinutes = handoffs * humanMinutesPerHandoff;
  const humanMinutes = humanTalkMinutes + consultationWallMinutes;
  const phoneLegMinutes = initialAiMinutes
    + consultationWallMinutes * phoneLegsDuringConsultation + humanTalkMinutes * phoneLegsAfterHandoff;
  const phoneCost = phoneLegMinutes * phoneLegRate;
  const humanCost = humanMinutes * humanMinuteRate;
  const meanAiSessions = arrivalsPerHour / 60 * aiSessionMinutes / cases;
  const meanBusyHumans = arrivalsPerHour / 60 * humanMinutes / cases;
  return {
    provenance: "synthetic", providerCalls: 0, firstMeaningfulAudioMs: null,
    initialAiMinutes, handoffs, consultationWallMinutes, aiSessionMinutes, humanTalkMinutes, humanMinutes,
    phoneLegMinutes, phoneCost, humanCost, meanAiSessions, meanBusyHumans,
    planningAiSlots: Math.ceil(meanAiSessions / planningUtilization),
    planningHumanSlots: Math.ceil(meanBusyHumans / planningUtilization),
    paths: paths.map(path => {
      const aiCost = aiSessionMinutes * path.aiSessionMinuteRate;
      const total = aiCost + phoneCost + humanCost + path.operations
        + path.migrationAllocation + path.licenseOverlap;
      return { id: path.id, aiCost, operations: path.operations, migrationAllocation: path.migrationAllocation,
        licenseOverlap: path.licenseOverlap, total,
        perInitialAiMinute: initialAiMinutes === 0 ? null : total / initialAiMinutes };
    }),
  };
}

export const brownfieldInput = {
  cases: 2500, initialAiMinutesPerCase: 4, handoffShare: 0.35,
  consultationMinutes: 0.75, humanMinutesPerHandoff: 6,
  aiStreamsDuringConsultation: 2, phoneLegsDuringConsultation: 2, phoneLegsAfterHandoff: 2,
  phoneLegRate: 0.015, humanMinuteRate: 0.5, arrivalsPerHour: 120, planningUtilization: 0.7,
  paths: [
    { id: "self-operated-overlay", aiSessionMinuteRate: 0.10, operations: 1500, migrationAllocation: 0, licenseOverlap: 0 },
    { id: "managed-overlay", aiSessionMinuteRate: 0.16, operations: 500, migrationAllocation: 0, licenseOverlap: 0 },
    { id: "replacement-transition", aiSessionMinuteRate: 0.14, operations: 800, migrationAllocation: 1800, licenseOverlap: 400 },
  ],
};
