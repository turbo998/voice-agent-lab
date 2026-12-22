function count(value, name) {
  if (!Number.isInteger(value) || value < 0) throw new RangeError(`${name} must be a nonnegative integer`);
}

export function showroomBudget(input) {
  const { sessions, minutesPerSession, requestedAvatarSessions, admittedAvatarSessions,
    setupBillableMinutes, voiceMinuteRate, voiceDeliveryRate, avatarMinuteRate, videoDeliveryRate,
    operations, avatarIntegration, humanFallbackSessions, humanMinutesPerFallback, humanMinuteRate,
    peakConversations, peakAvatarRequests, readyAvatarSlots } = input;
  for (const [name, value] of Object.entries({ sessions, requestedAvatarSessions, admittedAvatarSessions,
    humanFallbackSessions, peakConversations, peakAvatarRequests, readyAvatarSlots })) count(value, name);
  for (const [name, value] of Object.entries({ minutesPerSession, setupBillableMinutes, voiceMinuteRate,
    voiceDeliveryRate, avatarMinuteRate, videoDeliveryRate, operations, avatarIntegration,
    humanMinutesPerFallback, humanMinuteRate })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (sessions === 0 || minutesPerSession === 0) throw new RangeError("a nonempty conversation workload is required");
  if (admittedAvatarSessions > requestedAvatarSessions || requestedAvatarSessions > sessions
    || humanFallbackSessions > sessions || peakAvatarRequests > peakConversations) {
    throw new RangeError("admissions and fallbacks must be within their parent workloads");
  }
  const conversationMinutes = sessions * minutesPerSession;
  const selectedAvatarMinutes = admittedAvatarSessions * (minutesPerSession + setupBillableMinutes);
  const alwaysAvatarMinutes = sessions * (minutesPerSession + setupBillableMinutes);
  const voiceCost = conversationMinutes * voiceMinuteRate;
  const voiceDeliveryCost = conversationMinutes * voiceDeliveryRate;
  const humanCost = humanFallbackSessions * humanMinutesPerFallback * humanMinuteRate;
  const voiceOnlyTotal = voiceCost + voiceDeliveryCost + humanCost + operations;
  const avatarIncrement = minutes => minutes * (avatarMinuteRate + videoDeliveryRate) + avatarIntegration;
  return {
    provenance: "synthetic", providerCalls: 0, measuredAudioLatencyMs: null, measuredVideoLatencyMs: null,
    conversationMinutes, selectedAvatarMinutes, alwaysAvatarMinutes, voiceCost, voiceDeliveryCost, humanCost,
    nonAvatarSessions: sessions - admittedAvatarSessions,
    deniedAvatarRequests: requestedAvatarSessions - admittedAvatarSessions,
    peakAvatarAdmissions: Math.min(peakAvatarRequests, readyAvatarSlots),
    peakAudioFallbacks: Math.max(0, peakAvatarRequests - readyAvatarSlots),
    voiceOnlyTotal, selectiveAvatarTotal: voiceOnlyTotal + avatarIncrement(selectedAvatarMinutes),
    alwaysAvatarTotal: voiceOnlyTotal + avatarIncrement(alwaysAvatarMinutes),
  };
}

export function selectPresentation({ avatarRequested, avatarAdmission, videoReady, audioReady, textReady }) {
  for (const [name, value] of Object.entries({ avatarRequested, videoReady, audioReady, textReady })) {
    if (typeof value !== "boolean") throw new TypeError(`${name} must be boolean`);
  }
  if (!["granted", "denied", "unknown"].includes(avatarAdmission)) throw new TypeError("explicit avatar admission is required");
  if (avatarRequested && avatarAdmission === "granted" && videoReady && audioReady) return "avatar";
  if (audioReady) return "voice";
  if (textReady) return "text";
  return "assistance-required";
}

export const showroomInput = {
  sessions: 2500, minutesPerSession: 4, requestedAvatarSessions: 1000, admittedAvatarSessions: 800,
  setupBillableMinutes: 0.25, voiceMinuteRate: 0.08, voiceDeliveryRate: 0.005,
  avatarMinuteRate: 0.20, videoDeliveryRate: 0.01, operations: 600, avatarIntegration: 200,
  humanFallbackSessions: 125, humanMinutesPerFallback: 6, humanMinuteRate: 0.5,
  peakConversations: 60, peakAvatarRequests: 30, readyAvatarSlots: 12,
};
