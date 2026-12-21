function visualText(value, field) {
  if (typeof value !== "string" || !value.trim() || value.length > 200) throw new TypeError(`${field} must be a nonempty bounded string`);
}
function visualInteger(value, field) {
  if (!Number.isSafeInteger(value) || value < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
}
export class VisualEvidenceWindow {
  #frames = [];
  #revoked = false;
  constructor({ maxAgeMs, capacity }) {
    visualInteger(maxAgeMs, "maxAgeMs");
    visualInteger(capacity, "capacity");
    if (!maxAgeMs || capacity < 1 || capacity > 100) throw new RangeError("A positive age and capacity 1..100 are required");
    this.maxAgeMs = maxAgeMs;
    this.capacity = capacity;
  }
  revoke() {
    this.#revoked = true;
    this.#frames = [];
  }
  offer(frame) {
    for (const field of ["id", "tenant", "session", "source", "purpose"]) visualText(frame[field], field);
    for (const field of ["capturedAt", "turn"]) visualInteger(frame[field], field);
    if (this.#revoked) return { accepted: false, reason: "capture_revoked" };
    const sameId = this.#frames.find(x => x.id === frame.id);
    const entry = Object.fromEntries(["id", "tenant", "session", "source", "purpose", "capturedAt", "turn"].map(k => [k, frame[k]]));
    if (sameId) {
      if (JSON.stringify(sameId) !== JSON.stringify(entry)) return { accepted: false, reason: "frame_id_reused" };
      return { accepted: true, reason: "duplicate_metadata_ignored" };
    }
    this.#frames.push(entry);
    this.#frames.sort((a, b) => a.capturedAt - b.capturedAt || a.id.localeCompare(b.id));
    this.#frames = this.#frames.slice(-this.capacity);
    return { accepted: true, reason: "metadata_retained" };
  }
  select(context) {
    for (const field of ["tenant", "session", "source", "purpose"]) visualText(context[field], field);
    for (const field of ["nowMs", "turn"]) visualInteger(context[field], field);
    for (const field of ["authorized", "captureConsent"]) {
      if (typeof context[field] !== "boolean") throw new TypeError(`${field} must be boolean`);
    }
    if (this.#revoked || !context.captureConsent) return { status: "unavailable", reason: "capture_consent_required" };
    if (!context.authorized) return { status: "unavailable", reason: "current_authority_required" };
    const eligible = this.#frames.filter(x => ["tenant", "session", "source", "purpose", "turn"].every(k => x[k] === context[k])
      && x.capturedAt <= context.nowMs && context.nowMs - x.capturedAt < this.maxAgeMs);
    const latest = eligible.at(-1);
    return latest
      ? { status: "reviewable", frameId: latest.id, ageMs: context.nowMs - latest.capturedAt,
        action: "analyze_only_approved_scope_not_business_authority" }
      : { status: "unavailable", reason: "fresh_current_scope_frame_required" };
  }
}
export function visualBudget(input) {
  for (const field of ["minutes", "voiceRate", "runtimeRate", "analyzedSnapshots", "visionPerSnapshot", "humanMinutes", "humanRate", "fixed"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.minutes * (input.voiceRate + input.runtimeRate)
    + input.analyzedSnapshots * input.visionPerSnapshot + input.humanMinutes * input.humanRate + input.fixed;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
