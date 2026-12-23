import assert from "node:assert/strict";
import test from "node:test";
import { reviewSimulationPlane, simulationBudgetInput, simulationPlanBudget, simulationPlaneInput, simulationConcurrencyPlan } from "./simulation-plane.mjs";

test("text simulation cannot qualify the checked full-duplex or audible-interruption question", () => {
  const r = reviewSimulationPlane({ ...simulationPlaneInput, plane: "text-simulation" });
  assert.equal(r.status, "hold-test-plan-review");
  assert.equal(r.planeCoversQuestion, false);
  assert.equal(r.actualCallerHeardLatencyMs, null);
});

test("persona language/interruption limits and code-upload approval remain separate", () => {
  for (const mutation of [{ persona: "usim-v1" }, { persona: "usim-v1", language: "other" },
    { scenarioSource: "generate-from-source" }, { deployment: "production" }, { testBackendIsolated: false }]) {
    assert.equal(reviewSimulationPlane({ ...simulationPlaneInput, ...mutation }).status, "hold-test-plan-review");
  }
});

test("a reviewable audio plan still makes no provider call, pass-rate or real-client SLO claim", () => {
  const r = reviewSimulationPlane(simulationPlaneInput);
  assert.equal(r.status, "eligible-for-human-test-plan-review");
  assert.equal(r.actualProviderCalls, 0);
  assert.equal(r.actualPassRate, null);
  assert.equal(reviewSimulationPlane({ ...simulationPlaneInput, question: "real-client-latency" }).planeCoversQuestion, false);
});

test("budget counts planned conversations while keeping audio, reviewers and missing rates explicit", () => {
  const r = simulationPlanBudget(simulationBudgetInput);
  assert.equal(r.plannedConversations, 60);
  assert.equal(r.specified, 272);
  assert.equal(simulationPlanBudget({ ...simulationBudgetInput, billableAudioMinutes: null }).specified, null);
  assert.throws(() => simulationPlanBudget({ ...simulationBudgetInput, samplesPerScenario: 0 }));
});

test("requested concurrency is capped independently by per-run and residual project slots", () => {
  const base = { requested: 40, runLimit: 15, projectLimit: 30, occupiedProjectSlots: 0, audioMinutes: 90 };
  assert.equal(simulationConcurrencyPlan(base).effective, 15);
  assert.equal(simulationConcurrencyPlan(base).idealWorkloadLowerBoundMinutes, 6);
  assert.equal(simulationConcurrencyPlan({ ...base, occupiedProjectSlots: 25 }).effective, 5);
  assert.equal(simulationConcurrencyPlan({ ...base, occupiedProjectSlots: 30 }).idealWorkloadLowerBoundMinutes, null);
});

test("unknown audio workload and unmeasured clocks do not become zero or a latency claim", () => {
  const base = { requested: 1, runLimit: 15, projectLimit: 30, occupiedProjectSlots: 0, audioMinutes: null };
  assert.equal(simulationConcurrencyPlan(base).idealWorkloadLowerBoundMinutes, null);
  assert.equal(simulationConcurrencyPlan(base).actualCallerHeardLatencyMs, null);
  assert.throws(() => simulationConcurrencyPlan({ ...base, occupiedProjectSlots: 31 }));
});
