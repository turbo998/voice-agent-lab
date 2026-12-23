import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const topics = process.argv.slice(2);
assert.ok(topics.length, "Usage: node verify-cards.mjs <topic> [...]");
const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage();
  for (const topic of topics) {
    assert.match(topic, /^[a-z-]+$/);
    for (const language of ["en", "zh-CN"]) {
      const file = resolve("site", "economics", `${topic}-cards${language === "en" ? "" : ".zh-CN"}.html`);
      const html = await readFile(file, "utf8");
      assert.ok(html.includes("default-src 'none'; style-src 'unsafe-inline'"));
      assert.ok(!/<(?:script|iframe|form)\b/i.test(html), "unexpected executable or embedded content");
      for (const width of [1200, 390, 320]) {
        await page.setViewportSize({ width, height: 1400 });
        await page.setContent(html);
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > window.innerWidth,
          cards: [...document.querySelectorAll(".card")].map(card => {
            const evidence = card.querySelector(".evidence");
            const bounds = card.getBoundingClientRect();
            return { width: bounds.width, height: bounds.height,
              clipped: evidence.scrollHeight > evidence.clientHeight + 1,
              overlap: card.querySelector("footer").getBoundingClientRect().top <
                evidence.getBoundingClientRect().bottom - 1 };
          }),
        }));
        assert.equal(layout.cards.length, 7, `${topic}: card count`);
        assert.equal(layout.overflow, false, `${topic}/${language}/${width}: horizontal overflow`);
        for (const [index, card] of layout.cards.entries()) {
          assert.equal(card.clipped || card.overlap, false, `${topic}/${language}/${width}/card-${index + 1}: clipping`);
          if (width === 1200) assert.deepEqual([card.width, card.height], [900, 1125]);
        }
        console.log(JSON.stringify({ topic, language, viewportWidth: width, cards: 7,
          overflow: false, clipped: false, provenance: "responsive_layout_check_only" }));
      }
    }
  }
} finally {
  await browser.close();
}
