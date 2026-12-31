import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Script } from "node:vm";
import * as model from "./model.mjs";
import { topics } from "./topics.mjs";

const root = resolve("experiments", "voice-outcomes", "evidence"), site = resolve("site", "outcomes");
const target = process.argv[2];
const names = (await readdir(root)).filter(x => x.endsWith(".summary.json"));
let count = 0, fixtures = 0;
for (const name of names) {
  const slug = name.slice(0, -13);
  if (target && slug !== target) continue;
  const t = topics.find(x => x.slug === slug), r = JSON.parse(await readFile(resolve(root, name), "utf8"));
  assert.ok(t);
  const seal = createHash("sha256").update(JSON.stringify(r)).digest("hex");
  assert.equal(r.shift_date, "2026-12-31");
  assert.equal(r.provenance, "synthetic");
  assert.equal(r.independently_reproduced, false);
  assert.equal(r.provider_calls, 0);
  for (const k of ["realFirstAudioMs", "realP95Ms", "realQuality", "realTokens"]) assert.equal(r[k], null);
  assert.deepEqual(r.cost, model.economics(r.costInput));
  assert.deepEqual(r.breakEven, model.breakEven(r.thresholdInput));
  for (const f of r.fixtures) {
    assert.equal(model[t.judge](f.input), f.expected);
    assert.equal(f.actual, f.expected);
    fixtures++;
  }
  for (const x of r.sensitivity) assert.deepEqual(x.result, model.economics(x.input));
  for (const zh of [true, false]) {
    const suffix = zh ? ".zh-CN" : "", locale = zh ? "zh-CN" : "en", page = `${slug}${suffix}`;
    const html = (await readFile(resolve(site, `${page}.html`), "utf8")).replaceAll("\r\n", "\n");
    assert.ok(html.includes(`lang="${locale}"`));
    assert.ok(html.includes("default-src 'none'"));
    assert.ok(!/<form|<iframe|fetch\(|navigator\.mediaDevices|localStorage|script-src 'unsafe-inline'|\son\w+=/i.test(html));
    const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
    assert.ok(script);
    assert.ok(html.includes(`script-src 'sha256-${createHash("sha256").update(script).digest("base64")}'`));
    new Script(script);
    assert.ok(html.includes(seal));
    assert.ok(html.includes('id="business-action"'));
    assert.ok(html.includes('id="cost-result"'));
    assert.ok(html.includes('role="alert"'));
    for (const link of html.matchAll(/href="([^"]+)"/g)) {
      if (/^(https:|data:|#)/.test(link[1])) continue;
      await stat(resolve(site, link[1]));
    }
    const svg = await readFile(resolve(site, `${page}.svg`), "utf8");
    assert.ok(svg.includes('viewBox="0 0 1440 960"') && svg.includes(`xml:lang="${locale}"`));
    assert.ok(svg.includes("Official Microsoft Azure icons V25"));
    assert.ok(svg.includes('role="img"') && !/<script|href="https?:/i.test(svg));
    const report = JSON.parse(await readFile(resolve(root, `${page}.report.json`), "utf8"));
    assert.equal(report.summary_sha256, seal);
    assert.equal(report.cards.length, 7);
    assert.equal(report.cards[5].unmeasured, true);
    const cards = await readFile(resolve(site, `${page}.cards.html`), "utf8");
    assert.equal((cards.match(/<article class="card"/g) ?? []).length, 7);
    assert.ok(cards.includes("width:900px;height:1125px"));
    assert.ok(cards.includes("default-src 'none'; style-src 'unsafe-inline'"));
    assert.ok(!/<script|<iframe|class="barrow"/i.test(cards));
    const doc = resolve("docs", `${slug}-selection-faq${zh ? "" : ".en"}.md`);
    const md = await readFile(doc, "utf8");
    assert.equal((md.match(/^## /gm) ?? []).length, 6);
    assert.equal((md.match(/```mermaid/g) ?? []).length, 3);
    assert.ok(md.includes(seal) && md.includes("provider_calls=0"));
    assert.ok(!/stage-\d|RFC\s*\d|SIP\/RTP/i.test(md));
    for (const cite of md.matchAll(/\[([A-Z]+\d+)\](?!\()/g)) assert.ok(r.sources.some(s => s.id === cite[1]), cite[1]);
    for (const link of md.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https:|#)/.test(link[1])) continue;
      await stat(resolve(dirname(doc), link[1]));
    }
  }
  count++;
}
assert.ok(count > 0);
console.log(JSON.stringify({ status: "passed", topics: count, bilingualWorkbenches: count * 2,
  designCardDecks: count * 2, businessFixtures: fixtures, provider_calls: 0,
  realMeasurements: "unknown", sealsLinksCspSyntax: "passed", noFormsOrFrames: true }));
