import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { after, before, test } from "node:test";
import { chromium } from "@playwright/test";

let server;
let browser;
before(async () => {
  server = await chromium.launchServer({ headless: true });
  browser = await chromium.connect(server.wsEndpoint());
});
after(async () => {
  await Promise.all([browser?.close(), server?.kill()]);
});

test("mobile lifecycle workbench preserves bilingual review states, explicit cost inputs and offline SVGs", async () => {
  for (const width of [1200, 390, 320]) for (const theme of ["light", "dark"]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const network = [];
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route(/^https?:\/\//, route => { network.push(route.request().url()); return route.abort(); });
    try {
      const url = pathToFileURL(resolve("site", "workflows", "mobile-lifecycle.html"));
      url.searchParams.set("scoutTheme", theme);
      await page.goto(url.href);
      assert.match(await page.locator("#budget").innerText(), /1,960\.00/);
      assert.equal(await page.locator("img").evaluate(img => img.complete && img.naturalWidth === 1440), true);
      await page.locator("#scenario").selectOption("end-unknown");
      const result = JSON.parse(await page.locator("#result").innerText());
      assert.equal(result.decision.localCaptureRecommendation, "stop-local-capture");
      assert.equal(result.decision.cloudClosureConfirmed, false);
      await page.locator("#language").click();
      assert.equal(await page.locator("html").getAttribute("lang"), "en");
      assert.equal(await page.locator("img").getAttribute("src"), "mobile-lifecycle-architecture.svg");
      await page.locator("#cloudMinutes").fill("10000");
      assert.match(await page.locator("#budget").innerText(), /1,800\.00/);
      await page.locator("#cloudMinutes").fill("");
      assert.match(await page.locator("#budget").innerText(), /^Input error:/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.deepEqual(network, []);
      assert.deepEqual(errors, []);
      for (const suffix of ["", ".zh-CN"]) {
        await page.goto(pathToFileURL(resolve("site", `voice-night-2026-12-23${suffix}.html`)).href);
        assert.equal(await page.locator("[data-topic]").count(), 3);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      }
    } finally { await page.close(); }
  }
});

test("mobile architecture artwork matches original official icons and both deck languages retain seven sealed cards", async () => {
  const iconFiles = ["00797-icon-service-Speech-Services.svg", "10042-icon-service-API-Management-Services.svg",
    "10121-icon-service-Azure-Cosmos-DB.svg", "00012-icon-service-Application-Insights.svg"];
  const hashes = new Set(await Promise.all(iconFiles.map(async file => createHash("sha256")
    .update(await readFile(resolve("assets", "vendor", "azure-v25", file))).digest("hex"))));
  for (const suffix of ["", ".zh-CN"]) {
    const svg = await readFile(resolve("site", "workflows", `mobile-lifecycle-architecture${suffix}.svg`), "utf8");
    const icons = [...svg.matchAll(/href="data:image\/svg\+xml;base64,([^"]+)"/g)];
    assert.equal(icons.length, 4);
    for (const [, bytes] of icons) assert.ok(hashes.has(createHash("sha256").update(Buffer.from(bytes, "base64")).digest("hex")));
    const html = await readFile(resolve("site", "workflows", `mobile-lifecycle-cards${suffix}.html`), "utf8");
    assert.equal((html.match(/class="card"/g) ?? []).length, 7);
    assert.ok(html.includes("default-src 'none'; style-src 'unsafe-inline'"));
    assert.ok(!/<script\b|<iframe\b|<img\b/.test(html));
    const reportFile = `mobile-lifecycle${suffix ? "" : ".en"}.report.json`;
    const report = (await readFile(resolve("experiments", "voice-application-selection", reportFile), "utf8")).replaceAll("\r\n", "\n");
    assert.ok(html.includes(createHash("sha256").update(report).digest("hex")));
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    try {
      await page.goto(pathToFileURL(resolve("site", "workflows", `mobile-lifecycle-architecture${suffix}.svg`)).href);
      assert.deepEqual(await page.locator("svg text").evaluateAll(nodes => nodes.filter(node => {
        const box = node.getBBox();
        return box.x < 0 || box.x + box.width > 1440 || box.y < 0 || box.y + box.height > 960;
      }).map(node => node.textContent)), []);
      for (const width of [1200, 390, 320]) {
        await page.setViewportSize({ width, height: 1000 });
        await page.goto(pathToFileURL(resolve("site", "workflows", `mobile-lifecycle-cards${suffix}.html`)).href);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        assert.deepEqual(await page.locator(".card").evaluateAll((cards, viewportWidth) => cards.flatMap((card, index) => {
          const box = card.getBoundingClientRect();
          const footer = card.querySelector("footer").getBoundingClientRect();
          const failures = [];
          if (viewportWidth > 960 && (box.width !== 900 || box.height !== 1125)) failures.push(`${index}: desktop geometry`);
          if (card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight) failures.push(`${index}: clipping`);
          for (const child of card.querySelectorAll(".evidence > *")) {
            if (child.getBoundingClientRect().bottom > footer.top) failures.push(`${index}: footer overlap`);
          }
          return failures;
        }), width), []);
      }
    } finally { await page.close(); }
  }
});
