function lifecycleDate(value, field) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)
    || !Number.isFinite(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value) {
    throw new TypeError(`${field} must be a real YYYY-MM-DD date`);
  }
}
export function assessVoiceLifecycle(input) {
  lifecycleDate(input.planningDate, "planningDate");
  lifecycleDate(input.requiredThroughDate, "requiredThroughDate");
  if (input.requiredThroughDate < input.planningDate) throw new RangeError("Required lifetime cannot end before planning");
  if (input.resourceCreatedDate !== null) lifecycleDate(input.resourceCreatedDate, "resourceCreatedDate");
  if (input.resourceCreatedDate !== null && input.resourceCreatedDate > input.planningDate) throw new RangeError("A created resource cannot be dated in the future");
  const products = { number_direct: "retiring", direct_routing: "retiring", rooms: "retiring", job_router: "retiring",
    call_automation: "breaking_change", recording: "breaking_change", audio_streaming: "breaking_change",
    calling_sdk: "breaking_change", foundry_speech: "separate_lifecycle" };
  if (!Object.hasOwn(products, input.product)) throw new TypeError("Explicit supported product classification required");
  if (!["none", "tpe", "meeting_interop", "click_to_call"].includes(input.teamsPath)) throw new TypeError("Explicit integration path required");
  for (const field of ["existingWorkload", "expansionRequested", "capabilityMatrixVerified", "licensingVerified", "sdkUpgradeVerified"]) {
    if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicit`);
  }
  const category = products[input.product];
  if (category === "separate_lifecycle") return { status: "verify_speech_and_model_own_lifecycle", category };
  const deadline = "2028-09-30";
  if (category === "retiring") {
    if (input.planningDate >= deadline) return { status: "do_not_plan_retiring_product_at_deadline", category };
    if (input.planningDate >= "2026-10-23") {
      if (input.resourceCreatedDate === null) return { status: "verify_resource_cohort_before_use", category };
      if (input.resourceCreatedDate >= "2026-10-23") return { status: "new_resource_not_eligible_for_retiring_offer", category };
      if (input.expansionRequested || !input.existingWorkload) return { status: "verify_expansion_no_grandfathered_assumption", category };
    }
    return { status: input.requiredThroughDate >= deadline ? "replace_retiring_product_before_deadline"
      : "existing_workload_transition_plan_required", category };
  }
  if (input.requiredThroughDate < deadline) return { status: "transition_support_not_long_term_approval", category };
  if (input.teamsPath === "none") return { status: "migrate_standalone_before_deadline", category };
  const missing = ["capabilityMatrixVerified", "licensingVerified", "sdkUpgradeVerified"].filter(field => !input[field]);
  return { status: missing.length ? "verify_exact_teams_capabilities_and_requirements" : "review_documented_teams_configuration",
    category, missing, featureParityAssumed: false };
}
export function planVoiceCutover(input) {
  const required = ["targetCapabilitiesVerified", "numberRoutingVerified", "identityConsentMapped", "singleBusinessOwnerEnforced",
    "rollbackReady", "recordingExportVerified", "providerClosureConfirmed"];
  for (const field of required) if (typeof input[field] !== "boolean") throw new TypeError(`${field} must be explicit`);
  for (const field of ["unresolvedWrites", "activeLegacySessions", "pendingScheduledJobs", "unarchivedRecordingChunks"]) {
    if (!Number.isSafeInteger(input[field]) || input[field] < 0) throw new TypeError(`${field} must be a nonnegative safe integer`);
  }
  const missing = required.filter(field => field !== "providerClosureConfirmed" && !input[field]);
  if (missing.length || input.unresolvedWrites > 0) {
    return { status: "cutover_blocked_pending_evidence", missing, unresolvedWrites: input.unresolvedWrites,
      routeNewTraffic: false, mayMarkMigrationComplete: false };
  }
  const pending = input.activeLegacySessions + input.pendingScheduledJobs + input.unarchivedRecordingChunks;
  if (pending > 0) return { status: "route_new_traffic_then_drain_legacy", routeNewTraffic: true, mayMarkMigrationComplete: false };
  return { status: input.providerClosureConfirmed ? "legacy_closure_verified" : "request_legacy_close_not_yet_complete",
    routeNewTraffic: true, mayMarkMigrationComplete: input.providerClosureConfirmed };
}
export function migrationBudget(input) {
  for (const field of ["minutes", "newRuntimeRate", "overlapMinutes", "legacyRate", "licenses", "licenseRate",
    "migrationHours", "engineeringRate", "exportFixed"]) {
    if (!Number.isFinite(input[field]) || input[field] < 0) throw new TypeError(`${field} must be finite and nonnegative`);
  }
  const total = input.minutes * input.newRuntimeRate + input.overlapMinutes * input.legacyRate
    + input.licenses * input.licenseRate + input.migrationHours * input.engineeringRate + input.exportFixed;
  if (!Number.isFinite(total)) throw new RangeError("Budget overflow");
  return total;
}
