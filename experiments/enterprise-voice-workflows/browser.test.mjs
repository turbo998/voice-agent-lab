import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";

let browser;
let browserServer;
before(async () => {
  browserServer = await chromium.launchServer({ headless: true });
  browser = await chromium.connect(browserServer.wsEndpoint());
});
after(async () => { await browserServer?.kill(); });
const workflows = [
  { id: "appointment", cost: "2,124.00", case: "expired", check: x => assert.equal(x.result.reason, "lease_expired") },
  { id: "visual", cost: "1,910.00", case: "revoked", check: x => assert.equal(x.result.reason, "capture_consent_required") },
  { id: "continuation", cost: "2,014.00", case: "unknown", check: x => assert.equal(x.newWrite.allowed, false) },
  { id: "admission", cost: "2,050.00", case: "unknown", check: x => assert.ok(x.decision.reasons.includes("mediaSlots_unknown")) },
  { id: "lifecycle", cost: "2,390.00", case: "ended-pending", check: x => assert.equal(x.second.releaseReservation, false) },
  { id: "coaching", cost: "1,850.00", case: "locale", check: x => assert.equal(x.decision.delivery, "no_score") },
  { id: "meeting", cost: "3,535.00", case: "human", check: x => assert.equal(x.plan.status, "human_has_translation_floor") },
  { id: "callback", cost: "2,185.00", case: "revoked", check: x => assert.equal(x.decision.action, "cancel_plan") },
  { id: "policy", cost: "1,715.00", case: "conflict", check: x => assert.equal(x.decision.status, "conflicting_current_evidence_requires_review") },
  { id: "payment", cost: "2,750.00", case: "tokenized", check: x => assert.equal(x.decision.status, "payment_method_saved_not_paid") },
  { id: "migration", cost: "3,780.00", case: "new-number", check: x => {
    assert.equal(x.decision.status, "new_resource_not_eligible_for_retiring_offer");
    assert.equal(x.cutover.routeNewTraffic, false);
  } },
  { id: "parts", cost: "1,618.00", case: "each", check: x => {
    assert.equal(x.decision.status, "read_back_exact_current_business_draft");
    assert.equal(x.decision.draft.baseUnits, 12);
  } },
  { id: "evidence", cost: "2,300.00", case: "clock", check: x => {
    assert.equal(x.decision.p95CompletedOnlyMs, null);
    assert.equal(x.decision.completedMeasuredTurns, 0);
  } },
  { id: "attribution", cost: "2,250.00", case: "restart", check: x => assert.equal(x.decision.status, "verify_unique_current_speaker_binding") },
  { id: "brand", cost: "2,050.00", case: "cache", check: x => assert.equal(x.decision.status, "reject_stale_or_unreviewed_cached_audio") },
];
for (const workflow of workflows) {
  test(`${workflow.id}: offline desktop/mobile, both themes, model control and bilingual cost errors`, async () => {
    for (const width of [1440, 390]) {
      for (const theme of ["light", "dark"]) {
        const page = await browser.newPage({ viewport: { width, height: 1000 } });
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.route(/^https?:\/\//, route => route.abort());
        try {
          const url = pathToFileURL(resolve("site", "workflows", `${workflow.id}.html`));
          url.searchParams.set("scoutTheme", theme);
          await page.goto(url.href);
          await page.locator("#budget").filter({ hasText: workflow.cost }).waitFor();
          assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
          assert.equal(await page.locator("img").evaluate(img => img.complete && img.naturalWidth === 1440), true);
          assert.equal(await page.locator("img").getAttribute("src"), `${workflow.id}-architecture.zh-CN.svg`);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
          await page.locator("#scenario").selectOption(workflow.case);
          workflow.check(JSON.parse(await page.locator("#result").innerText()));
          await page.locator("#language").click();
          assert.equal(await page.locator("html").getAttribute("lang"), "en");
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${workflow.id}: English ${width}px`);
          assert.equal(await page.locator("html").getAttribute("data-theme"), theme);
          assert.equal(await page.locator("img").getAttribute("src"), `${workflow.id}-architecture.svg`);
          const firstInput = page.locator("input").first();
          const original = await firstInput.inputValue();
          await firstInput.fill("");
          assert.match(await page.locator("#budget").innerText(), /^Input error:/);
          await firstInput.fill(original);
          assert.ok((await page.locator("#budget").innerText()).includes(workflow.cost));
          assert.deepEqual(errors, []);
        } finally { await page.close(); }
      }
    }
  });
}
test("workflow index closes its page/diagram/notice links and has no mobile document overflow", async () => {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    await page.route(/^https?:\/\//, route => route.abort());
    try {
      await page.goto(pathToFileURL(resolve("site", "workflows", "index.html")).href);
      assert.equal(await page.locator("article").count(), workflows.length);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const local = await page.locator('a[href]:not([href^="http"])').evaluateAll(nodes => nodes.map(n => n.getAttribute("href")));
      assert.ok(local.includes("azure-icons-NOTICE.txt"));
      for (const workflow of workflows) assert.ok(local.includes(`${workflow.id}.html`));
    } finally { await page.close(); }
  }
});
test("official-icon architecture text stays inside its canvas and service boxes", async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
  const allFailures = [];
  try {
    for (const { id } of workflows) {
      for (const suffix of ["", ".zh-CN"]) {
        await page.goto(pathToFileURL(resolve("site", "workflows", `${id}-architecture${suffix}.svg`)).href);
        const failures = await page.evaluate(() => {
          const outside = [];
          for (const text of document.querySelectorAll("text")) {
            const b = text.getBBox();
            if (b.x < 0 || b.y < 0 || b.x + b.width > 1440 || b.y + b.height > 960) outside.push(text.textContent);
          }
          for (const group of document.querySelectorAll("svg > g > g")) {
            const box = group.querySelector("rect").getBBox();
            for (const text of group.querySelectorAll("text")) {
              const b = text.getBBox();
              if (b.x + b.width > box.x + box.width - 8) outside.push(`service box: ${text.textContent}`);
            }
          }
          return outside;
        });
        allFailures.push(...failures.map(text => ({ id: id + suffix, text })));
      }
    }
    assert.deepEqual(allFailures, []);
  } finally { await page.close(); }
});
