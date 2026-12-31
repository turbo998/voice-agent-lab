import assert from "node:assert/strict";
import test from "node:test";
import { summarizeObservations, upgradeEvaluationBudget } from "./release-radar.mjs";

const release = { tag: "v1", published_at: "2026-12-20T00:00:00Z",
  html_url: "https://github.com/example/voice/releases/tag/v1", prerelease: false };
const sample = (minute, rows) => ({ sample_completed_at: `2026-12-31T23:${minute}:30+08:00`, sources: rows });
const row = (minute, extra = {}) => ({ source: "releases", url: "https://api.github.com/repos/example/voice/releases",
  observed_at: `2026-12-31T23:${minute}:00+08:00`, status: 200, body_sha256: "a".repeat(64),
  releases: [release], ...extra });

test("retrieval failure and missing samples stay visible rather than becoming successful observations", () => {
  const result = summarizeObservations([sample("00", [row("00")]),
    sample("30", [{ source: "releases", url: row("30").url, observed_at: row("30").observed_at,
      status: "retrieval_failed", error: "Private machine detail must not be archived" }])], ["releases", "other"]);
  assert.equal(result.expectedChecks, 4);
  assert.equal(result.actualChecks, 2);
  assert.equal(result.successfulChecks, 1);
  assert.equal(result.sources[0].failedRetrievals, 1);
  assert.equal(result.sources[1].missingSamples, 2);
  assert.equal(result.sources[0].newlyObservedReleaseTags, null);
  assert.equal(JSON.stringify(result).includes("Private machine detail"), false);
});

test("raw content changes do not become new releases without a new observed tag", () => {
  const result = summarizeObservations([sample("00", [row("00")]),
    sample("30", [row("30", { body_sha256: "b".repeat(64) })])], ["releases"]);
  assert.equal(result.sources[0].rawHashChanges, 1);
  assert.deepEqual(result.sources[0].newlyObservedReleaseTags, []);
  assert.equal(result.modelPerformanceMeasured, false);
});

test("sanitized archived samples reproduce the summary without private retrieval fields", () => {
  const first = summarizeObservations([sample("00", [row("00")]),
    sample("30", [row("30", { body_sha256: "b".repeat(64), transport_detail: "not archived" })])], ["releases"]);
  const reproduced = summarizeObservations(first.samples, ["releases"]);
  assert.deepEqual(reproduced, first);
  assert.equal(JSON.stringify(reproduced).includes("not archived"), false);
});

test("new release metadata retains publication time and prerelease status without author bylines", () => {
  const added = { ...release, tag: "v2-beta", prerelease: true, author: "not archived" };
  const result = summarizeObservations([sample("00", [row("00")]),
    sample("30", [row("30", { releases: [added, release] })])], ["releases"]);
  assert.equal(result.sources[0].newlyObservedReleaseTags[0].prerelease, true);
  assert.equal(result.sources[0].newlyObservedReleaseTags[0].published_at, release.published_at);
  assert.equal("author" in result.sources[0].newlyObservedReleaseTags[0], false);
  assert.throws(() => summarizeObservations([sample("30", [row("30")]),
    sample("00", [row("00")])], ["releases"]), RangeError);
});

test("upgrade budget is a plan with zero actual runs, not a model benchmark", () => {
  const result = upgradeEvaluationBudget({ paths: 3, locales: 3, scenarios: 8, repeats: 3,
    minutesPerRun: 4, ratePerMinute: 0.12, engineeringHours: 16, hourlyRate: 80 });
  assert.equal(result.plannedRuns, 216);
  assert.equal(result.plannedMinutes, 864);
  assert.equal(result.total, 1383.68);
  assert.equal(result.actualRuns, 0);
  assert.equal(result.qualityAndLatency, null);
  assert.throws(() => upgradeEvaluationBudget({ paths: 0, locales: 3, scenarios: 8, repeats: 3,
    minutesPerRun: 4, ratePerMinute: 0.12, engineeringHours: 16, hourlyRate: 80 }), RangeError);
});
