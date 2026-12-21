function lifecycleNumber(value, field, integer = false) {
  if (!Number.isFinite(value) || value < 0 || (integer && !Number.isSafeInteger(value))) {
    throw new TypeError(`${field} must be a nonnegative ${integer ? "safe integer" : "finite number"}`);
  }
}
export class SessionUsageLedger {
  #current = null;
  constructor(sessionId, rates) {
    if (typeof sessionId !== "string" || !sessionId.trim()) throw new TypeError("sessionId required");
    for (const field of ["audioOnly", "inputVideo", "standby"]) lifecycleNumber(rates[field], field);
    this.sessionId = sessionId;
    this.rates = Object.freeze({ audioOnly: rates.audioOnly, inputVideo: rates.inputVideo, standby: rates.standby });
  }
  accept(input) {
    if (input.sessionId !== this.sessionId) throw new Error("Usage belongs to another session");
    lifecycleNumber(input.sequence, "sequence", true);
    const counters = {};
    for (const field of ["audioOnlySeconds", "inputVideoSeconds", "standbySeconds", "totalSeconds"]) {
      lifecycleNumber(input[field], field, true);
      counters[field] = input[field];
    }
    const sum = counters.audioOnlySeconds + counters.inputVideoSeconds + counters.standbySeconds;
    if (!Number.isSafeInteger(sum) || sum !== counters.totalSeconds) throw new RangeError("Exclusive duration buckets must sum to totalSeconds");
    if (!["active", "unknown", "ended"].includes(input.lifecycle) || typeof input.finalUsage !== "boolean") {
      throw new TypeError("Explicit lifecycle and finalUsage required");
    }
    if (input.finalUsage && input.lifecycle !== "ended") throw new Error("Final usage requires confirmed end");
    const snapshot = { sessionId: input.sessionId, sequence: input.sequence, ...counters,
      lifecycle: input.lifecycle, finalUsage: input.finalUsage };
    const prior = this.#current;
    if (prior) {
      if (snapshot.sequence < prior.sequence) return { status: "ignored_stale", ...this.summary() };
      if (snapshot.sequence === prior.sequence) {
        if (JSON.stringify(snapshot) !== JSON.stringify(prior)) throw new Error("Conflicting usage at the same sequence");
        return { status: "duplicate_ignored", ...this.summary() };
      }
      if (prior.finalUsage) throw new Error("Finalized session cannot accrue another usage event");
      if (prior.lifecycle === "ended" && snapshot.lifecycle !== "ended") throw new Error("Ended session cannot become active");
      for (const field of Object.keys(counters)) {
        if (snapshot[field] < prior[field]) throw new RangeError("Cumulative usage cannot decrease");
      }
    }
    this.#cost(snapshot);
    this.#current = snapshot;
    return { status: "accepted", ...this.summary() };
  }
  summary() {
    if (!this.#current) return { accruedCost: null, usageComplete: false, releaseReservation: false };
    const x = this.#current;
    const cost = this.#cost(x);
    return { accruedCost: cost, usageComplete: x.lifecycle === "ended" && x.finalUsage,
      releaseReservation: x.lifecycle === "ended" && x.finalUsage };
  }
  #cost(x) {
    const cost = (x.audioOnlySeconds * this.rates.audioOnly + x.inputVideoSeconds * this.rates.inputVideo
      + x.standbySeconds * this.rates.standby) / 60;
    if (!Number.isFinite(cost)) throw new RangeError("Cost overflow");
    return cost;
  }
}
export function kioskBudget(input) {
  for (const field of ["activeMinutes", "standbyMinutes", "activeRate", "standbyRate",
    "avatarMinutes", "avatarRate", "backendCost", "operationsCost", "humanCost", "fixed"]) {
    lifecycleNumber(input[field], field);
  }
  if (input.avatarMinutes > input.activeMinutes + input.standbyMinutes) throw new RangeError("Example avatar minutes cannot exceed modeled connected minutes");
  const total = input.activeMinutes * input.activeRate + input.standbyMinutes * input.standbyRate
    + input.avatarMinutes * input.avatarRate + input.backendCost + input.operationsCost + input.humanCost + input.fixed;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
