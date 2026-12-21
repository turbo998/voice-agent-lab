function runScenario(id) {
  const invoice = { tenant: "demo-tenant", id: "demo-invoice", currency: "USD", amountMinor: 2000, version: 2, paymentStatus: "paid" };
  const input = { phase: "report", businessSnapshotVerified: true, invoice, ledgerVerified: true, expectedAttemptId: "demo-attempt",
    ledger: { tenant: invoice.tenant, invoiceId: invoice.id, currency: invoice.currency, amountMinor: 2000,
      invoiceVersion: 2, attemptId: "demo-attempt", status: "captured" } };
  if (id === "isolation") Object.assign(input, { phase: "collect", invoice: { ...invoice, paymentStatus: "open" },
    confirmedVersion: 2, paymentRequested: true, attemptState: "none", collectionPath: "isolated_voice",
    assistantDetached: false, transcriptionDetached: true, recordingDetached: true, analyticsDetached: true, monitoringDetached: true });
  else if (id === "tokenized") Object.assign(input.ledger, { status: "tokenized", amountMinor: 0 });
  else if (id === "unknown") input.ledger.status = "unknown";
  else if (id === "changed") input.invoice.version = 3;
  else if (id !== "ready") throw new Error("Unknown synthetic scenario");
  return { input, decision: planVoicePayment(input), actualCollectionOrCharge: false };
}
function calculateCost(input) {
  return paymentBudget({ minutes: input.minutes, voiceRuntimeRate: 0.12, transactions: input.transactions,
    grossPaymentUsd: input.grossUsd, processorPercent: 0.02, processorFixed: 0.1, fixed: 300, humanMinutes: 500, humanRate: 0.5 });
}
