import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { chromium } from "@playwright/test";

test("offline regional workbench distinguishes new routes, recovery, policy and unknown writes", async () => {
  const browser = await chromium.launch({ headless: true });
  let page;
  try {
    page = await browser.newPage({ viewport: { width: 1200, height: 1000 } });
    const requests = [];
    page.on("request", r => requests.push(r.url()));
    await page.setContent(await readFile(resolve("site", "economics", "regional-workbench.html"), "utf8"));
    assert.equal(await page.locator("#candidate").textContent(), "region-a");
    await page.locator("#primary-healthy").uncheck();
    assert.equal(await page.locator("#candidate").textContent(), "region-b");
    assert.equal(await page.locator("#slots").textContent(), "40");
    await page.locator("#cross-region").uncheck();
    assert.equal(await page.locator("#candidate").textContent(), "无 / None");
    await page.locator("#cross-region").check();
    await page.locator("#kind").selectOption("active_recovery");
    assert.match(await page.locator("#summary").textContent(), /Trusted recovery required/);
    await page.locator("#recovery-identity").check();
    await page.locator("#unknown-business").check();
    assert.match(await page.locator("#summary").textContent(), /not seamless migration/);
    assert.match(await page.locator("#business").textContent(), /hold writes/);
    await page.locator("#model-slots").fill("0");
    assert.equal(await page.locator("#candidate").textContent(), "无 / None");
    await page.locator("#minutes").fill("");
    assert.equal(await page.locator("#error").isVisible(), true);
    assert.equal(await page.locator("#cost").textContent(), "");
    for (const width of [390, 320]) {
      await page.setViewportSize({ width, height: 844 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    assert.deepEqual(requests, []);
    assert.equal(await page.locator("form,iframe").count(), 0);
  } finally {
    if (page) await page.close();
    await browser.close();
  }
});
