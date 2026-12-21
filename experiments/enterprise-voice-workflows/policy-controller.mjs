function runScenario(id) {
  const doc = { id: "demo-policy", tenant: "demo-tenant", product: "demo-product", market: "demo-market",
    locale: "en", version: "v2", factKey: "return_days", normalizedValue: "30",
    effectiveFromMs: 1000, effectiveToMs: 2000, approved: true };
  const input = { tenant: doc.tenant, product: doc.product, market: doc.market, applicableVersion: "v2",
    permissionEpoch: "grant-v2", queryPermissionEpoch: "grant-v2", policyAsOfMs: 1500, currentTurn: 2, resultTurn: 2,
    queryPermissionFilteringVerified: true, authorizedDocIds: [doc.id], allowedSourceLocales: ["en"],
    requiredFacts: ["return_days"], documents: [doc] };
  if (id === "permissions") input.queryPermissionEpoch = "old";
  else if (id === "version") input.applicableVersion = "v3";
  else if (id === "market") doc.market = "other-market";
  else if (id === "conflict") {
    input.documents.push({ ...doc, id: "demo-conflict", normalizedValue: "14" });
    input.authorizedDocIds.push("demo-conflict");
  } else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, decision: selectPolicyEvidence(input), realSearchOrModelCalls: 0,
    warning: "Metadata model is not authentication, query security trimming or a production RAG implementation." };
}
function calculateCost(input) {
  return policyBudget({ minutes: input.minutes, voiceRuntimeRate: 0.12, queries: input.queries,
    queryRate: 0.003, indexFixed: 200, refreshCost: 50, humanMinutes: input.reviewMinutes, humanRate: 0.5 });
}
