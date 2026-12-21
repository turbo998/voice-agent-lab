function partsText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function partsInt(value, field, positive = false) {
  if (!Number.isSafeInteger(value) || value < (positive ? 1 : 0)) throw new TypeError(`${field} must be a ${positive ? "positive" : "nonnegative"} safe integer`);
}
export function planPartsOrder(input) {
  partsText(input.tenant, "tenant");
  partsText(input.catalogVersion, "catalogVersion");
  partsInt(input.draftRevision, "draftRevision");
  if (typeof input.requestCurrent !== "boolean" || typeof input.readbackAccepted !== "boolean") throw new TypeError("Explicit current request and readback state required");
  if (!Array.isArray(input.candidateSkuIds) || input.candidateSkuIds.some(id => typeof id !== "string" || !id.trim())) throw new TypeError("Explicit candidate SKU list required");
  if (!Array.isArray(input.catalog)) throw new TypeError("Explicit authoritative catalog required");
  const candidates = [...new Set(input.candidateSkuIds)];
  if (!input.requestCurrent) return { status: "discard_superseded_draft", orderSubmitted: false };
  if (candidates.length !== 1) return { status: "clarify_exact_catalog_item", candidateCount: candidates.length, orderSubmitted: false };
  const matching = input.catalog.filter(item => item.tenant === input.tenant && item.id === candidates[0]
    && item.catalogVersion === input.catalogVersion);
  if (matching.length !== 1) return { status: "verify_unique_current_catalog_record", orderSubmitted: false };
  const item = matching[0];
  for (const field of ["id", "currency"]) partsText(item[field], field);
  partsInt(item.packSize, "packSize", true);
  partsInt(item.unitPriceMinor, "unitPriceMinor");
  if (!/^[A-Z]{3}$/.test(item.currency)) throw new TypeError("Explicit catalog currency required");
  if (item.availableBaseUnits !== null) partsInt(item.availableBaseUnits, "availableBaseUnits");
  if (!["each", "box"].includes(input.unit)) return { status: "clarify_each_or_box", orderSubmitted: false };
  partsInt(input.quantity, "quantity", true);
  const baseUnits = input.quantity * (input.unit === "box" ? item.packSize : 1);
  const amountMinor = baseUnits * item.unitPriceMinor;
  if (!Number.isSafeInteger(baseUnits) || !Number.isSafeInteger(amountMinor)) throw new RangeError("Order quantity or amount overflow");
  const draft = { tenant: input.tenant, skuId: item.id, catalogVersion: input.catalogVersion, draftRevision: input.draftRevision,
    quantity: input.quantity, unit: input.unit, packSize: item.packSize, baseUnits, unitPriceMinor: item.unitPriceMinor,
    amountMinor, currency: item.currency };
  if (item.availableBaseUnits === null) return { status: "verify_inventory_not_zero_or_unlimited", draft, orderSubmitted: false };
  if (item.availableBaseUnits < baseUnits) return { status: "insufficient_current_inventory", draft, orderSubmitted: false };
  const confirmation = input.confirmationSnapshot;
  if (!input.readbackAccepted || !confirmation || Object.entries(draft).some(([field, value]) => confirmation[field] !== value)) {
    return { status: "read_back_exact_current_business_draft", draft, orderSubmitted: false };
  }
  return { status: "ready_for_authoritative_order_api_not_submitted", draft, orderSubmitted: false };
}
export function partsBudget(input) {
  for (const field of ["minutes", "readbacks", "readbackSeconds", "runtimeRate", "queries", "queryRate",
    "reviewMinutes", "humanRate", "fixed"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  if (!Number.isSafeInteger(input.readbacks) || !Number.isSafeInteger(input.queries)) throw new TypeError("Integer readback/query counts required");
  const total = (input.minutes + input.readbacks * input.readbackSeconds / 60) * input.runtimeRate
    + input.queries * input.queryRate + input.reviewMinutes * input.humanRate + input.fixed;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
