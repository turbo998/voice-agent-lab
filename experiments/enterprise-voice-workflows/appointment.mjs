function text(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) {
    throw new TypeError(`${field} must be a nonempty string of at most 200 characters`);
  }
}
function integer(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
}
function identity(input) {
  for (const field of ["tenant", "slot", "customer"]) text(input[field], field);
}
function key(input) {
  return JSON.stringify([input.tenant, input.slot]);
}

export class AppointmentLedger {
  #slots = new Map();
  #operations = new Map();

  inspect(input) {
    identity(input);
    const state = this.#slots.get(key(input));
    return state ? { ...state } : { revision: 0, status: "available" };
  }

  hold(input) {
    identity(input);
    for (const field of ["nowMs", "expiresMs", "expectedRevision", "turn"]) integer(input[field], field);
    text(input.leaseId, "leaseId");
    if (input.expiresMs <= input.nowMs) throw new RangeError("Lease must expire in the future");
    const state = this.inspect(input);
    if (state.revision !== input.expectedRevision) return { status: "recheck", reason: "revision_changed" };
    if (state.status === "booked" || (state.status === "held" && state.expiresMs > input.nowMs)) {
      return { status: "unavailable", reason: "slot_not_available" };
    }
    if (!Number.isSafeInteger(state.revision + 1)) throw new RangeError("Revision exceeds numeric range");
    const held = { revision: state.revision + 1, status: "held", customer: input.customer,
      leaseId: input.leaseId, expiresMs: input.expiresMs, turn: input.turn };
    this.#slots.set(key(input), held);
    return { ...held };
  }

  confirm(input) {
    identity(input);
    for (const field of ["nowMs", "currentTurn", "leaseRevision"]) integer(input[field], field);
    for (const field of ["leaseId", "operationId"]) text(input[field], field);
    if (typeof input.currentAuthorization !== "boolean" || typeof input.confirmed !== "boolean") {
      throw new TypeError("Authorization and confirmation must be explicit booleans");
    }
    const operationKey = JSON.stringify([input.tenant, input.operationId]);
    const fingerprint = JSON.stringify([input.slot, input.customer, input.leaseId, input.leaseRevision, input.currentTurn]);
    const prior = this.#operations.get(operationKey);
    if (prior) {
      if (prior.fingerprint !== fingerprint) return { status: "blocked", reason: "operation_reused_for_different_request" };
      if (!input.currentAuthorization) return { status: "blocked", reason: "authorization_required" };
      return { ...prior.result, replay: true };
    }
    if (!input.currentAuthorization || !input.confirmed) {
      return { status: "blocked", reason: "authorization_and_confirmation_required" };
    }
    const state = this.inspect(input);
    if (state.status !== "held" || state.customer !== input.customer || state.leaseId !== input.leaseId
      || state.revision !== input.leaseRevision || state.turn !== input.currentTurn) {
      return { status: "blocked", reason: "current_lease_required" };
    }
    if (input.nowMs >= state.expiresMs) return { status: "blocked", reason: "lease_expired" };
    if (!Number.isSafeInteger(state.revision + 1)) throw new RangeError("Revision exceeds numeric range");
    const booked = { revision: state.revision + 1, status: "booked", customer: input.customer,
      leaseId: input.leaseId, turn: input.currentTurn };
    const result = { status: "booked", revision: booked.revision, replay: false };
    this.#slots.set(key(input), booked);
    this.#operations.set(operationKey, { fingerprint, result });
    return { ...result };
  }
}

export function appointmentBudget(input) {
  const required = ["minutes", "voiceRate", "runtimeRate", "heldCalls", "extraHoldSeconds",
    "humanMinutes", "humanRate", "fixed"];
  for (const field of required) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const extraMinutes = input.heldCalls * input.extraHoldSeconds / 60;
  const voice = (input.minutes + extraMinutes) * input.voiceRate;
  const runtime = (input.minutes + extraMinutes) * input.runtimeRate;
  const human = input.humanMinutes * input.humanRate;
  const total = voice + runtime + human + input.fixed;
  if (![extraMinutes, voice, runtime, human, total].every(Number.isFinite)) throw new RangeError("Budget overflow");
  return { extraMinutes, voice, runtime, human, fixed: input.fixed, total };
}
