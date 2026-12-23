import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { chromium } from "@playwright/test";

test("fallback artifacts keep unsupported modes blocked and partial budgets editable", async () => {
  const server = await chromium.launchServer({ headless: true });
  const browser = await chromium.connect(server.wsEndpoint());
  try {
    const page = await browser.newPage();
    const network = [];
    await page.route(/^https?:\/\//, route => { network.push(route.request().url()); return route.abort(); });
    for (const width of [1200, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.goto(pathToFileURL(resolve("site", "workflows", "fallback-scope.html")).href);
      assert.match(await page.locator("#budget").innerText(), /1,722\.00/);
      await page.locator("#scenario").selectOption("duplex");
      const state = JSON.parse(await page.locator("#result").innerText());
      assert.equal(state.decision.status, "hold-backup-route-review");
      assert.equal(state.decision.providerSwitchExecuted, false);
      await page.locator("#language").click();
      await page.locator("#reserve").fill("0");
      assert.match(await page.locator("#budget").innerText(), /1,122\.00/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      for (const suffix of ["", ".zh-CN"]) {
        await page.goto(pathToFileURL(resolve("site", "workflows", `fallback-scope-cards${suffix}.html`)).href);
        assert.equal(await page.locator(".card").count(), 7);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.deepEqual(await page.locator(".card").evaluateAll((cards, viewportWidth) => cards.flatMap((card, index) => {
          const box = card.getBoundingClientRect();
          const footer = card.querySelector("footer").getBoundingClientRect();
          const problems = [];
          if (viewportWidth > 960 && (box.width !== 900 || box.height !== 1125)) problems.push(`${index}: geometry`);
          if (card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight) problems.push(`${index}: clipping`);
          for (const child of card.querySelectorAll(".evidence > *")) {
            if (child.getBoundingClientRect().bottom > footer.top) problems.push(`${index}: footer overlap`);
          }
          return problems;
        }), width), []);
      }
    }
    assert.deepEqual(network, []);
    await page.close();
  } finally { await Promise.all([browser.close(), server.kill()]); }
});
