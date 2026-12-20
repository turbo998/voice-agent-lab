export function evaluatePromise(input) {
  for (const key of ["currentVersion", "requestVersion"]) {
    if (!Number.isSafeInteger(input[key]) || input[key] < 0) throw new TypeError(`${key} must be a nonnegative safe integer`);
  }
  for (const key of ["authorized", "writeAction", "commitObserved"]) {
    if (typeof input[key] !== "boolean") throw new TypeError(`${key} must be boolean`);
  }
  if (!["pending", "succeeded", "failed", "unknown"].includes(input.state)) throw new TypeError("Unknown business state");
  if (input.currentVersion !== input.requestVersion) return { action: "suppress_obsolete", maySayCompleted: false };
  if (!input.authorized) return { action: "reauthorize_or_handoff", maySayCompleted: false };
  if (input.state === "failed") return { action: "report_failure", maySayCompleted: false };
  if (input.state === "unknown") return { action: "reconcile_status", maySayCompleted: false };
  if (input.state === "pending") return { action: "progress_only", maySayCompleted: false };
  if (input.writeAction && !input.commitObserved) return { action: "reconcile_status", maySayCompleted: false };
  return { action: "report_current_result", maySayCompleted: true };
}
