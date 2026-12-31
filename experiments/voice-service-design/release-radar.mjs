import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

function instant(value) {
  const parsed = typeof value === "string" ? Date.parse(value) : NaN;
  if (!Number.isFinite(parsed)) throw new TypeError("Explicit ISO observation time required");
  return parsed;
}

export function summarizeObservations(records, expectedSources) {
  if (!Array.isArray(records) || !records.length || !Array.isArray(expectedSources) ||
    !expectedSources.length || new Set(expectedSources).size !== expectedSources.length) {
    throw new TypeError("Nonempty observations and unique expected source IDs required");
  }
  const perSource = new Map(expectedSources.map(id => [id, []]));
  let previous = null, maxSampleGapSeconds = 0;
  const sanitizedSamples = records.map(record => {
    const completed = instant(record.sample_completed_at);
    if (previous !== null) {
      if (completed <= previous) throw new RangeError("Observation samples must be strictly chronological");
      maxSampleGapSeconds = Math.max(maxSampleGapSeconds, (completed - previous) / 1000);
    }
    previous = completed;
    if (!Array.isArray(record.sources)) throw new TypeError("Source observations required");
    const seen = new Set();
    const sources = record.sources.map(row => {
      if (!perSource.has(row.source) || seen.has(row.source)) throw new TypeError("Unexpected or duplicate source");
      seen.add(row.source);
      if (instant(row.observed_at) > completed) throw new RangeError("Source observation is after sample completion");
      if (typeof row.url !== "string" || !row.url.startsWith("https://")) throw new TypeError("Public HTTPS source required");
      const clean = { source: row.source, url: row.url, observed_at: row.observed_at, status: row.status };
      if (row.status === 200) {
        if (!/^[a-f0-9]{64}$/.test(row.body_sha256)) throw new TypeError("Successful retrieval needs its content hash");
        clean.body_sha256 = row.body_sha256;
        if (row.releases !== undefined) {
          if (!Array.isArray(row.releases)) throw new TypeError("Explicit release array required");
          clean.releases = row.releases.map(release => {
            instant(release.published_at);
            if (typeof release.tag !== "string" || !release.tag ||
              typeof release.html_url !== "string" || !release.html_url.startsWith("https://github.com/") ||
              typeof release.prerelease !== "boolean") throw new TypeError("Invalid public release metadata");
            return { tag: release.tag, published_at: release.published_at,
              html_url: release.html_url, prerelease: release.prerelease };
          });
        }
      } else if (row.status !== "retrieval_failed" && !(Number.isInteger(row.status) && row.status >= 100 && row.status <= 599)) {
        throw new TypeError("Explicit HTTP or retrieval failure status required");
      }
      perSource.get(row.source).push(clean);
      return clean;
    });
    return { sample_completed_at: record.sample_completed_at, sources };
  });
  const summaries = [...perSource].map(([source, rows]) => {
    const successes = rows.filter(row => row.status === 200);
    const first = successes[0], latest = successes.at(-1);
    const releaseSamples = successes.filter(row => row.releases !== undefined);
    const baselineTags = new Set((releaseSamples[0]?.releases ?? []).map(release => release.tag));
    const newlyObserved = new Map();
    for (const row of releaseSamples.slice(1)) {
      for (const release of row.releases) if (!baselineTags.has(release.tag)) newlyObserved.set(release.tag, release);
    }
    return { source, observations: rows.length, successfulRetrievals: successes.length,
      failedRetrievals: rows.length - successes.length, missingSamples: records.length - rows.length,
      firstSuccessfulAt: first?.observed_at ?? null, lastSuccessfulAt: latest?.observed_at ?? null,
      rawHashComparisons: Math.max(0, successes.length - 1),
      rawHashChanges: successes.slice(1).filter((row, i) => row.body_sha256 !== successes[i].body_sha256).length,
      releaseMetadataObserved: releaseSamples.length > 0,
      firstReleases: releaseSamples[0]?.releases ?? null,
      latestReleases: releaseSamples.at(-1)?.releases ?? null,
      newlyObservedReleaseTags: releaseSamples.length > 1 ? [...newlyObserved.values()] : null,
      warning: "Sampled endpoints only; raw page changes are not capability releases or popularity" };
  });
  return { provenance: "measured_http_retrieval_only", modelPerformanceMeasured: false,
    sampleCount: records.length, expectedSourceCount: expectedSources.length,
    firstSampleAt: records[0].sample_completed_at, lastSampleAt: records.at(-1).sample_completed_at,
    elapsedHours: (instant(records.at(-1).sample_completed_at) - instant(records[0].sample_completed_at)) / 3600000,
    maxSampleGapSeconds, expectedChecks: records.length * expectedSources.length,
    actualChecks: sanitizedSamples.reduce((sum, record) => sum + record.sources.length, 0),
    successfulChecks: summaries.reduce((sum, row) => sum + row.successfulRetrievals, 0),
    sources: summaries, samples: sanitizedSamples,
    limits: "No exhaustive release search, release-body diff, continuous uptime or hottest-project ranking" };
}

export function upgradeEvaluationBudget({ paths, locales, scenarios, repeats, minutesPerRun, ratePerMinute, engineeringHours, hourlyRate }) {
  for (const [name, value] of Object.entries({ paths, locales, scenarios, repeats })) {
    if (!Number.isSafeInteger(value) || value < 1) throw new RangeError(`${name} must be a positive safe integer`);
  }
  for (const [name, value] of Object.entries({ minutesPerRun, ratePerMinute, engineeringHours, hourlyRate })) {
    if (!Number.isFinite(value) || value < 0) throw new RangeError(`${name} must be finite and nonnegative`);
  }
  if (minutesPerRun === 0) throw new RangeError("Positive planned conversation duration required");
  const plannedRuns = paths * locales * scenarios * repeats;
  const plannedMinutes = plannedRuns * minutesPerRun;
  const variableCost = plannedMinutes * ratePerMinute;
  const engineeringCost = engineeringHours * hourlyRate;
  const total = variableCost + engineeringCost;
  if (![plannedRuns, plannedMinutes, variableCost, engineeringCost, total].every(Number.isFinite)) {
    throw new RangeError("Evaluation budget overflow");
  }
  return { provenance: "synthetic", plannedRuns, plannedMinutes, variableCost, engineeringCost, total,
    actualRuns: 0, actualModelCalls: 0, qualityAndLatency: null };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) throw new Error("Usage: node release-radar.mjs <observations.jsonl> <snapshot.json>");
  const records = (await readFile(input, "utf8")).trim().split(/\r?\n/).map(line => JSON.parse(line));
  const summary = summarizeObservations(records, ["openai-live-model", "gemini-live-model",
    "gemini-duplex-model", "livekit-releases", "pipecat-releases"]);
  await writeFile(output, JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify({ samples: summary.sampleCount, checks: summary.actualChecks,
    successful: summary.successfulChecks, elapsedHours: summary.elapsedHours }));
}
