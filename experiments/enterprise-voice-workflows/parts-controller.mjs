function runScenario(id) {
  const item = { tenant: "demo-tenant", id: "DEMO-PART-A", catalogVersion: "catalog-v2",
    currency: "USD", packSize: 10, unitPriceMinor: 125, availableBaseUnits: 200 };
  const input = { tenant: item.tenant, catalogVersion: item.catalogVersion, candidateSkuIds: [item.id], catalog: [item],
    requestCurrent: true, draftRevision: 4, quantity: 12, unit: "box", readbackAccepted: false, confirmationSnapshot: null };
  const readback = planPartsOrder(input);
  input.readbackAccepted = true;
  input.confirmationSnapshot = readback.draft;
  if (id === "ambiguous") input.candidateSkuIds.push("DEMO-PART-B");
  else if (id === "each") input.unit = "each";
  else if (id === "price") item.unitPriceMinor = 126;
  else if (id === "stock") item.availableBaseUnits = null;
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, originalReadback: readback.draft, decision: planPartsOrder(input), actualOrderSubmission: false };
}
function calculateCost(input) {
  return partsBudget({ minutes: input.minutes, readbacks: input.readbacks, readbackSeconds: 18, runtimeRate: 0.11,
    queries: 1000, queryRate: 0.002, reviewMinutes: input.reviewMinutes, humanRate: 0.5, fixed: 250 });
}
