import assert from "node:assert/strict";
import test from "node:test";
import { modeBudget, reviewRealtimeMode } from "./realtime-mode.mjs";

const plan = { focusId: "reception", model: "mini", workspaceEnabled: true, llmBinding: "builtin",
  maxTokens: null, workflowOverrides: [],
  agents: [{ id: "reception", mode: "realtime" }, { id: "specialist", mode: "realtime" }],
  transfers: [{ from: "reception", to: "specialist" }] };

test("local mode checks preserve provider validation and retained-settings semantics", () => {
  const r = reviewRealtimeMode(plan);
  assert.equal(r.localChecksPassed, true);
  assert.equal(r.publishingPerformed, false);
  assert.equal(r.providerValidationRequired, true);
  assert.equal(r.storedManagedSettings, "ignored_not_deleted");
  assert.equal(reviewRealtimeMode({ ...plan, workspaceEnabled: null }).localChecksPassed, false);
  assert.equal(reviewRealtimeMode({ ...plan, llmBinding: "custom" }).localChecksPassed, false);
});

test("incoming transfers and managed workflow overrides are checked, not just focus outgoing edges", () => {
  const r = reviewRealtimeMode({ ...plan,
    agents: [{ id: "reception", mode: "realtime" }, { id: "entry", mode: "custom" }],
    transfers: [{ from: "entry", to: "reception" }], workflowOverrides: ["tts.model_id"] });
  assert.deepEqual(r.blockers, ["managed_override:tts.model_id", "cross_mode_transfer:entry->reception"]);
  assert.equal(reviewRealtimeMode({ ...plan, model: "max", maxTokens: 1023 }).localChecksPassed, false);
  assert.equal(reviewRealtimeMode({ ...plan, model: "max", maxTokens: 1024 }).localChecksPassed, true);
  assert.throws(() => reviewRealtimeMode({ ...plan, transfers: [{ from: "missing", to: "reception" }] }), /unknown/);
});

test("cached tokens are charged as an input subset, not an extra input bucket", () => {
  const input = { minutes: 10000, platformRate: 0.09, inputTokens: 20000000, cachedInputTokens: 4000000,
    outputTokens: 4000000, inputPerMillion: 10, cachedPerMillion: 2, outputPerMillion: 40 };
  const r = modeBudget(input);
  assert.deepEqual(r.costs, { platform: 900, uncachedInput: 160, cachedInput: 8, output: 160 });
  assert.equal(r.total, 1228);
  assert.throws(() => modeBudget({ ...input, cachedInputTokens: 21000000 }), /subset/);
  assert.equal(modeBudget({ ...input, minutes: 0 }).per10000Minutes, null);
});
