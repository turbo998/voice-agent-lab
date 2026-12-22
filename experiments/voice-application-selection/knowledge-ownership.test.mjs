import assert from "node:assert/strict";
import test from "node:test";
import { knowledgeOwnershipInput, knowledgeOwnershipPlan } from "./knowledge-ownership.mjs";

test("knowledge pricing counts enabled minutes once, plus explicitly billable stored KBs", () => {
  const r = knowledgeOwnershipPlan(knowledgeOwnershipInput);
  assert.equal(r.managedKnowledgeUsage, 50);
  assert.equal(r.managedStorage, 16);
  assert.equal(r.managedKnowledgeIncrement, 66);
  assert.equal(r.managedKnownComponents, 616);
});

test("shared retrieval credits only scoped hits and adds one-extra-attempt workload to misses", () => {
  const r = knowledgeOwnershipPlan(knowledgeOwnershipInput);
  assert.equal(r.intendedRetrievalTurns, 6000);
  assert.equal(r.cacheHits, 1500);
  assert.equal(r.misses, 4500);
  assert.equal(r.extraAttempts, 450);
  assert.equal(r.retrievalAttempts, 4950);
  assert.equal(r.sharedRetrievalLayer, 549.5);
  assert.equal(r.sharedKnownComponents, 1099.5);
});

test("turn caching does not discount minute billing and disabling retrieval does not delete paid KBs", () => {
  const r = knowledgeOwnershipPlan({ ...knowledgeOwnershipInput, qualifiedCacheShare: 0.5,
    sharedRetainedBillableExtraKBs: 2 });
  assert.equal(r.managedKnowledgeUsage, 50);
  assert.equal(r.sharedRetainedStorage, 16);
  assert.equal(r.sharedKnownComponents, r.commonVoiceInfrastructure + r.sharedRetrievalLayer + 16);
});

test("unknown storage counts and own query allocations remain unknown, not free", () => {
  const r = knowledgeOwnershipPlan({ ...knowledgeOwnershipInput, managedBillableExtraKBs: null, ownRetrievalUnitAllocation: null });
  assert.equal(r.managedKnowledgeIncrement, null);
  assert.equal(r.sharedRetrievalLayer, null);
  assert.equal(r.sharedKnownComponents, null);
  assert.equal(r.managedKnowledgeUsage, 50);
});

test("unqualified caches, missing counts and impossible minute scopes fail explicitly", () => {
  for (const mutation of [{ cacheScopeQualified: false }, { managedBillableExtraKBs: undefined },
    { singleExtraAttemptShare: 2 }, { knowledgeEnabledMinutes: 10001 },
    { voiceMinutes: 1e308, knowledgeEnabledMinutes: 1e308, retrievalCapacityAllocation: 1.75e308 }]) {
    assert.throws(() => knowledgeOwnershipPlan({ ...knowledgeOwnershipInput, ...mutation }));
  }
});
