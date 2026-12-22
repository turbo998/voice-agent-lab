import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const topics = [
  { report: "brownfield", faq: "contact-center-brownfield-augmentation-selection-faq",
    zh: ["保留联络中心，还是整体替换？", "先确认队列、人工接受和上下文回执，再比较完整账单。", "3条路线，不是3家供应商排名"],
    en: ["Augment or replace the contact center?", "Verify queues, operator acceptance and context receipt before complete cost.", "3 routes, not a vendor ranking"] },
  { report: "meeting-procurement", faq: "enterprise-meeting-interpretation-buy-build-selection-faq",
    zh: ["买会议体验，还是建会议服务？", "同传与交传分开；逐人20小时不能擅自汇总成共享池。", "超额访问未确认：总价null"],
    en: ["Buy a meeting experience or build a service?", "Separate simultaneous/consecutive modes; do not pool individual allowances.", "Unresolved extra access: total null"] },
  { report: "showroom-degradation", faq: "retail-voice-avatar-degradation-selection-faq",
    zh: ["视频可以降级，导购业务不能丢", "独立保留报价与购物篮；不要把静音或隐藏画面当关闭计费。", "60路对话，不必60路数字人"],
    en: ["Degrade video without losing business progress", "Keep quotes and baskets independent; hiding video is not closing billing.", "60 conversations need not mean 60 avatars"] },
  { report: "long-session", faq: "native-voice-long-session-economics-selection-faq",
    zh: ["长通话先分清计费模型", "历史token、缓存、音频时长和后台委派分别计量。", "原生语音不自动等于二次成本增长"],
    en: ["Separate long-call billing contracts", "Meter history, caching, audio duration and delegated work separately.", "Native speech does not imply quadratic costs"] },
  { report: "speech-hosting", faq: "enterprise-speech-api-self-hosted-break-even-selection-faq",
    zh: ["权重可下载，不等于服务免费", "核验精确权重许可、品牌声音和混合负载，再讨论GPU盈亏。", "单节点可接受并发仍未实测"],
    en: ["Downloadable weights are not a free service", "Verify exact artifact rights, voice rights and joint workloads before GPU economics.", "Admissible worker concurrency is unmeasured"] },
];
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const modules = await Promise.all(["brownfield.mjs", "showroom-degradation.mjs"].map(async name =>
  (await readFile(new URL(`./${name}`, import.meta.url), "utf8")).replace(/^export /gm, "")));
const reports = await Promise.all(topics.map(async topic => {
  const bytes = (await readFile(new URL(`./${topic.report}.report.json`, import.meta.url), "utf8")).replaceAll("\r\n", "\n");
  return { sha256: createHash("sha256").update(bytes).digest("hex"), report: JSON.parse(bytes) };
}));
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const cardSuffix = zh ? ".zh-CN" : "";
  const faqSuffix = zh ? "" : ".en";
  const cards = topics.map((topic, index) => {
    const [title, description, finding] = topic[zh ? "zh" : "en"];
    return `<article class="topic"><p class="eyebrow">${String(index + 1).padStart(2, "0")} · ${esc(finding)}</p>
<h3>${esc(title)}</h3><p>${esc(description)}</p><nav aria-label="${esc(title)}">
<a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/${topic.faq}${faqSuffix}.md">${t("Read the FAQ ↗", "阅读完整FAQ ↗")}</a>
<a href="${topic.report}-selection-cards${cardSuffix}.html">${t("7-card teaching deck", "7卡教学证据")}</a>
</nav><details><summary>${t("Evidence boundary and report seal", "证据边界与报告封存")}</summary>
<p>synthetic · independently_reproduced=false · provider_calls=${reports[index].report.provider_calls}</p>
<p>${t("Prices and outcomes are not vendor measurements. The FAQ states sources and unverified gates.", "金额和结果不是厂商实测。FAQ列出来源与待验证门控。")}</p>
<code class="seal">SHA256 ${reports[index].sha256}</code></details></article>`;
  }).join("");
  const html = `<!doctype html>
<html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${t("Enterprise voice decision workbench", "企业语音应用选型工作台")}</title>
<script>(()=>{const param=new URLSearchParams(window.location.search).get("scoutTheme");const theme=param||(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",theme);})();</script>
<style>
:root {
  color-scheme: light;
  --cp-bg: #f7f4ef;
  --cp-bg-elevated: #fcfbf8;
  --cp-surface: #ffffff;
  --cp-surface-soft: #f5f5f5;
  --cp-border: #dedede;
  --cp-border-strong: #919191;
  --cp-text: #242424;
  --cp-text-muted: #5c5c5c;
  --cp-text-soft: #6f6f6f;
  --cp-accent: #b11f4b;
  --cp-accent-hover: #9a1a41;
  --cp-accent-soft: rgba(177, 31, 75, 0.08);
  --cp-accent-fg: #ffffff;
  --cp-success: #16a34a;
  --cp-danger: #dc2626;
  --cp-warning: #f59e0b;
  --cp-link: #0078d4;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.12);
  --cp-overlay: rgba(255, 255, 255, 0.8);
  --cp-panel: rgba(255, 255, 255, 0.86);
  --cp-panel-strong: rgba(255, 255, 255, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.55);
  --cp-highlight: rgba(177, 31, 75, 0.12);
}
html[data-theme="dark"] {
  color-scheme: dark;
  --cp-bg: #3d3b3a;
  --cp-bg-elevated: #343231;
  --cp-surface: #292929;
  --cp-surface-soft: #2e2e2e;
  --cp-border: #474747;
  --cp-border-strong: #5f5f5f;
  --cp-text: #dedede;
  --cp-text-muted: #919191;
  --cp-text-soft: #b0b0b0;
  --cp-accent: #fd8ea1;
  --cp-accent-hover: #fb7b91;
  --cp-accent-soft: rgba(253, 142, 161, 0.14);
  --cp-accent-fg: #1a1a1a;
  --cp-success: #4ade80;
  --cp-danger: #f87171;
  --cp-warning: #fbbf24;
  --cp-link: #4da6ff;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.32);
  --cp-overlay: rgba(41, 41, 41, 0.88);
  --cp-panel: rgba(41, 41, 41, 0.72);
  --cp-panel-strong: rgba(41, 41, 41, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.04);
  --cp-highlight: rgba(253, 142, 161, 0.12);
}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font:17px/1.65 "Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif}
main{max-width:1120px;padding:32px 24px 64px;margin:auto}header{padding:24px 0 32px;border-bottom:1px solid var(--cp-border)}
.eyebrow{font-size:13px;font-weight:700;letter-spacing:.08em;color:var(--cp-accent)}h1{font-size:clamp(30px,5vw,52px);line-height:1.2;max-width:980px;margin:12px 0 24px}
h1,h2,h3{text-wrap:balance}h2{font-size:28px;line-height:1.3;margin:40px 0 20px}h3{font-size:22px;line-height:1.4;margin:8px 0 16px}p{margin:12px 0}
a{color:var(--cp-link);text-underline-offset:4px}a:hover{color:var(--cp-accent-hover)}a:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid var(--cp-accent);outline-offset:4px}
.lead{font-size:20px;max-width:880px}.warning{border-left:4px solid var(--cp-accent);background:var(--cp-accent-soft);padding:16px 20px;border-radius:10px}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}.topic,.panel{background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:16px;padding:24px;min-width:0}
.topic p{color:var(--cp-text-muted)}.topic .eyebrow{color:var(--cp-accent)}nav{display:flex;flex-wrap:wrap;gap:12px 20px}
details{margin-top:20px;border-top:1px solid var(--cp-border);padding-top:12px;font-size:14px}summary{cursor:pointer;font-weight:600}.seal{display:block;overflow-wrap:anywhere;font:12px/1.7 Consolas,"Courier New",monospace}
.inputs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}label{display:flex;flex-direction:column;gap:8px;font-size:15px}
input[type="number"],select{width:100%;font:inherit;padding:10px 12px;border:1px solid var(--cp-border-strong);border-radius:10px;background:var(--cp-bg-elevated);color:var(--cp-text)}
.check{display:flex;flex-direction:row;align-items:center;gap:12px}.check input{width:20px;height:20px;accent-color:var(--cp-accent)}
table{width:100%;border-collapse:collapse;font-size:15px;margin-top:24px}th,td{text-align:left;padding:12px 8px;border-bottom:1px solid var(--cp-border);overflow-wrap:anywhere}caption{text-align:left;font-weight:700}
.result{font-size:22px;font-weight:700;color:var(--cp-accent);padding:20px 0}.muted{color:var(--cp-text-muted);font-size:14px}.error{color:var(--cp-danger);font-weight:600}
footer{margin-top:40px;padding-top:24px;border-top:1px solid var(--cp-border);font-size:14px;color:var(--cp-text-muted)}
@media(max-width:720px){main{padding:20px 16px 40px}.grid,.inputs{grid-template-columns:1fr}.topic,.panel{padding:20px}h2{font-size:24px}table{font-size:14px}}
</style></head><body><main>
<header><nav aria-label="${t("Language", "语言")}"><a href="enterprise-voice-decision-hub.zh-CN.html" lang="zh-CN">简体中文</a><a href="enterprise-voice-decision-hub.html" lang="en">English</a></nav>
<p class="eyebrow">ENTERPRISE VOICE · APPLICATION ARCHITECTURE · 2026-12-22 NIGHT</p>
<h1>${t("Five voice decisions start with the business boundary, not a model leaderboard.", "5个语音选型决策，从业务边界开始。")}</h1>
<p class="lead">${t("Contact-center augmentation, meeting interpretation, showroom avatars, long calls and speech hosting. Each topic includes a bilingual six-part FAQ, application diagrams and sealed teaching evidence.", "联络中心增补、会议同传、展厅数字人、长时客服与语音自托管。每题都有双语六段FAQ、应用图解和封存教学证据。")}</p>
<p class="warning"><strong>SYNTHETIC · ${t("No provider calls or measured speech SLA.", "无供应商调用，无实测语音SLA。")}</strong><br>${t("Rates in this page's calculator are planning assumptions, not quotes. Linked guides classify any cited public component prices separately. Missing prices, quality and latency remain null/not measured; no model confidence or sales uplift is invented.", "本页计算器费率均为预算假设，不是报价；相关FAQ的公开组件价另有出处标注。缺失价格、质量与延迟保持null/未测，不编造模型置信度或销售提升。")}</p></header>
<section aria-labelledby="topics"><h2 id="topics">${t("Choose the decision you need to make", "从客户当前要做的决定开始")}</h2><div class="grid">${cards}</div></section>
<section aria-labelledby="budget"><h2 id="budget">${t("Change the contact-center workload, not the evidence label", "调整联络中心负载，不改变证据属性")}</h2>
<div class="panel"><p>${t("Uses the same tested accounting function as the archived contact-center report. Consultation meters two AI sessions and two phone legs; operator time includes consultation.", "复用封存联络中心报告的同一已测试函数。咨询计2路AI会话与2条电话腿；人工工时包含咨询。")}</p>
<div class="inputs"><label>${t("Cases", "案件数")}<input id="cases" type="number" value="2500" min="1" step="1"></label>
<label>${t("Handoff share (%)", "转人工比例（%）")}<input id="handoff" type="number" value="35" min="0" max="100" step="1"></label>
<label>${t("Self-operated AI session USD/min", "自营AI会话美元/分钟")}<input id="self-rate" type="number" value="0.10" min="0" step="0.01"></label>
<label>${t("Managed AI session USD/min", "托管AI会话美元/分钟")}<input id="managed-rate" type="number" value="0.16" min="0" step="0.01"></label></div>
<p id="budget-error" class="error" role="alert"></p>
<table><caption>${t("Synthetic budget · same declared workload", "合成预算 · 同一声明负载")}</caption><thead><tr><th>${t("Path", "路线")}</th><th>${t("Cohort total, USD", "此批总价，美元")}</th></tr></thead><tbody id="budget-results"></tbody></table>
<p id="budget-units" class="muted" aria-live="polite"></p><p class="muted">${t("Other rates and allocations remain the explicit archived assumptions. These are architecture scenarios, not provider quotes or equivalent-quality claims.", "其他费率与分摊仍沿用封存假设。这里只比较架构情景，不是供应商报价或同质量承诺。")}</p></div></section>
<section aria-labelledby="presentation"><h2 id="presentation">${t("Try an avatar outage without changing the order", "模拟展示降级，业务状态不变")}</h2>
<div class="panel"><p>${t("This offline fixture selects a presentation route only. It never creates a session, calls a vendor or changes business state.", "这个离线样例只选择展示路线，不创建会话、不调用供应商、不改变业务状态。")}</p>
<div class="inputs"><label class="check"><input id="wants-avatar" type="checkbox" checked>${t("Customer requests avatar", "客户希望使用数字人")}</label>
<label class="check"><input id="video-ready" type="checkbox" checked>${t("Simulated video ready", "模拟视频可用")}</label>
<label class="check"><input id="audio-ready" type="checkbox" checked>${t("Simulated audio ready", "模拟语音可用")}</label>
<label class="check"><input id="text-ready" type="checkbox" checked>${t("Simulated text ready", "模拟文字可用")}</label>
<label>${t("Avatar admission", "数字人准入")}<select id="admission"><option value="granted">${t("Granted", "已准入")}</option><option value="denied">${t("Denied", "未准入")}</option><option value="unknown">${t("Unknown", "未知")}</option></select></label></div>
<p id="presentation-result" class="result" aria-live="polite"></p><p class="muted">${t("Stop stale playback and reconcile remote closure separately. Presentation fallback is not permission to retry a purchase.", "停止旧播报并单独核对远端关闭。展示降级不是重试购买的授权。")}</p></div></section>
<footer><p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/enterprise-voice-model-version-release-selection-faq${faqSuffix}.md">${t("Operational follow-up: aliases, model versions and release qualification ↗", "运营补充：别名、模型版本与发布准入 ↗")}</a> · <a href="release-qualification-selection-cards${cardSuffix}.html">${t("Release teaching cards", "发布教学七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/contact-center-peak-overflow-callback-selection-faq${faqSuffix}.md">${t("Peak demand: AI, human queues and consented callbacks ↗", "高峰补充：AI、人工队列与获同意回拨 ↗")}</a> · <a href="peak-overflow-selection-cards${cardSuffix}.html">${t("Queue planning cards", "队列规划七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/enterprise-voice-processing-boundary-selection-faq${faqSuffix}.md">${t("Data boundaries: ingress, inference and storage ↗", "数据补充：接入、推理与存储边界 ↗")}</a> · <a href="processing-scope-selection-cards${cardSuffix}.html">${t("Processing-scope cards", "处理边界七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/camera-input-avatar-output-selection-faq${faqSuffix}.md">${t("Multimodal retail: camera input versus avatar output ↗", "多模态补充：相机输入与数字人输出 ↗")}</a> · <a href="multimodal-directions-selection-cards${cardSuffix}.html">${t("Independent-meter cards", "独立计量七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/sales-voice-training-transfer-evidence-selection-faq${faqSuffix}.md">${t("Sales voice practice: transfer evidence and pilot economics ↗", "对练补充：任务迁移证据与试点投入 ↗")}</a> · <a href="training-transfer-selection-cards${cardSuffix}.html">${t("Training-evidence cards", "学习证据七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/device-voice-activation-plane-selection-faq${faqSuffix}.md">${t("Device voice: local activation and bounded cloud sessions ↗", "设备补充：本地激活与限定云会话 ↗")}</a> · <a href="device-activation-selection-cards${cardSuffix}.html">${t("Fleet-meter cards", "设备计量七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/browser-voice-media-control-path-selection-faq${faqSuffix}.md">${t("Browser voice: media, trusted control and observation ↗", "浏览器补充：媒体、可信控制与观测 ↗")}</a> · <a href="browser-path-selection-cards${cardSuffix}.html">${t("Media-path cards", "媒体路径七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/voice-platform-exit-assets-selection-faq${faqSuffix}.md">${t("Platform exit: asset rights, references and migration payback ↗", "退出补充：资产权利、引用与迁移回本 ↗")}</a> · <a href="migration-assets-selection-cards${cardSuffix}.html">${t("Migration-economics cards", "迁移经济性七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/voice-knowledge-ownership-selection-faq${faqSuffix}.md">${t("Voice knowledge: managed KB versus shared enterprise retrieval ↗", "知识补充：内置KB与共享企业检索 ↗")}</a> · <a href="knowledge-ownership-selection-cards${cardSuffix}.html">${t("Knowledge-ownership cards", "知识责任七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/enterprise-voice-caption-text-access-selection-faq${faqSuffix}.md">${t("Inclusive service: captions, typed input and independent text ↗", "可访问服务：字幕、文本输入与独立业务入口 ↗")}</a> · <a href="caption-access-selection-cards${cardSuffix}.html">${t("Modality-access cards", "模式选择七卡")}</a></p>
<p><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/contact-center-supervision-private-coaching-selection-faq${faqSuffix}.md">${t("Contact-center Copilot: private advice and customer speech ↗", "坐席补充：私有建议、旁听与客户发声 ↗")}</a> · <a href="private-coaching-selection-cards${cardSuffix}.html">${t("Audience-control cards", "受众边界七卡")}</a></p>
<p>${t("Official sources were checked on 2026-12-22/23. Verification dates are not product launch dates. Exact source revisions and limitations are in each FAQ/report. AI-assisted research requires human approval.", "官方来源于2026-12-22/23核验；核验日不是产品发布日期。精确来源版本和边界见各FAQ/报告。AI辅助研究，需人工审批。")}</p>
<p>${t("Local static page, no analytics or network API requests. Seven-card decks use their stricter script-free CSP. Code is under the repository LICENSE; upstream services and model assets retain their own terms.", "本页为本地静态页面，无分析追踪或网络API请求。七卡使用更严格的无脚本CSP。代码按仓库LICENSE；上游服务与模型资产适用各自条款。")}</p>
<a href="https://github.com/turbo998/voice-agent-lab">${t("Source repository ↗", "来源仓库 ↗")}</a></footer>
</main><script type="module">
${modules.join("\n").replaceAll("</script>", "<\\/script>")}
const zh=${JSON.stringify(zh)};
const t=(en,cn)=>zh?cn:en;
const money=new Intl.NumberFormat(zh?"zh-CN":"en-US",{style:"currency",currency:"USD"});
const byId=id=>document.getElementById(id);
function updateBudget(){
  const results=byId("budget-results"), error=byId("budget-error");
  try {
    const input={...brownfieldInput,cases:byId("cases").valueAsNumber,handoffShare:byId("handoff").valueAsNumber/100,
      paths:brownfieldInput.paths.map(path=>({...path,aiSessionMinuteRate:path.id==="self-operated-overlay"?byId("self-rate").valueAsNumber:
        path.id==="managed-overlay"?byId("managed-rate").valueAsNumber:path.aiSessionMinuteRate}))};
    const r=augmentationBudget(input); results.replaceChildren();
    const names=zh?["自营增补","托管增补","替换过渡"]:["Self-operated overlay","Managed overlay","Replacement transition"];
    r.paths.forEach((path,index)=>{const row=document.createElement("tr");for(const value of [names[index],money.format(path.total)]){
      const cell=document.createElement("td");cell.textContent=value;row.append(cell);}results.append(row);});
    byId("budget-units").textContent=t("Billed AI session-minutes: ","计费AI会话分钟：")+r.aiSessionMinutes+
      t(" · human work minutes: "," · 人工工作分钟：")+r.humanMinutes+t(" · phone-leg minutes: "," · 电话腿分钟：")+r.phoneLegMinutes;
    error.textContent="";
  } catch(e) {
    if(!(e instanceof RangeError||e instanceof TypeError))throw e;
    results.replaceChildren();byId("budget-units").textContent=t("Budget unavailable; correct the inputs.","预算不可用，请修正输入。");
    error.textContent=t("Enter finite nonnegative rates, a positive whole case count and a handoff share from 0 to 100%.","请输入有限非负费率、正整数案件数和0–100%的转人工比例。");
  }
}
function updatePresentation(){
  const mode=selectPresentation({avatarRequested:byId("wants-avatar").checked,avatarAdmission:byId("admission").value,
    videoReady:byId("video-ready").checked,audioReady:byId("audio-ready").checked,textReady:byId("text-ready").checked});
  const names=zh?{avatar:"数字人",voice:"语音",text:"文字","assistance-required":"需要其他协助"}:
    {avatar:"Avatar",voice:"Voice",text:"Text","assistance-required":"Assistance required"};
  byId("presentation-result").textContent=t("Presentation: ","展示路线：")+names[mode];
}
for(const id of ["cases","handoff","self-rate","managed-rate"])byId(id).addEventListener("input",updateBudget);
for(const id of ["wants-avatar","video-ready","audio-ready","text-ready","admission"])byId(id).addEventListener("change",updatePresentation);
updateBudget();updatePresentation();
</script></body></html>`;
  await writeFile(new URL(`../../site/enterprise-voice-decision-hub${zh ? ".zh-CN" : ""}.html`, import.meta.url), html);
}
