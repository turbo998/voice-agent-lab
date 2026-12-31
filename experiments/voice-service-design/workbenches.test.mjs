import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import test from "node:test";
import { chromium } from "@playwright/test";

test("offline workbenches execute real local models, reject invalid inputs and preserve official icons", async () => {
  const directory = resolve("site", "service-design");
  const pages = (await readdir(directory)).filter(name => name.endsWith("-workbench.html"));
  assert.ok(pages.length >= 4, "generate workbenches before the browser check");
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const errors = [], network = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    for (const name of pages) {
      const id = name.replace("-workbench.html", "");
      const html = await readFile(resolve(directory, name), "utf8");
      assert.ok(!/<(?:form|iframe|frame)\b/i.test(html), `${id}: forbidden form/frame`);
      assert.ok(html.includes("default-src 'none'") && html.includes("script-src 'unsafe-inline'"));
      await page.goto(pathToFileURL(resolve(directory, name)).href);
      assert.equal(await page.locator("#budget.error").count(), 0, `${id}: default input error`);
      assert.ok((await page.locator("#budget").innerText()).includes("USD"));
      assert.ok(JSON.parse(await page.locator("#budget-detail").innerText()));
      for (const theme of ["light", "dark"]) {
        await page.emulateMedia({ colorScheme: theme });
        await page.reload();
        assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
        for (const width of [1200, 390, 320]) {
          await page.setViewportSize({ width, height: 1000 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false,
            `${id}/${theme}/${width}: horizontal overflow`);
        }
      }
      await page.locator("#language").click();
      assert.equal(await page.locator("html").getAttribute("lang"), "en");
      assert.equal(await page.locator("img").getAttribute("src"), `${id}-architecture.svg`);
      const spec = JSON.parse(await readFile(resolve("experiments", "voice-service-design", `${id}-architecture.json`), "utf8"));
      for (const locale of ["", ".zh-CN"]) {
        const svg = await readFile(resolve(directory, `${id}-architecture${locale}.svg`), "utf8");
        assert.ok(svg.includes('role="img"') && svg.includes("<desc"));
        assert.ok(!/<(?:script|foreignObject)\b/i.test(svg));
        for (const icon of spec.nodes.filter(node => node.icon).map(node => node.icon)) {
          const bytes = await readFile(resolve("assets", "vendor", "azure-v25", icon));
          assert.ok(svg.includes(`data:image/svg+xml;base64,${bytes.toString("base64")}`), `${id}: modified official icon`);
        }
      }
    }

    await page.goto(pathToFileURL(resolve(directory, "service-desk-workbench.html")).href);
    await page.selectOption("#scenario", "azure-live");
    assert.equal(JSON.parse(await page.locator("#result").innerText()).total, null);
    await page.fill("#waitSecondsPerTask", "-1");
    assert.equal(await page.locator("#budget.error").count(), 1);
    assert.equal(await page.locator("#budget-detail").innerText(), "");
    await page.fill("#waitSecondsPerTask", "20");
    const delayed = JSON.parse(await page.locator("#budget-detail").innerText());
    assert.equal(delayed.plannedSessionSlots, 19);
    assert.ok(Math.abs(delayed.total - 1656.6666666666667) < 1e-8);

    await page.goto(pathToFileURL(resolve(directory, "multilingual-workbench.html")).href);
    await page.selectOption("#scenario", "knowledge-pending");
    assert.equal(JSON.parse(await page.locator("#result").innerText()).recommendation, "do_not_create");
    await page.fill("#qaHours", "0");
    assert.equal(JSON.parse(await page.locator("#budget-detail").innerText()).total, 877.5);

    await page.goto(pathToFileURL(resolve(directory, "peak-burst-workbench.html")).href);
    await page.selectOption("#scenario", "base-only");
    assert.equal(JSON.parse(await page.locator("#result").innerText()).rejected, 6);
    await page.fill("#wavesPerMonth", "100");
    assert.equal(await page.locator("#budget.error").count(), 1);
    assert.equal(await page.locator("#budget-detail").innerText(), "");
    await page.fill("#wavesPerMonth", "40");
    const peak = JSON.parse(await page.locator("#budget-detail").innerText());
    assert.equal(peak.burstTotal, peak.reserveTotal);

    await page.goto(pathToFileURL(resolve(directory, "voice-continuity-workbench.html")).href);
    await page.selectOption("#scenario", "different-model");
    assert.equal(JSON.parse(await page.locator("#result").innerText()).status, "requalify_exact_voice_model_pair");
    await page.fill("#spokenFraction", "1.1");
    assert.equal(await page.locator("#budget.error").count(), 1);
    await page.fill("#spokenFraction", "0.2");
    const voice = JSON.parse(await page.locator("#budget-detail").innerText());
    assert.equal(voice.native.firstPeriod, 1611);
    assert.ok(Math.abs(voice.cascade.firstPeriod - 1871.456) < 1e-8);

    if (pages.includes("release-radar-workbench.html")) {
      await page.goto(pathToFileURL(resolve(directory, "release-radar-workbench.html")).href);
      await page.fill("#engineeringHours", "0");
      const evaluation = JSON.parse(await page.locator("#budget-detail").innerText());
      assert.ok(Math.abs(evaluation.total - 103.68) < 1e-8);
      assert.equal(evaluation.actualRuns, 0);
    }
    assert.deepEqual(errors, [], "browser execution errors");
    assert.deepEqual(network, [], "offline workbench initiated external requests");
  } finally {
    await browser.close();
  }
});
