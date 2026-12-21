import assert from "node:assert/strict";
import test from "node:test";
import { planVoicePayment, paymentBudget } from "./payment.mjs";
const invoice = { tenant: "demo-tenant", id: "demo-invoice", currency: "USD", amountMinor: 2000, version: 2, paymentStatus: "open" };
const collect = { phase: "collect", businessSnapshotVerified: true, invoice, confirmedVersion: 2,
  paymentRequested: true, attemptState: "none", collectionPath: "isolated_voice", assistantDetached: true,
  transcriptionDetached: true, recordingDetached: true, analyticsDetached: true, monitoringDetached: true };
const ledger = { tenant: invoice.tenant, invoiceId: invoice.id, currency: invoice.currency,
  amountMinor: invoice.amountMinor, invoiceVersion: invoice.version, attemptId: "demo-attempt", status: "captured" };
const report = { phase: "report", businessSnapshotVerified: true, invoice, ledgerVerified: true, ledger, expectedAttemptId: ledger.attemptId };
test("pausing a recording alone does not isolate a voice-payment collection path", () => {
  assert.equal(planVoicePayment(collect).status, "collection_plan_only_not_a_charge");
  for (const field of ["assistantDetached", "transcriptionDetached", "recordingDetached", "analyticsDetached", "monitoringDetached"]) {
    assert.equal(planVoicePayment({ ...collect, [field]: false }).status, "do_not_collect_until_all_consumers_isolated");
  }
  assert.equal(planVoicePayment({ ...collect, collectionPath: "hosted_checkout", assistantDetached: false }).maySayPaid, false);
});
test("current confirmation and the original uncertain attempt are checked before a new collection", () => {
  assert.equal(planVoicePayment({ ...collect, confirmedVersion: 1 }).status, "reconfirm_current_invoice");
  assert.equal(planVoicePayment({ ...collect, attemptState: "unknown", paymentRequested: false }).status, "reconcile_existing_attempt_no_new_charge");
  assert.equal(planVoicePayment({ ...collect, invoice: { ...invoice, paymentStatus: "paid" } }).status, "do_not_start_collection");
});
test("redirects, tokenization, authorization and capture are not interchangeable payment outcomes", () => {
  assert.equal(planVoicePayment({ ...report, ledgerVerified: false }).status, "verify_backend_not_browser_redirect");
  assert.equal(planVoicePayment({ ...report, ledger: { ...ledger, status: "tokenized", amountMinor: 0 } }).status, "payment_method_saved_not_paid");
  assert.equal(planVoicePayment({ ...report, ledger: { ...ledger, status: "authorized" } }).status, "authorized_not_captured");
  assert.equal(planVoicePayment(report).status, "capture_received_await_invoice_reconciliation");
  const paid = planVoicePayment({ ...report, invoice: { ...invoice, paymentStatus: "paid" } });
  assert.equal(paid.maySayPaid, true);
  assert.equal(paid.finalBankSettlementProven, false);
});
test("changed invoice, scope, amount, attempt and unknown states reconcile without another charge", () => {
  for (const change of [{ tenant: "other" }, { invoiceId: "other" }, { currency: "EUR" },
    { invoiceVersion: 1 }, { attemptId: "other" }, { amountMinor: 1999 }, { status: "unknown" }]) {
    const result = planVoicePayment({ ...report, ledger: { ...ledger, ...change } });
    assert.equal(result.maySayPaid, false);
    assert.match(result.status, /reconcile/);
  }
  assert.equal(planVoicePayment({ ...report, invoice: { ...invoice, paymentStatus: "cancelled" } }).maySayPaid, false);
});
test("malformed money and incomplete boundaries fail explicitly; processor volume is not itself a cost", () => {
  assert.throws(() => planVoicePayment({ ...collect, invoice: { ...invoice, amountMinor: 2.5 } }), TypeError);
  assert.throws(() => planVoicePayment({ ...collect, analyticsDetached: undefined }), TypeError);
  assert.equal(paymentBudget({ minutes: 10000, voiceRuntimeRate: 0.12, transactions: 2000, grossPaymentUsd: 40000,
    processorPercent: 0.02, processorFixed: 0.1, fixed: 300, humanMinutes: 500, humanRate: 0.5 }), 2750);
  assert.throws(() => paymentBudget({ minutes: NaN }), TypeError);
});
