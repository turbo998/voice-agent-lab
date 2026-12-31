const pageModel=(()=>{
function planAdmission(input) {
  if (!["validated", "unsupported", "pending"].includes(input.languagePath)) throw new TypeError("Invalid language path state");
  for (const field of ["nowMs", "checkedAt", "maxAgeMs", "minimumHumanSlots"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
  }
  if (!input.maxAgeMs) throw new RangeError("maxAgeMs must be positive");
  for (const field of ["newConnectionAllowance", "mediaSlots", "businessSlots", "humanSlots"]) {
    if (input[field] !== null && (!Number.isSafeInteger(input[field]) || input[field] < 0)) {
      throw new TypeError(`${field} must be null or a nonnegative safe integer`);
    }
  }
  for (const field of ["remainingBudgetUsd", "sessionCeilingUsd"]) {
    if (input[field] !== null && (!Number.isFinite(input[field]) || input[field] < 0)) {
      throw new TypeError(`${field} must be null or a nonnegative finite value`);
    }
  }
  if (![true, false, null].includes(input.modelCapacityVerified)) throw new TypeError("modelCapacityVerified must be boolean or null");
  const reasons = [];
  if (input.languagePath !== "validated") reasons.push(`language_${input.languagePath}`);
  if (input.checkedAt > input.nowMs || input.nowMs - input.checkedAt >= input.maxAgeMs) reasons.push("fresh_capacity_snapshot_required");
  for (const field of ["newConnectionAllowance", "mediaSlots", "businessSlots"]) {
    if (input[field] === null) reasons.push(`${field}_unknown`);
    else if (input[field] < 1) reasons.push(`${field}_exhausted`);
  }
  if (input.humanSlots === null) reasons.push("human_capacity_unknown");
  else if (input.humanSlots < input.minimumHumanSlots) reasons.push("required_human_reserve_missing");
  if (input.modelCapacityVerified !== true) reasons.push(input.modelCapacityVerified === null ? "model_capacity_unknown" : "model_capacity_exhausted");
  if (input.remainingBudgetUsd === null || input.sessionCeilingUsd === null) reasons.push("budget_unknown");
  else if (input.sessionCeilingUsd === 0 || input.remainingBudgetUsd < input.sessionCeilingUsd) reasons.push("budget_reservation_required");
  return { recommendation: reasons.length === 0 ? "reserve_then_create" : "do_not_create",
    reasons, fallback: reasons.length === 0 ? "not_needed"
      : input.humanSlots !== null && input.humanSlots > 0
        ? "offer_human_subject_to_actual_admission" : "offer_text_or_callback_if_approved",
    snapshotOnly: true };
}
function admissionBudget(input) {
  for (const field of ["minutes", "voiceRate", "runtimeRate", "overflowHumanMinutes", "humanRate", "fixed", "reservedCapacityCost"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.minutes * (input.voiceRate + input.runtimeRate)
    + input.overflowHumanMinutes * input.humanRate + input.fixed + input.reservedCapacityCost;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}


const qualificationFields = ["recognition", "reasoning", "speech", "knowledge", "humanHandoff"];
const statuses = ["validated", "pending", "unsupported"];
function nonnegative(name, value) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
}

function planLanguageAdmission({ requestedLocale, detectedLocale, preferenceConfirmed, routes, admission }) {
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

function multilingualPlan({ routes, reserveFraction, runtimeRate, qaHours, hourlyRate, fixedMonthly }) {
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

const defaults={"reserveFraction":0.25,"runtimeRate":0.015,"qaHours":12,"hourlyRate":80,"fixedMonthly":100,"routes":[{"locale":"en-US","arrivalsPerHour":120,"meanConnectedMinutes":5,"monthlyMinutes":6000,"voiceRate":0.06},{"locale":"zh-CN","arrivalsPerHour":45,"meanConnectedMinutes":6,"monthlyMinutes":2500,"voiceRate":0.065},{"locale":"es-ES","arrivalsPerHour":15,"meanConnectedMinutes":8,"monthlyMinutes":1500,"voiceRate":0.07}]};
const cases=[{"id":"confirmed-preference","input":{"requestedLocale":"es-ES","detectedLocale":"en-US","preferenceConfirmed":true,"routes":[{"locale":"es-ES","recognition":"validated","reasoning":"validated","speech":"validated","knowledge":"validated","humanHandoff":"validated"}],"admission":{"nowMs":10000,"checkedAt":9000,"maxAgeMs":5000,"minimumHumanSlots":1,"newConnectionAllowance":2,"mediaSlots":3,"businessSlots":2,"humanSlots":1,"modelCapacityVerified":true,"remainingBudgetUsd":10,"sessionCeilingUsd":2}}},{"id":"detector-only","input":{"requestedLocale":"es-ES","detectedLocale":"en-US","preferenceConfirmed":false,"routes":[{"locale":"es-ES","recognition":"validated","reasoning":"validated","speech":"validated","knowledge":"validated","humanHandoff":"validated"}],"admission":{"nowMs":10000,"checkedAt":9000,"maxAgeMs":5000,"minimumHumanSlots":1,"newConnectionAllowance":2,"mediaSlots":3,"businessSlots":2,"humanSlots":1,"modelCapacityVerified":true,"remainingBudgetUsd":10,"sessionCeilingUsd":2}}},{"id":"knowledge-pending","input":{"requestedLocale":"es-ES","detectedLocale":"en-US","preferenceConfirmed":true,"routes":[{"locale":"es-ES","recognition":"validated","reasoning":"validated","speech":"validated","knowledge":"pending","humanHandoff":"validated"}],"admission":{"nowMs":10000,"checkedAt":9000,"maxAgeMs":5000,"minimumHumanSlots":1,"newConnectionAllowance":2,"mediaSlots":3,"businessSlots":2,"humanSlots":1,"modelCapacityVerified":true,"remainingBudgetUsd":10,"sessionCeilingUsd":2}}},{"id":"model-capacity-full","input":{"requestedLocale":"es-ES","detectedLocale":"en-US","preferenceConfirmed":true,"routes":[{"locale":"es-ES","recognition":"validated","reasoning":"validated","speech":"validated","knowledge":"validated","humanHandoff":"validated"}],"admission":{"nowMs":10000,"checkedAt":9000,"maxAgeMs":5000,"minimumHumanSlots":1,"newConnectionAllowance":2,"mediaSlots":3,"businessSlots":2,"humanSlots":1,"modelCapacityVerified":false,"remainingBudgetUsd":10,"sessionCeilingUsd":2}}},{"id":"undefined-language","input":{"requestedLocale":"fr-FR","detectedLocale":"en-US","preferenceConfirmed":true,"routes":[{"locale":"es-ES","recognition":"validated","reasoning":"validated","speech":"validated","knowledge":"validated","humanHandoff":"validated"}],"admission":{"nowMs":10000,"checkedAt":9000,"maxAgeMs":5000,"minimumHumanSlots":1,"newConnectionAllowance":2,"mediaSlots":3,"businessSlots":2,"humanSlots":1,"modelCapacityVerified":true,"remainingBudgetUsd":10,"sessionCeilingUsd":2}}}];
return {
 runCase(id){const item=cases.find(x=>x.id===id);if(!item)throw new RangeError("Unknown language case");
 return {case:id,...planLanguageAdmission(item.input),actualProviderCall:false};},
 budget(values){const ratio=values.monthlyMinutes/10000;
 return multilingualPlan({...defaults,qaHours:values.qaHours,routes:defaults.routes.map((row,i)=>({...row,
 monthlyMinutes:row.monthlyMinutes*ratio,voiceRate:i===0?values.englishVoiceRate:row.voiceRate}))});}
};
})();
