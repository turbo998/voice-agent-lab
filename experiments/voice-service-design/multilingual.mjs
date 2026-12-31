import { planAdmission } from "../enterprise-voice-workflows/admission.mjs";

const qualificationFields = ["recognition", "reasoning", "speech", "knowledge", "humanHandoff"];
const statuses = ["validated", "pending", "unsupported"];
function nonnegative(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}

export function planLanguageAdmission({ requestedLocale, detectedLocale, preferenceConfirmed, routes, admission }) {
  for (const [name, value] of Object.entries({ requestedLocale, detectedLocale })) {
    if (value !== null && (typeof value !== "string" || !value.trim())) {
      throw new TypeError(`${name} must be a nonempty string or null`);
    }
  }
  if (typeof preferenceConfirmed !== "boolean" || !Array.isArray(routes)) throw new TypeError("Invalid preference or routes");
  if (preferenceConfirmed && requestedLocale === null) throw new TypeError("Confirmed preference requires a requested locale");
  const seen = new Set();
  for (const route of routes) {
    if (typeof route.locale !== "string" || !route.locale.trim() || seen.has(route.locale)) {
      throw new TypeError("Each route requires a unique nonempty locale");
    }
    seen.add(route.locale);
    if (qualificationFields.some(field => !statuses.includes(route[field]))) {
      throw new TypeError("Every language-path qualification must have an explicit status");
    }
  }
  if (!preferenceConfirmed) return {
    recommendation: "confirm_language_preference", requestedLocale,
    detectedLocaleHint: detectedLocale, snapshotOnly: true,
  };
  const route = routes.find(candidate => candidate.locale === requestedLocale);
  const missing = route ? qualificationFields.filter(field => route[field] !== "validated") : ["route_not_defined"];
  const languagePath = !route || missing.some(field => route[field] === "unsupported")
    ? "unsupported" : missing.length ? "pending" : "validated";
  return {
    ...planAdmission({ ...admission, languagePath }),
    requestedLocale, detectedLocaleHint: detectedLocale, languagePath,
    incompleteQualifications: missing,
  };
}

export function multilingualPlan({ routes, reserveFraction, runtimeRate, qaHours, hourlyRate, fixedMonthly }) {
  for (const [name, value] of Object.entries({ reserveFraction, runtimeRate, qaHours, hourlyRate, fixedMonthly })) {
    nonnegative(name, value);
  }
  if (reserveFraction >= 1 || !Array.isArray(routes) || routes.length === 0) {
    throw new RangeError("Routes and reserveFraction < 1 required");
  }
  const seen = new Set();
  const rows = routes.map(route => {
    if (typeof route.locale !== "string" || !route.locale.trim() || seen.has(route.locale)) {
      throw new TypeError("Unique locale required");
    }
    seen.add(route.locale);
    for (const field of ["arrivalsPerHour", "meanConnectedMinutes", "monthlyMinutes", "voiceRate"]) {
      nonnegative(field, route[field]);
    }
    if (route.meanConnectedMinutes === 0) throw new RangeError("Positive mean duration required");
    const offeredSessions = route.arrivalsPerHour * route.meanConnectedMinutes / 60;
    return { ...route, offeredSessions, plannedSlots: Math.ceil(offeredSessions / (1 - reserveFraction)),
      voiceCost: route.monthlyMinutes * route.voiceRate };
  });
  const monthlyMinutes = rows.reduce((sum, row) => sum + row.monthlyMinutes, 0);
  if (monthlyMinutes === 0) throw new RangeError("Positive monthly minutes required");
  const offeredSessions = rows.reduce((sum, row) => sum + row.offeredSessions, 0);
  const costs = { voice: rows.reduce((sum, row) => sum + row.voiceCost, 0),
    runtime: monthlyMinutes * runtimeRate, qa: qaHours * hourlyRate, fixed: fixedMonthly };
  const total = Object.values(costs).reduce((sum, value) => sum + value, 0);
  const pooledSlotsIfInterchangeable = Math.ceil(offeredSessions / (1 - reserveFraction));
  const splitSlots = rows.reduce((sum, row) => sum + row.plannedSlots, 0);
  const per10000ConnectedMinutes = total / monthlyMinutes * 10000;
  for (const value of [monthlyMinutes, offeredSessions, total, pooledSlotsIfInterchangeable,
    splitSlots, per10000ConnectedMinutes]) nonnegative("computed result", value);
  return { rows, monthlyMinutes, offeredSessions, splitSlots, pooledSlotsIfInterchangeable,
    costs, total, per10000ConnectedMinutes,
    poolingCondition: "Workers, quotas, regions and all language paths must actually be interchangeable",
    capacityScope: "Mean occupancy plus assumed headroom, not a queueing SLA" };
}
