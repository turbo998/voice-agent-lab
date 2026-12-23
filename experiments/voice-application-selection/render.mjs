import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error("Usage: node render.mjs <report.json> <output.html>");
const bytes = (await readFile(input, "utf8")).replaceAll("\r\n", "\n");
const r = JSON.parse(bytes);
assert.equal(r.provenance, "synthetic");
assert.equal(r.independently_reproduced, false);
assert.equal(r.cards.length, 7);
const seal = createHash("sha256").update(bytes).digest("hex");
const esc = x => String(x).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const table = (heads, rows) => `<table><thead><tr>${heads.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${
  rows.map(row => `<tr>${row.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const note = x => `<aside>${esc(x)}</aside>`;
function body(c, index) {
  if (index === 0) return `<div class="grid three">${c.columns.map(x => `<section><h3>${esc(x.title)}</h3>
${x.code ? `<pre>${esc(x.code)}</pre>` : x.lines.map(y => `<p>${esc(y)}</p>`).join("")}</section>`).join("")}</div>`;
  if (index === 1) return `<blockquote>${esc(c.quote)}</blockquote>${c.decisions.map(x => `<section class="decision">
<b>${esc(x.field)}</b> <span class="pill">choice</span><p>${esc(x.answer)}</p>
<small>${esc(x.evidence)} · Confidence: not measured · ${esc(x.action)}</small></section>`).join("")}`;
  if (index === 2 || index === 4) return table(c.headers, c.rows);
  if (index === 3) return `<pre>${esc(c.input)}</pre><p class="arrow">↓ ${esc(c.transition)}</p><pre>${esc(c.verifier)}</pre>`;
  if (index === 5) {
    if (c.unmeasured === true) return table(c.headers, c.rows);
    const max = Math.max(...c.rows.flatMap(x => [x.primaryMs, x.baselineMs]));
    assert.ok(Number.isFinite(max) && max > 0);
    return c.rows.map(x => {
      const draw = (v, name, cls) => {
        assert.ok(Number.isFinite(v) && v >= 0);
        const label = v >= 1000
          ? `${(v / 1000).toLocaleString("en-US", { maximumFractionDigits: 3 })} s`
          : `${v} ms`;
        return `<div class="barrow"><span>${esc(name)}</span><div class="track"><i class="${cls}"
style="width:${v / max * 100}%"></i></div><b>${label}</b></div>`;
      };
      return `<h3>${esc(x.label)}</h3>${draw(x.primaryMs, c.primaryLabel, "primary")}${draw(x.baselineMs, c.baselineLabel, "baseline")}`;
    }).join("");
  }
  return `<div class="grid two"><section class="good"><h3>✅ Good fit</h3>${c.good.map(x => `<p>${esc(x)}</p>`).join("")}</section>
<section class="bad"><h3>⛔ Not for</h3>${c.bad.map(x => `<p>${esc(x)}</p>`).join("")}</section></div><pre>${esc(c.readiness)}
Report SHA256: ${seal}</pre>`;
}
const html = `<!doctype html><html lang="${esc(r.locale)}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${esc(r.title)}</title><style>
*{box-sizing:border-box}body{margin:0;color:#0f172a;background:#e2e8f0;font:20px/1.45 "Segoe UI",Aptos,Calibri,sans-serif}
main{display:grid;justify-content:center;gap:28px;padding:24px;overflow:auto}.card{width:900px;height:1125px;background:#fff;padding:44px;border:1px solid #cbd5e1;display:flex;flex-direction:column;position:relative}
.card:before{content:"";height:10px;position:absolute;inset:0 0 auto;background:linear-gradient(90deg,#3b82f6,#4f46e5)}
header small{font-weight:700;letter-spacing:.1em;color:#4f46e5}h1{font-size:42px;line-height:1.15;margin:18px 0}h3{font-size:22px;margin:12px 0}
p{margin:10px 0}.evidence{flex:1;display:flex;flex-direction:column;justify-content:center;gap:18px;min-height:0}.grid{display:grid;gap:18px}.three{grid-template-columns:repeat(3,1fr)}.two{grid-template-columns:1fr 1fr}
section{border:1px solid #e2e8f0;padding:18px;border-radius:12px}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0f172a;color:#f8fafc;padding:22px;font:17px/1.5 Consolas,monospace;border-radius:12px;margin:0}
.three{font-size:17px}.three pre{font-size:16px;padding:12px}aside,blockquote{background:#f1f5f9;padding:20px;border-radius:12px;margin:0;font-size:18px}.pill{background:#fef3c7;color:#92400e;border-radius:999px;padding:3px 10px;font-size:16px}
table{width:100%;border-collapse:collapse;font-size:18px}td,th{padding:14px 10px;text-align:left;border-bottom:1px solid #e2e8f0;overflow-wrap:anywhere}th{font-size:14px;background:#f1f5f9}
.arrow{color:#3b82f6;text-align:center;font-weight:bold}.barrow{display:flex;gap:12px;align-items:center;font-size:18px}.barrow span{width:140px}.barrow b{width:100px}.track{height:20px;background:#e2e8f0;flex:1}.track i{height:100%;display:block;background:#3b82f6}.track i.baseline{background:#cbd5e1}
.good{background:#dcfce7;color:#166534}.bad{background:#fee2e2;color:#991b1b}footer{border-top:1px solid #e2e8f0;padding-top:14px;display:flex;justify-content:space-between;font-size:15px}
section,td,th{min-width:0;overflow-wrap:anywhere}
@media screen and (max-width:960px){
main{padding:12px;gap:16px;overflow:visible}
.card{width:calc(100vw - 24px);height:auto;min-height:0;padding:24px 18px;gap:22px}
h1{font-size:clamp(26px,5vw,38px)}.evidence{flex:none;gap:16px}
.three,.two{grid-template-columns:1fr}
table{table-layout:fixed;font-size:14px}td,th{padding:10px 5px}th{font-size:11px}
pre,.three pre{font-size:14px}aside,blockquote{font-size:16px}
footer{gap:12px;font-size:12px}
}
@media print{@page{size:900px 1125px;margin:0}main{padding:0;gap:0}.card{break-after:page;border:0}}
</style></head><body><main>${r.cards.map((c, index) => `<article class="card" id="card-${index + 1}">
<header><small>${esc(c.eyebrow)}</small><h1>${esc(c.headline)}</h1><p>${esc(c.subtitle)}</p></header>
<div class="evidence">${body(c, index)}${c.notes.map(note).join("")}</div>
<footer><span>SYNTHETIC DEMO · ${esc(r.topic)}</span><span>${index + 1} / 7</span></footer></article>`).join("")}</main></body></html>`;
await writeFile(output, html);
console.log(JSON.stringify({ output, sha256: seal, cards: 7 }));
