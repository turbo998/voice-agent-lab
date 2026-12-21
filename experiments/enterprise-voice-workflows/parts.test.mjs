import assert from "node:assert/strict";
import test from "node:test";
import { planPartsOrder, partsBudget } from "./parts.mjs";
const item = { tenant: "demo-tenant", id: "DEMO-PART-A", catalogVersion: "catalog-v2",
  currency: "USD", packSize: 10, unitPriceMinor: 125, availableBaseUnits: 200 };
const input = { tenant: item.tenant, catalogVersion: item.catalogVersion, candidateSkuIds: [item.id],
  catalog: [item], requestCurrent: true, draftRevision: 4, quantity: 12, unit: "box", readbackAccepted: false, confirmationSnapshot: null };
test("vocabulary hints do not resolve multiple catalog candidates or silently select the first", () => {
  assert.equal(planPartsOrder({ ...input, candidateSkuIds: [item.id, "DEMO-PART-B"] }).status, "clarify_exact_catalog_item");
  assert.equal(planPartsOrder({ ...input, candidateSkuIds: [] }).status, "clarify_exact_catalog_item");
  assert.equal(planPartsOrder({ ...input, catalog: [item, item] }).status, "verify_unique_current_catalog_record");
  assert.equal(planPartsOrder({ ...input, tenant: "other" }).status, "verify_unique_current_catalog_record");
});
test("twelve boxes and twelve each are distinct canonical business drafts", () => {
  const boxes = planPartsOrder(input);
  assert.equal(boxes.draft.baseUnits, 120);
  assert.equal(boxes.draft.amountMinor, 15000);
  const each = planPartsOrder({ ...input, unit: "each" });
  assert.equal(each.draft.baseUnits, 12);
  assert.equal(each.draft.amountMinor, 1500);
  assert.equal(planPartsOrder({ ...input, unit: "pack" }).status, "clarify_each_or_box");
});
test("confirmation binds every business field and revision, not the next conversational turn", () => {
  const confirmationSnapshot = planPartsOrder(input).draft;
  const confirmed = { ...input, readbackAccepted: true, confirmationSnapshot };
  assert.equal(planPartsOrder(confirmed).status, "ready_for_authoritative_order_api_not_submitted");
  for (const change of [{ draftRevision: 5 }, { quantity: 13 }, { unit: "each" }]) {
    assert.equal(planPartsOrder({ ...confirmed, ...change }).status, "read_back_exact_current_business_draft");
  }
  assert.equal(planPartsOrder({ ...confirmed, catalog: [{ ...item, unitPriceMinor: 126 }] }).status, "read_back_exact_current_business_draft");
  assert.equal(planPartsOrder({ ...confirmed, requestCurrent: false }).status, "discard_superseded_draft");
});
test("unknown stock is neither zero nor unlimited; arithmetic cannot silently round", () => {
  assert.equal(planPartsOrder({ ...input, catalog: [{ ...item, availableBaseUnits: null }] }).status, "verify_inventory_not_zero_or_unlimited");
  assert.equal(planPartsOrder({ ...input, catalog: [{ ...item, availableBaseUnits: 119 }] }).status, "insufficient_current_inventory");
  assert.throws(() => planPartsOrder({ ...input, quantity: 1.5 }), TypeError);
  assert.throws(() => planPartsOrder({ ...input, quantity: Number.MAX_SAFE_INTEGER }), RangeError);
  assert.equal(partsBudget({ minutes: 10000, readbacks: 2000, readbackSeconds: 18, runtimeRate: 0.11,
    queries: 1000, queryRate: 0.002, reviewMinutes: 400, humanRate: 0.5, fixed: 250 }), 1618);
});
