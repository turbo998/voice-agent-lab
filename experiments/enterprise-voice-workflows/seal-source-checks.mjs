import { readFile, writeFile } from "node:fs/promises";
const [inputPath, stopAt] = process.argv.slice(2);
if (!inputPath || !Number.isFinite(Date.parse(stopAt))) throw new Error("Provide observation JSONL and explicit end timestamp");
const allowed = new Set([
  "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment",
  "https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/send-image-input-voice-agent",
  "https://aistudio.google.com/docs/models/gemini-live-duplex-1",
]);
const text = (await readFile(inputPath, "utf8")).replace(/^\uFEFF/, "").trim();
if (!text) throw new Error("No source observations");
const observations = text.split(/\r?\n/).map(line => {
  const row = JSON.parse(line);
  if (!allowed.has(row.url) || !Number.isFinite(Date.parse(row.checked_at))) throw new Error("Unexpected source metadata");
  if (row.status === 200 && !/^[0-9a-f]{64}$/.test(row.sha256)) throw new Error("Successful observation has no content hash");
  return { checked_at: row.checked_at, url: row.url, status: row.status,
    bytes: row.bytes ?? null, sha256: row.sha256 ?? null, last_modified: row.last_modified ?? null };
});
const report = {
  kind: "official_public_document_metadata", shift: "2026-12-21",
  collection_complete: Date.now() >= Date.parse(stopAt), stop_at: stopAt,
  live_provider_calls: 0, real_model_performance: "not_measured",
  warning: "HTML byte changes do not prove semantic product changes. Metadata stability does not prove service availability. No raw HTML or customer content retained.",
  sources: [...allowed].map(url => {
    const records = observations.filter(x => x.url === url);
    const ok = records.filter(x => x.status === 200);
    return { url, observations: records.length, successful: ok.length,
      unconfirmed: records.length - ok.length, distinct_html_hashes: [...new Set(ok.map(x => x.sha256))] };
  }),
  observations,
};
const serialized = JSON.stringify(report, null, 2) + "\n";
await writeFile(new URL("./source-checks.json", import.meta.url), serialized);
await writeFile(new URL("../../site/workflows/source-checks.json", import.meta.url), serialized);
console.log(JSON.stringify({ complete: report.collection_complete, observations: observations.length,
  realModelMeasurements: false }));
