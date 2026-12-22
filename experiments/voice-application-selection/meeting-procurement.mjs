function amount(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  return value;
}

export function meetingProcurementBudget(input) {
  const { meetingMinutes, targetLanguages, speechActivityShare, charactersPerActiveMinute,
    userInterpretationMinutes, allowancePerUser, incrementalLicensePerUser, teamsOperations,
    sttPerMinute, translationPerMillionCharacters, ttsPerMillionCharacters,
    deliveryPerListenerMinute, cascadeOperations, nativeSessionPerMinute, nativeOperations,
    reviewMinutes, reviewPerMinute } = input;
  for (const [name, value] of Object.entries({ meetingMinutes, targetLanguages, speechActivityShare,
    charactersPerActiveMinute, allowancePerUser, incrementalLicensePerUser, teamsOperations,
    sttPerMinute, translationPerMillionCharacters, ttsPerMillionCharacters,
    deliveryPerListenerMinute, cascadeOperations, nativeSessionPerMinute, nativeOperations,
    reviewMinutes, reviewPerMinute })) amount(value, name);
  if (speechActivityShare > 1) throw new RangeError("speechActivityShare must be at most one");
  if (!Number.isInteger(targetLanguages) || targetLanguages < 1) throw new RangeError("targetLanguages must be a positive integer");
  if (!Array.isArray(userInterpretationMinutes) || userInterpretationMinutes.length === 0) {
    throw new RangeError("per-user interpretation usage is required");
  }
  userInterpretationMinutes.forEach((value, index) => amount(value, `userInterpretationMinutes[${index}]`));
  const listenerMinutes = userInterpretationMinutes.reduce((sum, value) => sum + value, 0);
  const aboveAllowanceMinutes = userInterpretationMinutes.reduce((sum, value) => sum + Math.max(0, value - allowancePerUser), 0);
  const activeSourceMinutes = meetingMinutes * speechActivityShare;
  const generatedTargetMinutes = activeSourceMinutes * targetLanguages;
  const translatedCharacters = generatedTargetMinutes * charactersPerActiveMinute;
  const nativeSessionMinutes = meetingMinutes * targetLanguages;
  const deliveryCost = listenerMinutes * deliveryPerListenerMinute;
  const reviewCost = reviewMinutes * reviewPerMinute;
  const teamsKnownSubtotal = userInterpretationMinutes.length * incrementalLicensePerUser + teamsOperations;
  const sttCost = meetingMinutes * sttPerMinute;
  const translationCost = translatedCharacters / 1e6 * translationPerMillionCharacters;
  const ttsCost = translatedCharacters / 1e6 * ttsPerMillionCharacters;
  const nativeSpeechCost = nativeSessionMinutes * nativeSessionPerMinute;
  return {
    provenance: "synthetic", providerCalls: 0, speechLatencyMs: null, translationQuality: null,
    listenerMinutes, aboveAllowanceMinutes, activeSourceMinutes, generatedTargetMinutes,
    translatedCharacters, nativeSessionMinutes,
    teamsSimultaneous: { knownSubtotal: teamsKnownSubtotal, total: aboveAllowanceMinutes > 0 ? null : teamsKnownSubtotal,
      eligibilityVerified: false, extraCapacityGuaranteed: false },
    teamsConsecutive: { total: null, creditConsumption: null, reason: "Separate usage-based Copilot Credits quote required" },
    cascade: { sttCost, translationCost, ttsCost, deliveryCost, reviewCost, operations: cascadeOperations,
      total: sttCost + translationCost + ttsCost + deliveryCost + reviewCost + cascadeOperations },
    native: { speechCost: nativeSpeechCost, deliveryCost, reviewCost, operations: nativeOperations,
      total: nativeSpeechCost + deliveryCost + reviewCost + nativeOperations },
  };
}

export const meetingProcurementInput = {
  meetingMinutes: 10000, targetLanguages: 3, speechActivityShare: 0.6, charactersPerActiveMinute: 600,
  userInterpretationMinutes: [1800, 200, ...Array(78).fill(1000)],
  allowancePerUser: 1200, incrementalLicensePerUser: 40, teamsOperations: 200,
  sttPerMinute: 0.02, translationPerMillionCharacters: 15, ttsPerMillionCharacters: 20,
  deliveryPerListenerMinute: 0.002, cascadeOperations: 800, nativeSessionPerMinute: 0.08,
  nativeOperations: 600, reviewMinutes: 1000, reviewPerMinute: 0.5,
};
