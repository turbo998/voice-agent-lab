import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { chromium } from "@playwright/test";

test("QA workbench retains missing evidence, editable units and unclipped bilingual artifacts", async () => {
  const server = await chromium.launchServer({ headless: true });
  const browser = await chromium.connect(server.wsEndpoint());
  try {
    const page = await browser.newPage();
    const requests = [];
    await page.route(/^https?:\/\//, route => { requests.push(route.request().url()); return route.abort(); });
    for (const width of [1200, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(pathToFileURL(resolve("site", "workflows", "qa-coverage.html")).href);
      assert.match(await page.locator("#budget").innerText(), /635\.00/);
      await page.locator("#scenario").selectOption("less-complete");
      const state = JSON.parse(await page.locator("#result").innerText());
      assert.equal(state.decision.populationCompletedCoverage, 0.05);
      assert.equal(state.decision.populationTruePassRate, null);
      await page.locator("#language").click();
      await page.locator("#qaMinutes").fill("1000");
      assert.match(await page.locator("#budget").innerText(), /645\.00/);
      await page.locator("#qaMinutes").fill("");
      assert.match(await page.locator("#budget").innerText(), /^Input error:/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      for (const suffix of ["", ".zh-CN"]) {
        await page.goto(pathToFileURL(resolve("site", "workflows", `qa-coverage-cards${suffix}.html`)).href);
        assert.equal(await page.locator(".card").count(), 7);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.deepEqual(await page.locator(".card").evaluateAll((cards, viewportWidth) => cards.flatMap((card, index) => {
          const box = card.getBoundingClientRect();
          const footer = card.querySelector("footer").getBoundingClientRect();
          const issues = [];
          if (viewportWidth > 960 && (box.width !== 900 || box.height !== 1125)) issues.push(`${index}: geometry`);
          if (card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight) issues.push(`${index}: clipping`);
          for (const child of card.querySelectorAll(".evidence > *")) {
            if (child.getBoundingClientRect().bottom > footer.top) issues.push(`${index}: footer overlap`);
          }
          return issues;
        }), width), []);
      }
    }
    assert.deepEqual(requests, []);
    await page.close();
  } finally { await Promise.all([browser.close(), server.kill()]); }
});
