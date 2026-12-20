export function evaluateReceipt(input) {
  const requiredStrings = ["tenant", "session", "destination", "receiptTenant", "receiptSession",
    "receiptDestination"];
  for (const key of requiredStrings) {
    if (typeof input[key] !== "string" || input[key].length === 0) {
      throw new TypeError(`${key} must be a nonempty string`);
    }
  }
  for (const key of ["version", "receiptVersion", "nowMs", "expiresMs"]) {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0) {
      throw new TypeError(`${key} must be a nonnegative safe integer`);
    }
  }
  for (const key of ["authenticatedReader", "desktopAcknowledged", "mediaConnected", "ownerAccepted"]) {
    if (typeof input[key] !== "boolean") throw new TypeError(`${key} must be boolean`);
  }
  const checks = {
    tenant: input.tenant === input.receiptTenant,
    session: input.session === input.receiptSession,
    destination: input.destination === input.receiptDestination,
    version: input.version === input.receiptVersion,
    unexpired: input.nowMs < input.expiresMs,
    authenticated: input.authenticatedReader,
    desktop: input.desktopAcknowledged,
    media: input.mediaConnected,
    owner: input.ownerAccepted,
  };
  const failedChecks = Object.entries(checks).filter(([, passed]) => !passed).map(([key]) => key);
  return { releaseAiLeg: failedChecks.length === 0, failedChecks, checks,
    action: failedChecks.length === 0 ? "handoff_ready" : "retain_or_recover" };
}

export function estimateCost(input) {
  for (const [key, value] of Object.entries(input)) {
    if (!Number.isFinite(value) || value < 0) throw new TypeError(`${key} must be finite and nonnegative`);
  }
  const { minutes, nativeRate, cascadeRate, nativeShare, channelRate, operationsRate,
    fixedCost, humanMinutes, humanRate } = input;
  if (nativeShare > 1) throw new RangeError("nativeShare must be between zero and one");
  const required = [minutes, nativeRate, cascadeRate, nativeShare, channelRate, operationsRate,
    fixedCost, humanMinutes, humanRate];
  if (required.some(value => value === undefined)) throw new TypeError("All cost inputs are required");
  const voiceRate = nativeRate * nativeShare + cascadeRate * (1 - nativeShare);
  const aiAndPlatform = minutes * (voiceRate + channelRate + operationsRate) + fixedCost;
  const human = humanMinutes * humanRate;
  const result = { voiceRate, aiAndPlatform, human, total: aiAndPlatform + human };
  if (!Object.values(result).every(Number.isFinite)) throw new RangeError("Cost exceeds numeric range");
  return result;
}
