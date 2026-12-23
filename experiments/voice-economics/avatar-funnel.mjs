export function avatarScenario(input) {
  const { visits, engagement, conversationMinutes, extraActiveMinutes, voiceRate, avatarRate,
    voiceFixed, avatarFixed, baselineConversion, avatarConversion, contributionPerOrder } = input;
  for (const [key, value] of Object.entries({ visits, engagement, conversationMinutes, extraActiveMinutes,
    voiceRate, avatarRate, voiceFixed, avatarFixed, baselineConversion, avatarConversion, contributionPerOrder })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${key} must be finite and nonnegative`);
  }
  if (visits === 0 || conversationMinutes === 0) throw new RangeError("positive visits and duration required");
  if ([engagement, baselineConversion, avatarConversion].some(value => value > 1)) throw new RangeError("rates must be <= 1");
  const sessions = visits * engagement;
  const customerMinutes = sessions * conversationMinutes;
  const avatarActiveMinutes = customerMinutes + sessions * extraActiveMinutes;
  const voiceCost = customerMinutes * voiceRate + voiceFixed;
  const avatarCost = customerMinutes * voiceRate + avatarActiveMinutes * avatarRate + avatarFixed;
  const additionalCost = avatarCost - voiceCost;
  const additionalContribution = visits * (avatarConversion - baselineConversion) * contributionPerOrder;
  const result = { sessions, customerMinutes, avatarActiveMinutes, voiceCost, avatarCost, additionalCost,
    additionalContribution, netAdditionalContribution: additionalContribution - additionalCost,
    breakEvenAbsoluteUplift: contributionPerOrder === 0 ? null : additionalCost / (visits * contributionPerOrder),
    voicePer10000CustomerMinutes: customerMinutes === 0 ? null : voiceCost / customerMinutes * 10000,
    avatarPer10000CustomerMinutes: customerMinutes === 0 ? null : avatarCost / customerMinutes * 10000 };
  if (Object.values(result).some(value => value !== null && !Number.isFinite(value))) throw new RangeError("scenario overflow");
  return result;
}
