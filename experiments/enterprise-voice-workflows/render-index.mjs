import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const ids = process.argv.slice(2);
if (!ids.length || new Set(ids).size !== ids.length || ids.some(id => !/^[a-z0-9-]+$/.test(id))) {
  throw new Error("Provide unique workflow IDs");
}
const esc = v => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const specs = await Promise.all(ids.map(id => readFile(resolve("experiments", "enterprise-voice-workflows", `${id}-page.json`), "utf8").then(JSON.parse)));
const shared = await readFile(resolve("site", "enterprise-voice-selection.html"), "utf8");
const vars = shared.slice(shared.indexOf(":root {"), shared.indexOf("*{box-sizing"));
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:">
<title>企业语音工作流实验室 / Enterprise Voice Workflow Lab</title>
<script>(()=>{const p=new URLSearchParams(location.search).get("scoutTheme");document.documentElement.dataset.theme=p||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");})();</script>
<style>${vars}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font:17px/1.6 "Segoe UI",Aptos,Calibri,sans-serif}
main{max-width:1180px;margin:auto;padding:28px 24px 64px}h1{font-size:clamp(28px,4vw,44px);line-height:1.2}.kicker{color:var(--cp-accent);font-weight:700}
.notice,article{background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:16px;padding:24px}.notice{margin:24px 0;background:var(--cp-accent-soft)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:22px}img{width:100%;height:auto;background:var(--cp-surface-soft);border-radius:10px}
h2{font-size:23px;margin:12px 0 8px}p{margin:10px 0}.muted{color:var(--cp-text-muted)}a{color:var(--cp-link);text-underline-offset:3px}
.links{display:flex;flex-wrap:wrap;gap:16px}a:focus-visible{outline:3px solid var(--cp-accent);outline-offset:3px}footer{margin-top:32px}
@media(max-width:740px){main{padding:16px}.grid{grid-template-columns:1fr}article{padding:18px}}
</style></head><body><main><header><span class="kicker">ENTERPRISE VOICE · WORKFLOW LAB</span>
<h1>企业语音工作流：先把业务做对<br>Voice workflows: correct business outcomes first</h1>
<p>企业场景、端到端参考架构与平台选型。Business scenarios, reference architectures and platform choices.</p>
${ids.includes("migration") ? '<div class="notice"><strong>选型更新 / Lifecycle finding · 2026-12-22</strong><p>ACS退役产品、Teams breaking-change配置与Foundry Speech独立生命周期不同；旧图不证明新客户可用或功能对等。Retiring ACS products, supported Teams configurations and the separate Foundry Speech lifecycle differ.</p><a href="migration.html">查看选型影响 / Review migration implications</a></div>' : ""}
<div class="notice"><strong>本地合成模型，不是云端或模型benchmark。Synthetic local models, not cloud/model benchmarks.</strong>
<p>工作台不访问麦克风、摄像头、身份库或业务服务；真实效果、P50/P95和厂商账单未测。No real media, identity, business or provider calls; performance and invoices are unmeasured.</p></div></header>
<div class="grid">${specs.map((s, i) => `<article><img src="${esc(s.diagram.replace(/\.svg$/, ".zh-CN.svg"))}" alt="${esc(s.diagramAlt)}" loading="lazy">
<h2>${esc(s.title.zh)}</h2><p><strong>${esc(s.title.en)}</strong></p><p>${esc(s.summary.zh)}</p><p class="muted">${esc(s.summary.en)}</p>
<div class="links"><a href="${ids[i]}.html">交互 / Interactive</a><a href="${esc(s.docZh)}">中文 FAQ</a><a href="${esc(s.docEn)}">English FAQ</a><a href="${esc(s.diagram)}">English diagram</a><a href="${ids[i]}-cards.zh-CN.html">中文 7-Card</a><a href="${ids[i]}-cards.html">English 7-Card</a></div></article>`).join("")}</div>
<footer><p class="muted">AI-assisted architecture research · 2026-12-21/22 · official vendor artwork retained unchanged</p>
<div class="links"><a href="../enterprise-voice-selection.html">前期证据专题 / Earlier evidence guides</a><a href="azure-icons-NOTICE.txt">官方图标来源与使用条款 / Icon provenance</a>${ids.includes("coaching") ? '<a href="source-checks.json">公共来源核验元数据 / Source-check metadata (not model measurements)</a>' : ""}</div></footer>
</main></body></html>`;
await writeFile(resolve("site", "workflows", "index.html"), html);
await writeFile(resolve("site", "workflows", "azure-icons-NOTICE.txt"), await readFile(resolve("assets", "vendor", "azure-v25", "NOTICE.txt")));
console.log(JSON.stringify({ index: "site/workflows/index.html", workflows: ids, localDependencies: [...specs.map(s => s.diagram), "azure-icons-NOTICE.txt", "../enterprise-voice-selection.html"] }));
