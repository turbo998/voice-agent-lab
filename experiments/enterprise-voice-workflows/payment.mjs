function paymentText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function paymentInt(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
}
export function planVoicePayment(input) {
  if (!["collect", "report"].includes(input.phase)) throw new TypeError("Explicit collect/report phase required");
  if (typeof input.businessSnapshotVerified !== "boolean") throw new TypeError("Explicit business verification required");
  if (!input.businessSnapshotVerified) return { status: "verify_business_backend", maySayPaid: false };
  const invoice = input.invoice;
  for (const field of ["tenant", "id", "currency"]) paymentText(invoice[field], field);
  for (const field of ["amountMinor", "version"]) paymentInt(invoice[field], field);
  if (!/^[A-Z]{3}$/.test(invoice.currency) || invoice.amountMinor === 0) throw new TypeError("Positive invoice amount and explicit currency required");
  if (!["open", "paid", "cancelled"].includes(invoice.paymentStatus)) throw new TypeError("Explicit invoice payment state required");
  if (input.phase === "collect") {
    paymentInt(input.confirmedVersion, "confirmedVersion");
    if (typeof input.paymentRequested !== "boolean") throw new TypeError("Explicit current payment request required");
    if (!["none", "pending", "unknown", "completed"].includes(input.attemptState)) throw new TypeError("Invalid payment attempt state");
    if (input.attemptState !== "none") return { status: "reconcile_existing_attempt_no_new_charge", maySayPaid: false };
    if (invoice.paymentStatus !== "open" || !input.paymentRequested) return { status: "do_not_start_collection", maySayPaid: false };
    if (input.confirmedVersion !== invoice.version) return { status: "reconfirm_current_invoice", maySayPaid: false };
    if (!["hosted_checkout", "isolated_voice"].includes(input.collectionPath)) throw new TypeError("Explicit payment collection path required");
    if (input.collectionPath === "isolated_voice") {
      for (const field of ["assistantDetached", "transcriptionDetached", "recordingDetached", "analyticsDetached", "monitoringDetached"]) {
        if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicitly confirmed`);
        if (!input[field]) return { status: "do_not_collect_until_all_consumers_isolated", failedBoundary: field, maySayPaid: false };
      }
    }
    return { status: "collection_plan_only_not_a_charge", path: input.collectionPath, maySayPaid: false };
  }
  if (typeof input.ledgerVerified !== "boolean") throw new TypeError("Explicit payment-backend verification required");
  if (!input.ledgerVerified) return { status: "verify_backend_not_browser_redirect", maySayPaid: false };
  paymentText(input.expectedAttemptId, "expectedAttemptId");
  const ledger = input.ledger;
  for (const field of ["tenant", "invoiceId", "currency", "attemptId"]) paymentText(ledger[field], field);
  for (const field of ["amountMinor", "invoiceVersion"]) paymentInt(ledger[field], field);
  if (!["pending", "unknown", "failed", "tokenized", "authorized", "captured"].includes(ledger.status)) throw new TypeError("Invalid authoritative ledger state");
  if (ledger.tenant !== invoice.tenant || ledger.invoiceId !== invoice.id || ledger.currency !== invoice.currency
    || ledger.invoiceVersion !== invoice.version || ledger.attemptId !== input.expectedAttemptId) {
    return { status: "reconcile_scope_or_changed_invoice_no_new_charge", maySayPaid: false };
  }
  if (invoice.paymentStatus === "cancelled") return { status: "reconcile_cancelled_invoice_no_new_charge", maySayPaid: false };
  if (ledger.status === "tokenized") return { status: "payment_method_saved_not_paid", maySayPaid: false };
  if (ledger.amountMinor !== invoice.amountMinor) return { status: "reconcile_amount_no_new_charge", maySayPaid: false };
  if (ledger.status === "authorized") return { status: "authorized_not_captured", maySayPaid: false };
  if (ledger.status === "captured") return invoice.paymentStatus === "paid"
    ? { status: "invoice_paid_not_final_bank_settlement", maySayPaid: true, finalBankSettlementProven: false }
    : { status: "capture_received_await_invoice_reconciliation", maySayPaid: false };
  return { status: "reconcile_payment_no_automatic_retry", ledgerState: ledger.status, maySayPaid: false };
}
export function paymentBudget(input) {
  for (const field of ["minutes", "voiceRuntimeRate", "transactions", "grossPaymentUsd", "processorPercent",
    "processorFixed", "fixed", "humanMinutes", "humanRate"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  if (!Number.isSafeInteger(input.transactions) || input.processorPercent > 1) throw new TypeError("Integer transaction count and fractional processor percentage required");
  const total = input.minutes * input.voiceRuntimeRate + input.transactions * input.processorFixed
    + input.grossPaymentUsd * input.processorPercent + input.fixed + input.humanMinutes * input.humanRate;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
