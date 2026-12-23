import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
const [specPath, outputPath] = process.argv.slice(2);
if (!specPath || !outputPath) throw new Error("Usage: node render-page.mjs <page.json> <output.html>");
const spec = JSON.parse(await readFile(specPath, "utf8"));
if (!spec.diagram.endsWith(".svg")) throw new Error("SVG architecture required");
const diagramZh = spec.diagram.replace(/\.svg$/, ".zh-CN.svg");
const cardStem = spec.diagram.replace(/-architecture\.svg$/, "");
const esc = v => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const sourcePath = name => {
  if (!/^[a-z0-9-]+\.mjs$/.test(name)) throw new Error("Invalid local module");
  return resolve(dirname(specPath), name);
};
const model = (await readFile(sourcePath(spec.model), "utf8")).replace(/^export /gm, "");
const controller = await readFile(sourcePath(spec.controller), "utf8");
if (/^\s*import\s/m.test(model + controller)) throw new Error("Offline page code cannot import dependencies");
const shared = await readFile(resolve("site", "enterprise-voice-selection.html"), "utf8");
const variables = shared.slice(shared.indexOf(":root {"), shared.indexOf("*{box-sizing"));
if (!variables.includes("--cp-bg:") || !variables.includes('html[data-theme="dark"]')) throw new Error("Theme tokens missing");
const i18n = (tag, pair, attributes = "") => `<${tag} data-zh="${esc(pair.zh)}" data-en="${esc(pair.en)}" ${attributes}>${esc(pair.zh)}</${tag}>`;
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:">
<title>${esc(spec.title.zh)} / ${esc(spec.title.en)}</title>
<script>(()=>{const p=new URLSearchParams(location.search).get("scoutTheme");document.documentElement.dataset.theme=p||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");})();</script>
<style>${variables}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font:17px/1.6 "Segoe UI",Aptos,Calibri,sans-serif}
main{max-width:1180px;margin:auto;padding:28px 24px 64px}header{margin-bottom:24px}h1{font-size:clamp(28px,4vw,44px);line-height:1.2}
h2{font-size:24px;margin-top:0}a{color:var(--cp-link);text-underline-offset:3px}.toolbar{display:flex;justify-content:space-between;align-items:center;gap:12px}
button,select,input{font:inherit;color:var(--cp-text);background:var(--cp-bg-elevated);border:1px solid var(--cp-border-strong);padding:10px;border-radius:10px;min-height:44px}
button{cursor:pointer}button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid var(--cp-accent);outline-offset:3px}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px}.panel{min-width:0;background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:16px;padding:24px;margin-bottom:24px}
.notice{padding:18px;border:1px solid var(--cp-border);background:var(--cp-accent-soft);border-radius:10px;margin:18px 0}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.55 Consolas,monospace;background:var(--cp-surface-soft);padding:16px;border-radius:10px}
label{display:block;margin:12px 0}label input,label select{display:block;width:100%;margin-top:5px}.muted{color:var(--cp-text-muted)}.error{color:var(--cp-danger)}
.links{display:flex;flex-wrap:wrap;gap:18px}img{width:100%;height:auto;border-radius:10px;background:var(--cp-surface-soft)}table{width:100%;border-collapse:collapse;font-size:15px}
td,th{text-align:left;padding:12px;border-bottom:1px solid var(--cp-border);vertical-align:top}.tablewrap{overflow-x:auto}.kicker{color:var(--cp-accent);font-weight:700}
output{display:block;font-weight:700;font-size:23px;margin-top:18px}section{scroll-margin-top:24px}@media(max-width:760px){.grid{grid-template-columns:minmax(0,1fr)}main{padding:16px}.panel{padding:18px}.toolbar{flex-wrap:wrap}}
</style></head><body><main><header>
<div class="toolbar"><span class="kicker">ENTERPRISE VOICE · WORKFLOW LAB</span><button id="language" type="button">English</button></div>
${i18n("h1", spec.title)}${i18n("p", spec.summary)}
<div class="notice">${i18n("strong", {zh:"合成本地工作台，不是供应商测评。",en:"Synthetic local workbench, not a provider benchmark."})}
${i18n("p", {zh:"不使用麦克风、摄像头、凭证或真实客户数据，不调用云模型。真实延迟与准确率均未测。",en:"No microphone, camera, credentials, customer data or cloud-model calls. Actual latency and accuracy are unmeasured."})}</div>
<div class="links"><a href="${esc(spec.docZh)}">中文 FAQ</a><a href="${esc(spec.docEn)}">English FAQ</a><a href="${esc(cardStem)}-cards.zh-CN.html">中文 7-Card</a><a href="${esc(cardStem)}-cards.html">English 7-Card</a><a href="${esc(spec.parentWorkbenchUrl ?? "../enterprise-voice-selection.html")}">Voice workbench</a></div>
</header>
<div class="grid"><section class="panel">${i18n("h2",{zh:"业务状态沙盒",en:"Business-state sandbox"})}
<label>${i18n("span",{zh:"选择可复现情形",en:"Choose a reproducible case"})}<select id="scenario">
${spec.scenarios.map(x=>`<option value="${esc(x.id)}" data-zh="${esc(x.zh)}" data-en="${esc(x.en)}">${esc(x.zh)}</option>`).join("")}</select></label>
<button id="run" type="button" data-zh="运行本地情形" data-en="Run local case">运行本地情形</button>
<pre id="result" role="status" aria-live="polite"></pre>${i18n("p",spec.limitations,'class="muted"')}
</section><section class="panel">${i18n("h2",{zh:"可修改的TCO假设",en:"Editable TCO assumptions"})}
${spec.inputs.map(x=>`<label>${i18n("span",x)}<input id="${esc(x.id)}" type="number" value="${esc(x.value)}" min="0" step="${esc(x.step??1)}"></label>`).join("")}
<output id="budget" aria-live="polite"></output>${i18n("p",spec.costNote,'class="muted"')}</section></div>
<section class="panel">${i18n("h2",{zh:"端到端参考架构",en:"End-to-end reference architecture"})}
<img src="${esc(diagramZh)}" data-image-zh="${esc(diagramZh)}" data-image-en="${esc(spec.diagram)}"
data-alt-zh="${esc("官方Azure图标参考架构：" + spec.title.zh)}" data-alt-en="${esc(spec.diagramAlt)}"
alt="${esc("官方Azure图标参考架构：" + spec.title.zh)}">${i18n("p",{zh:"图标使用微软官方原始图形；图示为Azure参考选项，不代表真实部署。应用框不是替代服务图标。",en:"Unmodified official Microsoft icons. Azure reference option, not a deployed system; application boxes are not substitute service icons."},'class="muted"')}</section>
<section class="panel">${i18n("h2",{zh:"选型先看责任边界",en:"Select by ownership boundaries"})}
<div class="tablewrap"><table><thead><tr>${spec.headers.map(x=>i18n("th",x)).join("")}</tr></thead><tbody>${spec.rows.map(row=>`<tr>${row.map(x=>i18n("td",x)).join("")}</tr>`).join("")}</tbody></table></div></section>
<section class="panel">${i18n("h2",{zh:"证据与限制",en:"Evidence and limits"})}<ul>${spec.notes.map(x=>i18n("li",x)).join("")}</ul>
<p class="muted">AI-assisted architecture research · ${esc(spec.date)} · no production-readiness claim</p></section>
</main><script>${(model+"\n"+controller).replaceAll("</script","<\\/script")}
let lang="zh";
const element=id=>document.getElementById(id);
function updateCase(){try{element("result").textContent=JSON.stringify(runScenario(element("scenario").value),null,2);element("result").classList.remove("error");}catch(error){element("result").classList.add("error");element("result").textContent=error.message;}}
function updateCost(){const inputs={};for(const input of document.querySelectorAll("input"))inputs[input.id]=input.valueAsNumber;
try{const result=calculateCost(inputs);element("budget").textContent=(lang==="zh"?"合成总额 USD ":"Synthetic total USD ")+result.toLocaleString(lang==="zh"?"zh-CN":"en-US",{minimumFractionDigits:2,maximumFractionDigits:2});element("budget").classList.remove("error");}
catch(error){element("budget").classList.add("error");element("budget").textContent=(lang==="zh"?"输入错误：":"Input error: ")+error.message;}}
element("run").addEventListener("click",updateCase);element("scenario").addEventListener("change",updateCase);
document.querySelectorAll("input").forEach(x=>x.addEventListener("input",updateCost));
element("language").addEventListener("click",()=>{lang=lang==="zh"?"en":"zh";document.documentElement.lang=lang==="zh"?"zh-CN":"en";document.querySelectorAll("[data-zh]").forEach(x=>x.textContent=x.dataset[lang]);const image=document.querySelector("img");image.src=lang==="zh"?image.dataset.imageZh:image.dataset.imageEn;image.alt=lang==="zh"?image.dataset.altZh:image.dataset.altEn;element("language").textContent=lang==="zh"?"English":"中文";updateCost();});
updateCase();updateCost();
</script></body></html>`;
await writeFile(outputPath, html);
console.log(JSON.stringify({ output: outputPath, modulesEmbedded: [spec.model, spec.controller], dependencies: [diagramZh, spec.diagram] }));
