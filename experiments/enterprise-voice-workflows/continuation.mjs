function resumeString(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function resumeInt(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
}
function resumeKey(tenant, businessId) {
  return JSON.stringify([tenant, businessId]);
}
export class ContinuationRegistry {
  #records = new Map();
  register(input) {
    for (const field of ["tenant", "businessId", "subject", "owner", "operationId"]) resumeString(input[field], field);
    for (const field of ["expiresMs", "epoch"]) resumeInt(input[field], field);
    if (!["none", "pending", "unknown", "committed"].includes(input.operationState)) throw new TypeError("Invalid operation state");
    const key = resumeKey(input.tenant, input.businessId);
    if (this.#records.has(key)) throw new Error("Business record already registered");
    this.#records.set(key, Object.fromEntries(["tenant", "businessId", "subject", "owner",
      "operationId", "expiresMs", "epoch", "operationState"].map(k => [k, input[k]])));
  }
  claim(input) {
    for (const field of ["tenant", "businessId", "subject", "newOwner"]) resumeString(input[field], field);
    for (const field of ["nowMs", "expectedEpoch"]) resumeInt(input[field], field);
    if (typeof input.currentAuthorization !== "boolean") throw new TypeError("currentAuthorization must be explicit");
    const state = this.#records.get(resumeKey(input.tenant, input.businessId));
    if (!input.currentAuthorization || !state || state.subject !== input.subject || input.nowMs >= state.expiresMs) {
      return { status: "unavailable", reason: "current_authorized_business_context_required" };
    }
    if (state.epoch !== input.expectedEpoch) return { status: "conflict", reason: "refresh_owner_epoch" };
    if (!Number.isSafeInteger(state.epoch + 1)) throw new RangeError("Epoch overflow");
    state.epoch++;
    state.owner = input.newOwner;
    return { status: "claimed", owner: state.owner, epoch: state.epoch,
      operationId: state.operationId, operationState: state.operationState,
      next: ["unknown", "pending"].includes(state.operationState) ? "reconcile_original_operation" : "review_current_business_state" };
  }
  authorizeNewWrite(input) {
    for (const field of ["tenant", "businessId", "subject", "owner"]) resumeString(input[field], field);
    for (const field of ["nowMs", "epoch"]) resumeInt(input[field], field);
    for (const field of ["currentAuthorization", "currentConfirmation"]) {
      if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicit`);
    }
    const state = this.#records.get(resumeKey(input.tenant, input.businessId));
    if (!state || !input.currentAuthorization || !input.currentConfirmation || state.subject !== input.subject
      || state.owner !== input.owner || state.epoch !== input.epoch || input.nowMs >= state.expiresMs) {
      return { allowed: false, reason: "current_owner_authority_and_confirmation_required" };
    }
    if (state.operationState !== "none") return { allowed: false, reason: "reconcile_or_report_original_operation" };
    return { allowed: true, reason: "ready_for_authoritative_business_validation" };
  }
}
export function continuationBudget(input) {
  for (const field of ["minutes", "voiceRate", "runtimeRate", "overlapMinutes", "extraReads", "readRate",
    "humanMinutes", "humanRate", "fixed"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = (input.minutes + input.overlapMinutes) * (input.voiceRate + input.runtimeRate)
    + input.extraReads * input.readRate + input.humanMinutes * input.humanRate + input.fixed;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
