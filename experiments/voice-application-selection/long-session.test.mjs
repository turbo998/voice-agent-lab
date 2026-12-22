import assert from "node:assert/strict";
import test from "node:test";
import { longSessionBudget, longSessionInput } from "./long-session.mjs";

test("long-session budgeting separates cached history, summaries and duration delegation", () => {
  const r = longSessionBudget(longSessionInput);
  assert.equal(r.minutes, 10000);
  assert.equal(r.unboundedNative.historyAudio, 612500000);
  assert.equal(r.boundedNative.historyAudio, 95000000);
  assert.equal(r.unboundedNative.total, 8794);
  assert.equal(r.boundedNative.total, 3452);
  assert.equal(r.cascade.total, 1719.52);
  assert.equal(r.durationDelegated.total, 2324.8);
  assert.equal(r.boundedNative.summaryCost, 22);
  assert.equal(r.cascade.summaryCost, 17.6);
  assert.equal(r.measuredAudioLatencyMs, null);
});

test("a one-turn conversation has neither history charges nor invented summary calls", () => {
  const r = longSessionBudget({ ...longSessionInput, turns: 1 });
  assert.equal(r.unboundedNative.historyAudio, 0);
  assert.equal(r.boundedNative.historyAudio, 0);
  assert.equal(r.boundedNative.summaryCalls, 0);
  assert.equal(r.boundedNative.summaryCost, 0);
});

test("cache repricing affects only historical token plans, not duration speech billing", () => {
  const baseline = longSessionBudget(longSessionInput);
  const noCache = longSessionBudget({ ...longSessionInput, cachedHistoryShare: 0 });
  assert.equal(noCache.unboundedNative.total, 22024);
  assert.equal(noCache.boundedNative.total, 5504);
  assert.equal(noCache.durationDelegated.total, baseline.durationDelegated.total);
});

test("missing prices and impossible billing inputs cannot become zero costs", () => {
  for (const mutation of [{ audioInputPerMillion: undefined }, { turns: 0 }, { cachedHistoryShare: 1.1 },
    { delegationCachedTokens: 3001 }, { nativeRetainedTurns: 1.5 }, { summaryEveryTurns: 0 }]) {
    assert.throws(() => longSessionBudget({ ...longSessionInput, ...mutation }));
  }
});
