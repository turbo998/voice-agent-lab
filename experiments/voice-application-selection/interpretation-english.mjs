import { readFile, writeFile } from "node:fs/promises";
const r = JSON.parse(await readFile(new URL("./interpretation.report.json", import.meta.url)));
r.locale = "en";
r.title = "Revision-aware interpretation · synthetic 7-card evidence";
const [overview, deep, matrix, protocol, robustness, latency, take] = r.cards;
Object.assign(overview, {
  headline: "Streaming translation cannot authorize an action item",
  subtitle: "Separate audible interpretation, stable source evidence and approved decisions.",
  columns: [
    { title: "Scenarios / gates", lines: ["International meetings", "Three target languages", "Revise provisional captions", "Review amounts and negations"] },
    { title: "Structured input", code: '{\n  "segment": "demo-1",\n  "revision": 2,\n  "text": "Do not renew",\n  "final": true\n}' },
    { title: "Outputs", lines: ["Model calls: 0", "Tokens: not measured", "Audio latency: null", "Confirmed action: pending"] },
  ],
  notes: ["SYNTHETIC DEMO · Local architecture budget, no inference/audio tests; independently_reproduced=false."],
});
Object.assign(deep, {
  headline: "One correction must update captions and the draft decision",
  subtitle: "Renew becomes do not renew; early audio cannot authorize renewal.",
  decisions: [
    { field: "caption", answer: "Show provisional text, then identify the correction", evidence: "Application revision policy, not model scoring", action: "Confirm" },
    { field: "spoken translation", answer: "Played audio cannot be recalled; issue an explicit correction", evidence: "Interaction constraint", action: "Confirm" },
    { field: "action item", answer: "Keep draft pending chair approval of non-renewal", evidence: "Business authorization", action: "Send to a human" },
  ],
  notes: ["Final transcript does not mean legally or operationally approved."],
});
Object.assign(matrix, {
  headline: "Four synthetic cases cover high-impact meeting mistakes",
  subtitle: "Planned PoC acceptance cases, not completed model tests.",
  rows: [
    ["Negation revision", "Renew or not?", "Use corrected version", "Chair review"],
    ["Spoken amount correction", "15 or 50?", "Flag for verification", "Human check"],
    ["Unnamed owner", "Who owns the action?", "owner=null", "Assign owner"],
    ["Provisional caption", "Publish action now?", "No direct publication", "Approve first"],
  ],
  notes: ["Measured results: pending; no provider calls.", "✕ Provisional text becoming a commitment is an injected failure path to test, not an observed model error."],
});
Object.assign(protocol, {
  headline: "Separate interpretation data from minutes control",
  subtitle: "The specialized translator does not need execution authority.",
  notes: ["Gemini 4 Live Translate documents no function calling or structured outputs. Minutes require an independent service; see FAQ sources."],
});
Object.assign(robustness, {
  headline: "Untested perturbations must not become zero deltas",
  subtitle: "Use identical source cases and language paths; retain pending results.",
  rows: [
    ["Negation / spoken correction", "pending", "pending", "not measured"],
    ["Same sentence, different accents", "pending", "pending", "not measured"],
    ["Reconnect / duplicate captions", "pending", "pending", "not measured"],
  ],
  notes: ["Missing results are not zero. Synthetic cases alone do not establish semantic robustness."],
});
Object.assign(latency, {
  headline: "Parallel fan-out cannot remove semantic waiting",
  subtitle: "Synthetic budget: 500 ms per target plus 300 ms source processing.",
  primaryLabel: "Parallel targets", baselineLabel: "Serial targets",
  notes: ["SYNTHETIC schedule: parallel=300+500; serial=300+targets×500. Not provider latency, P50/P95 or a real concurrency test."],
});
Object.assign(take, {
  headline: "Stream low-risk understanding; trace business decisions",
  subtitle: "Target count, session limits and review costs matter beyond first audio.",
  good: ["International meeting comprehension", "Revision-aware captions", "Cited minutes drafts", "Dedicated interpretation plus independent minutes"],
  bad: ["Automatic renewal/payment from audio", "Unreviewed voice replication", "Provisional captions treated as final", "Provider rankings without measurements"],
  notes: ["Published unit prices are sourced. Input minutes and output ratios are synthetic assumptions; actual audio tokens and contracts determine bills."],
});
await writeFile(new URL("./interpretation.en.report.json", import.meta.url), JSON.stringify(r, null, 2) + "\n");
