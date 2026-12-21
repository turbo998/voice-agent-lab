import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { after, before, test } from "node:test";
import { chromium } from "@playwright/test";

const root = resolve("experiments", "enterprise-voice-workflows");
const ids = (await readdir(root)).filter(name => name.endsWith("-page.json")).map(name => name.slice(0, -10));
let browser;
before(async () => { browser = await chromium.launch({ headless: true }); });
after(async () => { await browser?.close(); });
test("sealed synthetic evidence matches source inputs and never supplies real-model scores or latency", async () => {
  for (const id of ids) {
    const report = JSON.parse(await readFile(resolve(root, `${id}.report.json`), "utf8"));
    assert.equal(report.provenance, "synthetic");
    assert.equal(report.modelMeasurements.realAudioP50Ms, null);
    assert.equal(report.modelMeasurements.realAudioP95Ms, null);
    assert.equal(report.modelMeasurements.modelAccuracy, null);
    assert.equal(report.modelMeasurements.modelConfidence, null);
    assert.equal(report.localExecutionCount, report.cases.length * 2);
    assert.ok(report.cases.every(item => item.exactLocalRepeat));
    for (const [file, expected] of Object.entries(report.sourceInputSha256)) {
      const text = (await readFile(resolve(...file.split("/")), "utf8")).replaceAll("\r\n", "\n");
      assert.equal(createHash("sha256").update(text).digest("hex"), expected, `${id}: ${file}`);
    }
  }
});
test("each bilingual seven-card report is offline, exactly 4:5 and unclipped on desktop and mobile", async () => {
  const failures = [];
  for (const id of ids) {
    for (const suffix of ["", ".zh-CN"]) {
      const path = resolve("site", "workflows", `${id}-cards${suffix}.html`);
      const html = await readFile(path, "utf8");
      assert.ok(html.includes('content="default-src \'none\'; style-src \'unsafe-inline\'"'));
      assert.ok(!/<script|<iframe|<img|<link\b/i.test(html));
      for (const width of [1440, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 1000 } });
        const network = [];
        await page.route(/^https?:\/\//, route => { network.push(route.request().url()); return route.abort(); });
        try {
          await page.goto(pathToFileURL(path).href);
          assert.equal(await page.locator("article.card").count(), 7);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
          const clipped = await page.evaluate(() => [...document.querySelectorAll("article.card")].flatMap(card => {
            const box = card.getBoundingClientRect();
            const footer = card.querySelector("footer").getBoundingClientRect();
            const issues = [];
            if (Math.abs(box.width / box.height - 0.8) > 0.002) issues.push("not 4:5");
            for (const node of card.querySelectorAll("h2,p,pre,td,th,aside,footer,blockquote")) {
              const rect = node.getBoundingClientRect();
              if (rect.left < box.left - 1 || rect.right > box.right + 1 || rect.bottom > box.bottom + 1) issues.push(node.textContent.slice(0, 90));
              if (!node.closest("footer") && rect.bottom > footer.top - 1) issues.push(`footer overlap: ${node.textContent.slice(0, 70)}`);
            }
            return issues.map(issue => ({ card: card.dataset.card, issue }));
          }));
          failures.push(...clipped.map(item => ({ id: id + suffix, width, ...item })));
          assert.deepEqual(network, []);
        } finally { await page.close(); }
      }
    }
  }
  assert.deepEqual(failures, []);
});
