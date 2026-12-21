function runScenario(id) {
  const registry = new ContinuationRegistry();
  const record = { tenant: "demo-tenant", businessId: "demo-case", subject: "demo-account", owner: "demo-phone",
    operationId: "demo-original-op", expiresMs: 2000, epoch: 0, operationState: id === "ready" ? "none" : "unknown" };
  registry.register(record);
  const claim = { tenant: record.tenant, businessId: record.businessId, subject: record.subject,
    newOwner: "demo-web", expectedEpoch: 0, nowMs: 1500, currentAuthorization: true };
  if (id === "wrong-account") claim.subject = "demo-other-account";
  else if (id === "expired") claim.nowMs = 2000;
  else if (!["ready", "unknown", "race", "old-owner"].includes(id)) throw new Error("Unknown synthetic scenario");
  const result = registry.claim(claim);
  const write = { tenant: record.tenant, businessId: record.businessId, subject: record.subject,
    owner: id === "old-owner" ? "demo-phone" : "demo-web", epoch: id === "old-owner" ? 0 : 1,
    nowMs: 1500, currentAuthorization: true, currentConfirmation: true };
  return { claim: result, secondClaim: id === "race" ? registry.claim({ ...claim, newOwner: "demo-mobile" }) : "not requested",
    newWrite: registry.authorizeNewWrite(write), noMediaOrIdentityProviderCalls: true };
}
function calculateCost(input) {
  return continuationBudget({ minutes: input.minutes, voiceRate: 0.1, runtimeRate: 0.02,
    overlapMinutes: input.overlap, extraReads: input.reads, readRate: 0.001,
    humanMinutes: 1000, humanRate: 0.5, fixed: 300 });
}
