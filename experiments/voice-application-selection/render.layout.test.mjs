import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { promisify } from "node:util";
import test from "node:test";
import { chromium } from "@playwright/test";

test("seven-card desktop exports keep 4:5 geometry and mobile cards reflow without clipping", async () => {
  const dir = await mkdtemp(join(tmpdir(), "voice-card-layout-"));
  let browser;
  try {
    const output = join(dir, "cards.html");
    await promisify(execFile)(process.execPath, [
      resolve("experiments", "voice-application-selection", "render.mjs"),
      resolve("experiments", "voice-application-selection", "assist.report.json"), output,
    ]);
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage();
    for (const width of [1200, 390, 320]) {
      await page.setViewportSize({ width, height: 1400 });
      await page.setContent(await readFile(output, "utf8"));
      const layout = await page.evaluate(() => ({
        viewport: window.innerWidth, document: document.documentElement.scrollWidth,
        cards: [...document.querySelectorAll(".card")].map(card => {
          const box = card.getBoundingClientRect();
          const evidence = card.querySelector(".evidence");
          const footer = card.querySelector("footer").getBoundingClientRect();
          return { width: box.width, height: box.height,
            contentFits: evidence.scrollHeight <= evidence.clientHeight + 1,
            footerAfterEvidence: footer.top >= evidence.getBoundingClientRect().bottom - 1 };
        }),
      }));
      assert.equal(layout.cards.length, 7);
      assert.ok(layout.document <= layout.viewport, `horizontal page overflow at ${width}px`);
      for (const card of layout.cards) {
        assert.ok(card.contentFits, `evidence clipped at ${width}px`);
        assert.ok(card.footerAfterEvidence, `footer overlaps evidence at ${width}px`);
        if (width === 1200) {
          assert.equal(card.width, 900);
          assert.equal(card.height, 1125);
        }
      }
    }
  } finally {
    if (browser) await browser.close();
    await rm(dir, { recursive: true });
  }
});
