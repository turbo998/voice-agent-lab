import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateReceipt, estimateCost } from "./receipt.mjs";

const ready = {
  tenant: "tenant-demo", session: "session-demo", destination: "queue-demo",
  receiptTenant: "tenant-demo", receiptSession: "session-demo", receiptDestination: "queue-demo",
  version: 2, receiptVersion: 2, nowMs: 100, expiresMs: 200,
  authenticatedReader: true, desktopAcknowledged: true, mediaConnected: true, ownerAccepted: true,
};
const mutations = [
  ["tenant", { receiptTenant: "wrong-tenant" }],
  ["session", { receiptSession: "wrong-session" }],
  ["destination", { receiptDestination: "wrong-queue" }],
  ["version", { receiptVersion: 1 }],
  ["expiry", { nowMs: 200 }],
  ["authentication", { authenticatedReader: false }],
  ["desktop", { desktopAcknowledged: false }],
  ["media", { mediaConnected: false }],
  ["owner", { ownerAccepted: false }],
];
const scenarios = [
  ["complete-receipt", {}], ["desktop-not-read", { desktopAcknowledged: false }],
  ["stale-after-interruption", { receiptVersion: 1 }], ["wrong-tenant", { receiptTenant: "wrong-tenant" }],
  ["wrong-queue", { receiptDestination: "wrong-queue" }], ["expired", { nowMs: 200 }],
  ["media-not-connected", { mediaConnected: false }], ["owner-declined", { ownerAccepted: false }],
].map(([id, change]) => {
  const input = { ...ready, ...change };
  const actual = evaluateReceipt(input);
  const expected = id === "complete-receipt";
  assert.equal(actual.releaseAiLeg, expected);
  return { id, input, expected, actual, providerEventOnly: input.mediaConnected,
    providerEventOnlyMiss: input.mediaConnected !== expected };
});
let unsafeBaseline = 0;
let unsafeReceipt = 0;
let orderStable = 0;
const combinations = 2 ** mutations.length;
for (let mask = 0; mask < combinations; mask++) {
  const input = { ...ready };
  for (let bit = 0; bit < mutations.length; bit++) {
    if (mask & (1 << bit)) Object.assign(input, mutations[bit][1]);
  }
  const expected = mask === 0;
  const actual = evaluateReceipt(input);
  assert.equal(actual.releaseAiLeg, expected);
  if (input.mediaConnected && !expected) unsafeBaseline++;
  if (actual.releaseAiLeg && !expected) unsafeReceipt++;
  const reversed = evaluateReceipt(Object.fromEntries(Object.entries(input).reverse()));
  if (JSON.stringify(actual) === JSON.stringify(reversed)) orderStable++;
}
const costInputs = { minutes: 10_000, nativeRate: 0.12, cascadeRate: 0.07, nativeShare: 0.6,
  channelRate: 0.015, operationsRate: 0.01, fixedCost: 200, humanMinutes: 3000, humanRate: 0.5 };
const source = (await readFile(new URL("./receipt.mjs", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const report = {
  report_id: "voice-handoff-receipt", provenance: "synthetic", independently_reproduced: false,
  model_calls: 0, provider_calls: 0, source_sha256: createHash("sha256").update(source).digest("hex"),
  protocol: "Deterministic receipt predicate; synthetic failure injection, not a model or provider benchmark.",
  hardware: "Local Node.js; no inference hardware used; no measured audio latency.",
  scenarios, exhaustive: { combinations, unsafeBaseline, unsafeReceipt, orderStable },
  latency: {
    provenance: "synthetic", unit: "ms", statistic: "deterministic schedule, no measured repeats",
    assumptions: { contextRead: 80, desktopPreparation: 120, operatorAcceptance: 1500, queuePerSession: 2 },
    rows: [1, 10, 100].map(sessions => ({ sessions,
      parallel: 120 + 1500 + sessions * 2, serial: 80 + 120 + 1500 + sessions * 2 })),
  },
  first_audio_latency_ms: null,
  costs: {
    provenance: "synthetic", currency: "USD", scope: "10,000 AI-connected minutes plus 3,000 human minutes",
    assumptions: costInputs,
    native: estimateCost({ ...costInputs, nativeShare: 1 }),
    cascade: estimateCost({ ...costInputs, nativeShare: 0 }),
    hybrid: estimateCost(costInputs),
  },
  capacity: { provenance: "synthetic", arrivalCallsPerMinute: 30, averageCallMinutes: 4,
    meanConcurrent: 120, headroomFactor: 1.25, proposedSlots: 150,
    note: "Little's law mean plus illustrative headroom, not a peak-concurrency guarantee." },
};
await writeFile(new URL("./report.json", import.meta.url), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify({ report: fileURLToPath(new URL("./report.json", import.meta.url)),
  combinations, unsafeBaseline, unsafeReceipt, orderStable }));
