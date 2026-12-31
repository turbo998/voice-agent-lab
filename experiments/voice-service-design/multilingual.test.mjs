import assert from "node:assert/strict";
import test from "node:test";
import { multilingualPlan, planLanguageAdmission } from "./multilingual.mjs";

const route = { locale: "es-ES", recognition: "validated", reasoning: "validated",
  speech: "validated", knowledge: "validated", humanHandoff: "validated" };
const admission = { nowMs: 10000, checkedAt: 9000, maxAgeMs: 5000,
  minimumHumanSlots: 1, newConnectionAllowance: 2, mediaSlots: 3, businessSlots: 2,
  humanSlots: 1, modelCapacityVerified: true, remainingBudgetUsd: 10, sessionCeilingUsd: 2 };
const request = { requestedLocale: "es-ES", detectedLocale: "en-US",
  preferenceConfirmed: true, routes: [route], admission };
const input = { reserveFraction: 0.25, runtimeRate: 0.015, qaHours: 12, hourlyRate: 80, fixedMonthly: 100,
  routes: [
    { locale: "en-US", arrivalsPerHour: 120, meanConnectedMinutes: 5, monthlyMinutes: 6000, voiceRate: 0.06 },
    { locale: "zh-CN", arrivalsPerHour: 45, meanConnectedMinutes: 6, monthlyMinutes: 2500, voiceRate: 0.065 },
    { locale: "es-ES", arrivalsPerHour: 15, meanConnectedMinutes: 8, monthlyMinutes: 1500, voiceRate: 0.07 },
  ] };

test("a detector hint never overrides a confirmed customer preference", () => {
  const result = planLanguageAdmission(request);
  assert.equal(result.requestedLocale, "es-ES");
  assert.equal(result.recommendation, "reserve_then_create");
  assert.equal(result.snapshotOnly, true);
  assert.equal(planLanguageAdmission({ ...request, preferenceConfirmed: false }).recommendation,
    "confirm_language_preference");
});

test("recognition alone does not qualify knowledge, speech or human fallback", () => {
  const result = planLanguageAdmission({ ...request, routes: [{ ...route, knowledge: "pending" }] });
  assert.equal(result.recommendation, "do_not_create");
  assert.deepEqual(result.incompleteQualifications, ["knowledge"]);
  const unknown = planLanguageAdmission({ ...request, requestedLocale: "fr-FR" });
  assert.equal(unknown.languagePath, "unsupported");
  assert.equal(unknown.recommendation, "do_not_create");
});

test("language qualification cannot bypass stale or exhausted capacity", () => {
  const result = planLanguageAdmission({ ...request, admission: { ...admission, modelCapacityVerified: false } });
  assert.equal(result.recommendation, "do_not_create");
  assert.ok(result.reasons.includes("model_capacity_exhausted"));
  const stale = planLanguageAdmission({ ...request, admission: { ...admission, checkedAt: 5000 } });
  assert.ok(stale.reasons.includes("fresh_capacity_snapshot_required"));
});

test("per-language rounding is preserved and pooling remains explicitly conditional", () => {
  const result = multilingualPlan(input);
  assert.equal(result.splitSlots, 23);
  assert.equal(result.pooledSlotsIfInterchangeable, 22);
  assert.deepEqual(result.rows.map(row => row.plannedSlots), [14, 6, 3]);
  assert.deepEqual(result.costs, { voice: 627.5, runtime: 150, qa: 960, fixed: 100 });
  assert.equal(result.total, 1837.5);
  assert.equal(result.per10000ConnectedMinutes, 1837.5);
});

test("invalid routes and unknown evidence do not silently become approval or a zero budget", () => {
  assert.throws(() => planLanguageAdmission({ ...request, routes: [{ ...route, speech: null }] }), TypeError);
  assert.throws(() => planLanguageAdmission({ ...request, requestedLocale: null }), TypeError);
  assert.throws(() => multilingualPlan({ ...input, reserveFraction: 1 }), RangeError);
  assert.throws(() => multilingualPlan({ ...input, routes: [input.routes[0], input.routes[0]] }), TypeError);
  assert.throws(() => multilingualPlan({ ...input, routes: [{ ...input.routes[0], voiceRate: null }] }), RangeError);
});
