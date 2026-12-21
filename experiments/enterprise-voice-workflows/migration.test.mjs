import assert from "node:assert/strict";
import test from "node:test";
import { assessVoiceLifecycle, planVoiceCutover, migrationBudget } from "./migration.mjs";
const input = { planningDate: "2026-12-22", requiredThroughDate: "2029-01-01", resourceCreatedDate: "2026-09-01",
  product: "call_automation", teamsPath: "tpe", existingWorkload: true, expansionRequested: false,
  capabilityMatrixVerified: true, licensingVerified: true, sdkUpgradeVerified: true };
const cutover = { targetCapabilitiesVerified: true, numberRoutingVerified: true, identityConsentMapped: true,
  singleBusinessOwnerEnforced: true, rollbackReady: true, recordingExportVerified: true, providerClosureConfirmed: false,
  unresolvedWrites: 0, activeLegacySessions: 0, pendingScheduledJobs: 0, unarchivedRecordingChunks: 0 };
test("retiring services do not survive by attaching Teams; Speech has its own lifecycle", () => {
  assert.equal(assessVoiceLifecycle({ ...input, product: "rooms" }).status, "replace_retiring_product_before_deadline");
  assert.equal(assessVoiceLifecycle({ ...input, product: "foundry_speech" }).status, "verify_speech_and_model_own_lifecycle");
  assert.equal(assessVoiceLifecycle({ ...input, product: "rooms", planningDate: "2028-09-30" }).status, "do_not_plan_retiring_product_at_deadline");
});
test("onboarding cohorts and expansion are separate from continued existing workloads", () => {
  assert.equal(assessVoiceLifecycle({ ...input, product: "number_direct", resourceCreatedDate: "2026-10-22" }).status, "replace_retiring_product_before_deadline");
  assert.equal(assessVoiceLifecycle({ ...input, product: "number_direct", resourceCreatedDate: "2026-10-23" }).status, "new_resource_not_eligible_for_retiring_offer");
  assert.equal(assessVoiceLifecycle({ ...input, product: "number_direct", resourceCreatedDate: null }).status, "verify_resource_cohort_before_use");
  assert.equal(assessVoiceLifecycle({ ...input, product: "number_direct", expansionRequested: true }).status, "verify_expansion_no_grandfathered_assumption");
});
test("Teams eligibility is not feature parity, licensing or upgraded SDK proof", () => {
  assert.equal(assessVoiceLifecycle({ ...input, teamsPath: "none" }).status, "migrate_standalone_before_deadline");
  const missing = assessVoiceLifecycle({ ...input, teamsPath: "meeting_interop", capabilityMatrixVerified: false });
  assert.equal(missing.status, "verify_exact_teams_capabilities_and_requirements");
  assert.equal(missing.featureParityAssumed, false);
  assert.equal(assessVoiceLifecycle(input).status, "review_documented_teams_configuration");
  assert.equal(assessVoiceLifecycle({ ...input, requiredThroughDate: "2028-09-29" }).status, "transition_support_not_long_term_approval");
});
test("new traffic readiness does not permit abandoning old sessions, writes, jobs or recordings", () => {
  assert.equal(planVoiceCutover({ ...cutover, unresolvedWrites: 1 }).routeNewTraffic, false);
  assert.equal(planVoiceCutover({ ...cutover, rollbackReady: false }).mayMarkMigrationComplete, false);
  for (const field of ["activeLegacySessions", "pendingScheduledJobs", "unarchivedRecordingChunks"]) {
    const result = planVoiceCutover({ ...cutover, [field]: 1 });
    assert.equal(result.status, "route_new_traffic_then_drain_legacy");
    assert.equal(result.mayMarkMigrationComplete, false);
  }
  assert.equal(planVoiceCutover(cutover).mayMarkMigrationComplete, false);
  assert.equal(planVoiceCutover({ ...cutover, providerClosureConfirmed: true }).mayMarkMigrationComplete, true);
});
test("date-only planning and synthetic migration cost reject malformed assumptions", () => {
  assert.throws(() => assessVoiceLifecycle({ ...input, planningDate: "2026-02-30" }), TypeError);
  assert.throws(() => planVoiceCutover({ ...cutover, pendingScheduledJobs: null }), TypeError);
  assert.equal(migrationBudget({ minutes: 10000, newRuntimeRate: 0.12, overlapMinutes: 2000, legacyRate: 0.08,
    licenses: 20, licenseRate: 15, migrationHours: 20, engineeringRate: 100, exportFixed: 120 }), 3780);
});
