import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { chromium } from "@playwright/test";

test("service-design decks preserve their sealed evidence and fit desktop/mobile layouts", async () => {
  const directory = resolve("experiments", "voice-service-design");
  const reports = (await readdir(directory)).filter(name => /\.report\.json$/.test(name));
  assert.ok(reports.length > 0, "generate reports before running artifact checks");
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    for (const name of reports) {
      const bytes = (await readFile(resolve(directory, name), "utf8")).replaceAll("\r\n", "\n");
      const report = JSON.parse(bytes);
      const id = name.replace(/(?:\.en)?\.report\.json$/, "");
      const html = await readFile(resolve("site", "service-design",
        `${id}-cards${report.locale === "en" ? "" : ".zh-CN"}.html`), "utf8");
      assert.equal(report.provider_calls, 0);
      assert.equal(report.independently_reproduced, false);
      assert.equal(report.provenance, "synthetic");
      assert.ok(html.includes(createHash("sha256").update(bytes).digest("hex")), `${name}: report seal`);
      assert.ok(html.includes("default-src 'none'; style-src 'unsafe-inline'"));
      assert.ok(!/<(?:script|iframe|form)\b/i.test(html), `${name}: unexpected executable content`);
      assert.equal(report.cards[5].unmeasured, true, `${name}: no fabricated audio latency`);
      for (const width of [1200, 390, 320]) {
        await page.setViewportSize({ width, height: 1400 });
        await page.setContent(html);
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          cards: [...document.querySelectorAll(".card")].map(card => {
            const box = card.getBoundingClientRect();
            const evidence = card.querySelector(".evidence");
            return { width: box.width, height: box.height,
              clipped: evidence.scrollHeight > evidence.clientHeight + 1,
              overlap: card.querySelector("footer").getBoundingClientRect().top <
                evidence.getBoundingClientRect().bottom - 1 };
          }),
        }));
        assert.equal(layout.cards.length, 7, `${name}: seven cards`);
        assert.equal(layout.overflow, false, `${name}/${width}: horizontal overflow`);
        for (const [index, card] of layout.cards.entries()) {
          assert.equal(card.clipped || card.overlap, false, `${name}/${width}/card${index + 1}: clipping`);
          if (width === 1200) assert.deepEqual([card.width, card.height], [900, 1125]);
        }
      }
      for (const name of ["index.html", "index.zh-CN.html"]) {
        const html = await readFile(resolve("site", "service-design", name), "utf8");
        await page.setContent(html);
        const localLinks = await page.locator("a[href]").evaluateAll(anchors =>
          anchors.map(anchor => anchor.getAttribute("href")).filter(href => !/^https?:/.test(href)));
        assert.ok(localLinks.length > 1, `${name}: local navigation`);
        for (const href of localLinks) await access(resolve("site", "service-design", href));
        for (const width of [1200, 390, 320]) {
          await page.setViewportSize({ width, height: 1400 });
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth),
            false, `${name}/${width}: navigation overflow`);
        }
      }
    }
  } finally {
    await browser.close();
  }
});
