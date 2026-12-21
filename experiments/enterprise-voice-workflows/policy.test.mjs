import assert from "node:assert/strict";
import test from "node:test";
import { selectPolicyEvidence, policyBudget } from "./policy.mjs";
const doc = { id: "demo-policy", tenant: "demo-tenant", product: "demo-product", market: "demo-market",
  locale: "en", version: "v2", factKey: "return_days", normalizedValue: "30",
  effectiveFromMs: 1000, effectiveToMs: 2000, approved: true };
const input = { tenant: doc.tenant, product: doc.product, market: doc.market, applicableVersion: "v2",
  permissionEpoch: "grant-v2", queryPermissionEpoch: "grant-v2", policyAsOfMs: 1500, currentTurn: 2, resultTurn: 2,
  queryPermissionFilteringVerified: true, authorizedDocIds: [doc.id], allowedSourceLocales: ["en"],
  requiredFacts: ["return_days"], documents: [doc] };
test("ranking or a citation cannot replace current query permissions and business policy scope", () => {
  const ready = selectPolicyEvidence(input);
  assert.equal(ready.facts[0].value, "30");
  assert.deepEqual(ready.citations, [doc.id]);
  assert.equal(selectPolicyEvidence({ ...input, queryPermissionFilteringVerified: false }).facts.length, 0);
  assert.equal(selectPolicyEvidence({ ...input, queryPermissionEpoch: "old" }).status, "requery_with_current_permissions_before_model");
  for (const change of [{ market: "other" }, { tenant: "other" }, { product: "other" },
    { version: "v1" }, { locale: "unapproved" }, { approved: false }, { effectiveToMs: 1500 }]) {
    assert.equal(selectPolicyEvidence({ ...input, documents: [{ ...doc, ...change }] }).status, "insufficient_current_evidence");
  }
});
test("applicable version and corrections invalidate cached answers; applicability is not always latest publication", () => {
  assert.equal(selectPolicyEvidence({ ...input, applicableVersion: "v3" }).status, "insufficient_current_evidence");
  assert.equal(selectPolicyEvidence({ ...input, currentTurn: 3 }).status, "discard_obsolete_answer_plan");
  assert.equal(selectPolicyEvidence({ ...input, authorizedDocIds: [] }).facts.length, 0);
  assert.equal(selectPolicyEvidence({ ...input, policyAsOfMs: 1999 }).facts[0].value, "30");
  assert.equal(selectPolicyEvidence({ ...input, policyAsOfMs: 2000 }).status, "insufficient_current_evidence");
});
test("conflicting approved current facts require review, not top-one selection", () => {
  const other = { ...doc, id: "demo-policy-other", normalizedValue: "14" };
  const result = selectPolicyEvidence({ ...input, authorizedDocIds: [doc.id, other.id], documents: [doc, other] });
  assert.equal(result.status, "conflicting_current_evidence_requires_review");
  assert.deepEqual(result.citations, []);
  const agreement = selectPolicyEvidence({ ...input, authorizedDocIds: [doc.id, other.id],
    documents: [doc, { ...other, normalizedValue: "30" }] });
  assert.equal(agreement.facts.length, 1);
  assert.equal(agreement.citations.length, 2);
});
test("missing and malformed metadata/cost are explicit and cannot default to a favorable answer", () => {
  assert.equal(selectPolicyEvidence({ ...input, documents: [] }).status, "insufficient_current_evidence");
  assert.throws(() => selectPolicyEvidence({ ...input, allowedSourceLocales: [] }), TypeError);
  assert.throws(() => selectPolicyEvidence({ ...input, documents: [{ ...doc, effectiveToMs: NaN }] }), TypeError);
  assert.equal(policyBudget({ minutes: 10000, voiceRuntimeRate: 0.12, queries: 5000,
    queryRate: 0.003, indexFixed: 200, refreshCost: 50, humanMinutes: 500, humanRate: 0.5 }), 1715);
});
