import { duplexComponentBudget } from "./release-qualification.mjs";

export const avatarPublishedPlans = {
  essential: { monthlyUsd: 99, includedBaseCredits: 1100, bonusCreditsExcludedFromEstimate: 10, overageUsdPerCredit: 0.095 },
  business: { monthlyUsd: 475, includedBaseCredits: 6000, bonusCreditsExcludedFromEstimate: 10, overageUsdPerCredit: 0.09 },
};

export function multimodalDirectionsBudget(input) {
  const { speechBilledSeconds, cameraInputBilledSeconds, avatarBillableMinutes, avatarMode,
    avatarPlan, overageAuthorized } = input;
  for (const [name, value] of Object.entries({ speechBilledSeconds, cameraInputBilledSeconds, avatarBillableMinutes })) {
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`${name} requires nonnegative billed whole units`);
  }
  if (cameraInputBilledSeconds > speechBilledSeconds) throw new RangeError("camera input is part of the speech session");
  if (avatarMode !== "lite") throw new RangeError("this estimate covers the documented LITE video layer only");
  if (!["none", "quote-pending", ...Object.keys(avatarPublishedPlans)].includes(avatarPlan)
    || typeof overageAuthorized !== "boolean") throw new TypeError("explicit plan and overage authorization required");
  if (avatarPlan === "none" && avatarBillableMinutes > 0) throw new RangeError("positive avatar usage requires a plan or pending quote");
  const native = duplexComponentBudget({
    model: "gemini-live-duplex-1", surface: "live-interactions-v1beta", transport: "webrtc",
    audioOnlySeconds: speechBilledSeconds - cameraInputBilledSeconds, audioVideoSeconds: cameraInputBilledSeconds,
    standbySeconds: 0, uncachedThinkingInputTokens: null, cachedThinkingInputTokens: null, thinkingOutputTokens: null,
  });
  const avatarCredits = avatarBillableMinutes;
  let avatarBaseFeeUsd = null, avatarAccrualEstimateUsd = null, avatarCreditBudgetFunded = null, unfundedCredits = null;
  if (avatarPlan === "none") {
    avatarBaseFeeUsd = 0;
    avatarAccrualEstimateUsd = 0;
    avatarCreditBudgetFunded = true;
    unfundedCredits = 0;
  } else if (avatarPlan !== "quote-pending") {
    const plan = avatarPublishedPlans[avatarPlan];
    const overageCredits = Math.max(0, avatarCredits - plan.includedBaseCredits);
    avatarBaseFeeUsd = plan.monthlyUsd;
    avatarCreditBudgetFunded = overageCredits === 0 || overageAuthorized;
    unfundedCredits = avatarCreditBudgetFunded ? 0 : overageCredits;
    if (avatarCreditBudgetFunded) avatarAccrualEstimateUsd = plan.monthlyUsd + overageCredits * plan.overageUsdPerCredit;
  }
  return {
    provenance: "synthetic", providerCalls: 0, actualFramesCaptured: 0, native,
    plannedFramesAtDocumentedOneFps: cameraInputBilledSeconds,
    avatarCredits, avatarBaseFeeUsd, avatarAccrualEstimateUsd, avatarCreditBudgetFunded, unfundedCredits,
    knownComponentAccrualUsd: avatarAccrualEstimateUsd === null ? null : native.sessionCost + avatarAccrualEstimateUsd,
    actualInvoiceUsd: null, completeTcoUsd: null, integrationQualified: false, visualAccuracy: null, measuredLatencyMs: null,
    exclusions: ["thinking usage", "other platform/media charges", "operations", "taxes and invoice rounding"],
  };
}

export const multimodalDirectionsInputs = [
  { id: "voice-only", speechBilledSeconds: 600000, cameraInputBilledSeconds: 0, avatarBillableMinutes: 0,
    avatarMode: "lite", avatarPlan: "none", overageAuthorized: false },
  { id: "camera-without-avatar", speechBilledSeconds: 600000, cameraInputBilledSeconds: 120000, avatarBillableMinutes: 0,
    avatarMode: "lite", avatarPlan: "none", overageAuthorized: false },
  { id: "avatar-without-camera", speechBilledSeconds: 600000, cameraInputBilledSeconds: 0, avatarBillableMinutes: 4000,
    avatarMode: "lite", avatarPlan: "essential", overageAuthorized: true },
  { id: "camera-and-avatar", speechBilledSeconds: 600000, cameraInputBilledSeconds: 120000, avatarBillableMinutes: 4000,
    avatarMode: "lite", avatarPlan: "essential", overageAuthorized: true },
];
