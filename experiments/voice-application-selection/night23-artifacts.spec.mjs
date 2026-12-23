import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "@playwright/test";

test.setTimeout(180000);
const workbenches = [
  { id: "staging-boundary", budget: "320.96", scenario: "hard-isolation", input: "audioMinutes", changed: "0", total: "300.96",
    check: value => { assert.equal(value.decision.status, "hold-environment-review"); assert.equal(value.decision.actualSecretsRead, 0); } },
  { id: "simulation-plane", budget: "272.00", scenario: "text", input: "audioMinutes", changed: "0", total: "263.00",
    check: value => { assert.equal(value.decision.status, "hold-test-plan-review"); assert.equal(value.decision.actualProviderCalls, 0); } },
  { id: "mobile-lifecycle", budget: "1,960.00", scenario: "end-unknown", input: "cloudMinutes", changed: "10000", total: "1,800.00",
    check: value => { assert.equal(value.decision.localCaptureRecommendation, "stop-local-capture"); assert.equal(value.decision.cloudClosureConfirmed, false); } },
  { id: "qa-coverage", budget: "635.00", scenario: "less-complete", input: "qaMinutes", changed: "1000", total: "645.00",
    check: value => { assert.equal(value.decision.populationCompletedCoverage, 0.05); assert.equal(value.decision.populationTruePassRate, null); } },
  { id: "fallback-scope", budget: "1,722.00", scenario: "duplex", input: "reserve", changed: "0", total: "1,122.00",
    check: value => { assert.equal(value.decision.status, "hold-backup-route-review"); assert.equal(value.decision.providerSwitchExecuted, false); } },
  { id: "contact-memory", budget: "614.00", scenario: "phone-only", input: "saveRuns", changed: "0", total: "607.00",
    check: value => { assert.equal(value.decision.status, "hold-context-review"); assert.equal(value.decision.contextReadExecuted, false); } },
];
for (const item of workbenches) {
  test(`${item.id}: actual offline bilingual states, costs and responsive viewports`, async ({ page }) => {
    const network = [], errors = [];
    await page.route(/^https?:\/\//, route => { network.push(route.request().url()); return route.abort(); });
    page.on("pageerror", error => errors.push(error.message));
    for (const width of [1200, 390, 320]) for (const theme of ["light", "dark"]) {
      await page.setViewportSize({ width, height: 1100 });
      const url = pathToFileURL(resolve("site", "workflows", `${item.id}.html`));
      url.searchParams.set("scoutTheme", theme);
      await page.goto(url.href);
      assert.ok((await page.locator("#budget").innerText()).includes(item.budget));
      await page.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
      if (["simulation-plane", "staging-boundary"].includes(item.id) && width === 390 && theme === "light") {
        await page.screenshot({ path: test.info().outputPath(`${item.id}-mobile.png`), fullPage: true });
      }
      await page.locator("#scenario").selectOption(item.scenario);
      item.check(JSON.parse(await page.locator("#result").innerText()));
      await page.locator("#language").click();
      assert.equal(await page.locator("html").getAttribute("lang"), "en");
      await page.locator(`#${item.input}`).fill(item.changed);
      assert.ok((await page.locator("#budget").innerText()).includes(item.total));
      await page.locator(`#${item.input}`).fill("");
      assert.match(await page.locator("#budget").innerText(), /^Input error:/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    assert.deepEqual(network, []); assert.deepEqual(errors, []);
  });
}

test("curated portal, official artwork and actual seven-card exports retain their contracts", async ({ page }) => {
  test.setTimeout(360000);
  for (const suffix of ["", ".zh-CN"]) for (const width of [1200, 390, 320]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.goto(pathToFileURL(resolve("site", `voice-night-2026-12-23${suffix}.html`)).href);
    assert.ok(await page.locator("[data-topic]").count() >= 10);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  const icons = ["00797-icon-service-Speech-Services.svg", "10042-icon-service-API-Management-Services.svg",
    "10121-icon-service-Azure-Cosmos-DB.svg", "00012-icon-service-Application-Insights.svg",
    "10836-icon-service-Azure-Service-Bus.svg", "03438-icon-service-Azure-OpenAI.svg"];
  const hashes = new Set(await Promise.all(icons.map(async file => createHash("sha256")
    .update(await readFile(resolve("assets", "vendor", "azure-v25", file))).digest("hex"))));
  for (const { id } of workbenches) for (const suffix of ["", ".zh-CN"]) {
    const svgPath = resolve("site", "workflows", `${id}-architecture${suffix}.svg`);
    const svg = await readFile(svgPath, "utf8");
    for (const [, value] of svg.matchAll(/href="data:image\/svg\+xml;base64,([^"]+)"/g)) {
      assert.ok(hashes.has(createHash("sha256").update(Buffer.from(value, "base64")).digest("hex")));
    }
    await page.goto(pathToFileURL(svgPath).href);
    assert.deepEqual(await page.locator("text").evaluateAll(nodes => nodes.filter(node => {
      const box = node.getBBox();
      return box.x < 0 || box.x + box.width > 1440 || box.y < 0 || box.y + box.height > 960;
    }).map(node => node.textContent)), []);
    assert.deepEqual(await page.locator("svg > g > g").evaluateAll(groups => groups.flatMap(group => {
      const box = group.querySelector("rect").getBBox();
      return [...group.querySelectorAll("text")].filter(node => {
        const bounds = node.getBBox();
        return bounds.x < box.x || bounds.x + bounds.width > box.x + box.width - 8;
      }).map(node => node.textContent);
    })), []);
    const deck = resolve("site", "workflows", `${id}-cards${suffix}.html`);
    const html = await readFile(deck, "utf8");
    const report = (await readFile(resolve("experiments", "voice-application-selection",
      `${id}${suffix ? "" : ".en"}.report.json`), "utf8")).replaceAll("\r\n", "\n");
    assert.ok(html.includes(createHash("sha256").update(report).digest("hex")));
    for (const width of [1200, 390, 320]) {
      await page.setViewportSize({ width, height: 1100 });
      await page.goto(pathToFileURL(deck).href);
      assert.equal(await page.locator(".card").count(), 7);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const issues = await page.locator(".card").evaluateAll((cards, viewportWidth) => cards.flatMap((card, index) => {
        const box = card.getBoundingClientRect(), footer = card.querySelector("footer").getBoundingClientRect();
        const issues = [];
        if (viewportWidth > 960 && (box.width !== 900 || box.height !== 1125)) issues.push(`${index}: geometry`);
        if (card.scrollWidth > card.clientWidth || card.scrollHeight > card.clientHeight) issues.push(
          `${index}: clipping ${card.scrollWidth}/${card.clientWidth}w ${card.scrollHeight}/${card.clientHeight}h`);
        for (const child of card.querySelectorAll(".evidence > *")) {
          if (child.getBoundingClientRect().bottom > footer.top) issues.push(`${index}: footer overlap`);
        }
        return issues;
      }), width);
      if (issues.length) await page.screenshot({ path: test.info().outputPath(`${id}${suffix}-${width}.png`), fullPage: true });
      assert.deepEqual(issues, [], `${id}${suffix}@${width}`);
    }
  }
});
