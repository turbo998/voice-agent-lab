import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const input = process.argv[2];
assert.ok(input, "Usage: node upstream-snapshot.mjs <private-observations.jsonl>");
const first = (await readFile(input, "utf8")).split(/\r?\n/).find(line => line.trim());
assert.ok(first, "one completed observation is required");
const observation = JSON.parse(first);
const observedMs = Date.parse(observation.completedAt);
assert.ok(Number.isFinite(observedMs));
assert.equal(observation.repositories.length, 4);
assert.deepEqual(new Set(observation.repositories.map(item => item.repo)),
  new Set(["livekit/agents", "pipecat-ai/pipecat", "openai/openai-agents-python", "googleapis/python-genai"]));
const bjtDay = date => new Date(Date.parse(date) + 8 * 3600000).toISOString().slice(0, 10);
const records = observation.repositories.map(item => {
  const release = item.releases[0];
  if (!release) return { repository: item.repo, firstReturnedRelease: null, within24Hours: null };
  assert.ok(release.url.startsWith(`https://github.com/${item.repo}/releases/`));
  assert.equal(typeof release.tag, "string");
  const publishedMs = Date.parse(release.publishedAt);
  assert.ok(Number.isFinite(publishedMs) && publishedMs <= observedMs, "release time must not be in the future");
  return {
    repository: item.repo,
    firstReturnedRelease: { id: release.id, tag: release.tag, url: release.url,
      publishedAt: release.publishedAt, publishedBjtDay: bjtDay(release.publishedAt),
      prerelease: release.prerelease,
      releaseBodySha256: createHash("sha256").update(String(release.body).replaceAll("\r\n", "\n")).digest("hex") },
    within24Hours: observedMs - publishedMs <= 24 * 3600000,
  };
});
const snapshot = {
  schema: 1, shiftDate: "2026-12-23", observedAt: observation.completedAt,
  observationBjtDay: bjtDay(observation.completedAt),
  retrievalScope: "Four selected public repositories; latest three non-draft records requested, first returned release shown.",
  exclusions: "No authors, raw release bodies, private URLs, popularity/velocity metrics, vendor prices or product-performance measurements.",
  records, within24HourCount: records.filter(r => r.within24Hours === true).length,
  repositoryCount: records.length, performanceIndependentlyReproduced: false,
};
await writeFile(new URL("./upstream-2026-12-23.snapshot.json", import.meta.url), JSON.stringify(snapshot, null, 2) + "\n");
console.log(JSON.stringify({ records: records.length, within24Hours: snapshot.within24HourCount, observedAt: snapshot.observedAt }));
