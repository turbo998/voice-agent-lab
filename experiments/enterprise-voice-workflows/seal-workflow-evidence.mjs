import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

const args = process.argv.slice(2);
const verify = args[0] === "--verify";
const ids = verify ? args.slice(1) : args;
if (!ids.length || new Set(ids).size !== ids.length || ids.some(id => !/^[a-z0-9-]+$/.test(id))) throw new Error("Provide unique workflow IDs");
const hash = bytes => createHash("sha256").update(bytes.toString("utf8").replaceAll("\r\n", "\n")).digest("hex");
const root = resolve("experiments", "enterprise-voice-workflows");
const gitBase = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const browserServer = await chromium.launchServer({ headless: true });
try {
  const browser = await chromium.connect(browserServer.wsEndpoint());
  for (const id of ids) {
    const spec = JSON.parse(await readFile(resolve(root, `${id}-page.json`), "utf8"));
    const sourceHashes = {};
    for (const file of [spec.model, spec.controller, `${id}-page.json`]) {
      sourceHashes[`experiments/enterprise-voice-workflows/${file}`] = hash(await readFile(resolve(root, file)));
    }
    for (const file of [`${id}.html`, `${id}-architecture.svg`, `${id}-architecture.zh-CN.svg`]) {
      sourceHashes[`site/workflows/${file}`] = hash(await readFile(resolve("site", "workflows", file)));
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    const network = [];
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route(/^https?:\/\//, route => { network.push(route.request().url()); return route.abort(); });
    try {
      await page.goto(pathToFileURL(resolve("site", "workflows", `${id}.html`)).href);
      const inputs = Object.fromEntries(spec.inputs.map(input => [input.id, input.value]));
      const budgetUsd = await page.evaluate(input => calculateCost(input), inputs);
      assert.ok(Number.isFinite(budgetUsd) && budgetUsd >= 0);
      const cases = [];
      for (const scenario of spec.scenarios) {
        await page.locator("#scenario").selectOption(scenario.id);
        const output = JSON.parse(await page.locator("#result").innerText());
        const repeated = await page.evaluate(caseId => JSON.parse(JSON.stringify(runScenario(caseId))), scenario.id);
        assert.deepEqual(repeated, output, `${id}/${scenario.id} exact local repeat`);
        cases.push({ id: scenario.id, label: { zh: scenario.zh, en: scenario.en }, output, exactLocalRepeat: true });
      }
      const scale = [];
      for (const multiplier of [0.5, 1, 2]) {
        const scaled = { ...inputs, [spec.inputs[0].id]: spec.inputs[0].value * multiplier };
        scale.push({ multiplier, changedInput: spec.inputs[0].id, changedValue: scaled[spec.inputs[0].id],
          budgetUsd: await page.evaluate(input => calculateCost(input), scaled) });
      }
      assert.deepEqual(network, [], `${id} must not make provider calls`);
      assert.deepEqual(errors, [], `${id} browser errors`);
      const payload = {
        schema: "enterprise-voice-synthetic-evidence-v1", id, provenance: "synthetic",
        independently_reproduced: false,
        scope: "Local deterministic workflow execution and hypothetical cost arithmetic, not a model benchmark",
        title: spec.title, summary: spec.summary, costNote: spec.costNote, limitations: spec.limitations, notes: spec.notes,
        sourceInputSha256: sourceHashes, defaultInputs: inputs, defaultBudgetUsd: budgetUsd, scale, cases,
        localRunsPerCase: 2, localExecutionCount: cases.length * 2,
        modelMeasurements: { providerCalls: 0, realAudioP50Ms: null, realAudioP95Ms: null, modelAccuracy: null, modelConfidence: null },
        runtime: { node: process.version, platform: process.platform, browser: browser.version() },
      };
      const target = resolve(root, `${id}.report.json`);
      if (verify) {
        const prior = JSON.parse(await readFile(target, "utf8"));
        const { collectedAt: _collectedAt, gitBaseRevision: _gitBaseRevision, ...preserved } = prior;
        assert.deepEqual(payload, preserved, `${id} sealed inputs/results drifted`);
      } else {
        await writeFile(target, JSON.stringify({ ...payload, collectedAt: new Date().toISOString(), gitBaseRevision: gitBase }, null, 2) + "\n");
      }
      console.log(JSON.stringify({ id, mode: verify ? "verified" : "sealed", cases: cases.length, executions: payload.localExecutionCount, budgetUsd }));
    } finally { await page.close(); }
  }
} finally { await browserServer.kill(); }
