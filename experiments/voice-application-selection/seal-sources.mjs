import { readFile, writeFile } from "node:fs/promises";
const [input, stopAfter] = process.argv.slice(2);
if (!input || !stopAfter || !Number.isFinite(Date.parse(stopAfter))) {
  throw new Error("Usage: node seal-sources.mjs <observations.jsonl> <stop-after ISO timestamp>");
}
const allowed = new Set(["https://www.retellai.com/pricing", "https://vapi.ai/pricing",
  "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to"]);
const rows = (await readFile(input, "utf8")).replace(/^\uFEFF/, "").trim().split(/\r?\n/).map(line => {
  const r = JSON.parse(line);
  if (!allowed.has(r.url) || !Number.isFinite(Date.parse(r.observed_at))) throw new Error("Invalid public-source record");
  if (r.status === 200 && !/^[0-9a-f]{64}$/.test(r.sha256)) throw new Error("Successful observation must include its content hash");
  return { observed_at: r.observed_at, url: r.url, status: r.status,
    sha256: r.sha256 ?? null, bytes: r.bytes ?? null, last_modified: r.last_modified ?? null };
});
const result = {
  kind: "public_document_revision_metadata",
  description: "Decoded public HTML UTF-8 hashes only; no raw page content. Not cloud, speech or model measurements.",
  real_model_measurements: false, collection_complete: Date.now() >= Date.parse(stopAfter),
  stop_after: stopAfter, observed_from: rows[0].observed_at, observed_to: rows.at(-1).observed_at,
  sources: [...allowed].map(url => {
    const found = rows.filter(x => x.url === url);
    const successful = found.filter(x => x.status === 200);
    const hashes = [...new Set(successful.map(x => x.sha256))];
    return { url, observations: found.length, successful: successful.length,
      unconfirmed: found.length - successful.length, observed_hashes: hashes,
      byte_change_observed: successful.length ? hashes.length > 1 : null };
  }),
  observations: rows,
};
await writeFile(new URL("./source-observations.json", import.meta.url), JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify({ complete: result.collection_complete, observations: rows.length,
  from: result.observed_from, to: result.observed_to }));
