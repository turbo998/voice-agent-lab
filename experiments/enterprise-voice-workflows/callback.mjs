function callbackTime(value, field) {
  if (!Number.isSafeInteger(value) || value < 0 || value > 8.64e15) throw new TypeError(`${field} must be a valid nonnegative epoch millisecond`);
}
export function planServiceCallback(input) {
  for (const field of ["nowMs", "notBeforeMs", "notAfterMs", "currentVersion", "requestedVersion"]) callbackTime(input[field], field);
  if (input.notAfterMs <= input.notBeforeMs) throw new RangeError("A positive UTC request window is required");
  if (!["none", "pending", "unknown", "completed"].includes(input.attemptState)) throw new TypeError("Invalid attempt state");
  for (const field of ["customerRequested", "contactPermissionCurrent", "policyCheckCurrent", "caseOpen", "capacityAvailable"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicit`);
  }
  if (typeof input.timezone !== "string" || !input.timezone) throw new TypeError("IANA time zone required");
  if (!Array.isArray(input.days) || !input.days.length || input.days.some(x => !Number.isInteger(x) || x < 0 || x > 6)) {
    throw new TypeError("Explicit business weekdays 0..6 required");
  }
  for (const field of ["startMinute", "endMinute"]) {
    if (!Number.isInteger(input[field]) || input[field] < 0 || input[field] > 1440) throw new TypeError("Invalid local business minute");
  }
  if (input.startMinute >= input.endMinute) throw new RangeError("Split overnight business hours into explicit windows");
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: input.timezone, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", weekday: "short", hour: "2-digit", minute: "2-digit" })
    .formatToParts(new Date(input.nowMs));
  const values = Object.fromEntries(parts.map(x => [x.type, x.value]));
  const localDate = `${values.year}-${values.month}-${values.day}`;
  if (!Array.isArray(input.excludedLocalDates) || input.excludedLocalDates.some(x => !/^\d{4}-\d{2}-\d{2}$/.test(x))) {
    throw new TypeError("Explicit excluded local dates required");
  }
  const minute = Number(values.hour) * 60 + Number(values.minute);
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(values.weekday);
  const local = { date: localDate, minute, weekday, timezone: input.timezone };
  if (!input.customerRequested || !input.contactPermissionCurrent || !input.caseOpen) {
    return { action: ["pending", "unknown"].includes(input.attemptState)
      ? "cancel_new_dispatch_and_reconcile_existing" : "cancel_plan", local };
  }
  if (!input.policyCheckCurrent) return { action: "await_current_policy_review", local };
  if (input.currentVersion !== input.requestedVersion) return { action: "discard_superseded_request", local };
  if (input.attemptState !== "none") return { action: input.attemptState === "completed" ? "report_existing_attempt" : "reconcile_original_attempt", local };
  if (input.nowMs >= input.notAfterMs) return { action: "request_new_customer_window", local };
  if (input.nowMs < input.notBeforeMs || !input.days.includes(weekday) || minute < input.startMinute
    || minute >= input.endMinute || input.excludedLocalDates.includes(localDate)) return { action: "wait_for_approved_window", local };
  if (!input.capacityAvailable) return { action: "queue_without_dialing", local };
  return { action: "ready_for_guarded_dispatch_not_dialed", local };
}
export function callbackBudget(input) {
  for (const field of ["inboundMinutes", "callbackMinutes", "voiceRuntimeRate", "callbackPhoneRate",
    "humanMinutes", "humanRate", "fixed", "uncertainReserve"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = (input.inboundMinutes + input.callbackMinutes) * input.voiceRuntimeRate
    + input.callbackMinutes * input.callbackPhoneRate + input.humanMinutes * input.humanRate + input.fixed + input.uncertainReserve;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
