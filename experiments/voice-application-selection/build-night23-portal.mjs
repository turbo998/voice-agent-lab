import { readFile, writeFile } from "node:fs/promises";

const topics = [
  { id: "mobile", faq: "mobile-voice-app-lifecycle-selection-faq", cards: "workflows/mobile-lifecycle-cards",
    workbench: "workflows/mobile-lifecycle.html", report: "voice-application-selection/mobile-lifecycle",
    zh: ["切换App，不等于云语音结束", "浏览器/PWA与原生按生命周期选。页面、许可、媒体、业务和用量分别核对。"],
    en: ["Switching apps is not ending cloud voice", "Choose browser/PWA or native by lifecycle. Separate visibility, grants, media, business and usage."] },
  { id: "call-economics", faq: "contact-center-queue-full-call-economics-selection-faq", cards: "economics/capacity-cards",
    report: "voice-economics/capacity",
    zh: ["客户分钟，不等于重叠Agent分钟", "整通电话和转接重叠分别计量；队列只是辅助假设，不是新吞吐实测。"],
    en: ["Caller minutes differ from overlapping agent minutes", "Meter full-call and overlapping handoff work separately; queue arithmetic is not measured throughput."] },
  { id: "practice-visibility", faq: "sales-practice-role-coach-visibility-selection-faq", cards: "economics/practice-cards",
    report: "voice-economics/practice",
    zh: ["私有教练反馈，不自动进入角色对话", "区分演员、教练和已批准学员反馈；本地投影只消费已验证的授权。"],
    en: ["Private coaching is not actor conversation", "Separate actor, coach and approved learner feedback. Local projection consumes already verified grants."] },
];
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const template = await readFile(new URL("../../site/enterprise-voice-selection.html", import.meta.url), "utf8");
const variables = template.slice(template.indexOf(":root {"), template.indexOf("*{box-sizing"));
if (!variables.includes("--cp-bg:") || !variables.includes('html[data-theme="dark"]')) throw new Error("Missing shared theme tokens");
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const suffix = zh ? ".zh-CN" : "";
  const t = (en, cn) => zh ? cn : en;
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${t("Enterprise voice application decisions · 2026-12-23", "企业语音应用选型 · 2026-12-23")}</title>
<script>(()=>{const p=new URLSearchParams(location.search).get("scoutTheme");document.documentElement.dataset.theme=p||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");})();</script>
<style>${variables}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font:17px/1.65 "Segoe UI",Aptos,Calibri,sans-serif}
main{max-width:1160px;margin:auto;padding:32px 24px 64px}h1{font-size:clamp(30px,5vw,50px);line-height:1.2}h2{font-size:24px;line-height:1.35}
.kicker{color:var(--cp-accent);font-weight:700}.notice,article{background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:16px;padding:24px}
.notice{background:var(--cp-accent-soft);margin:24px 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
article{min-width:0}a{color:var(--cp-link);text-underline-offset:3px}a:focus-visible{outline:3px solid var(--cp-accent);outline-offset:3px}
nav{display:flex;flex-wrap:wrap;gap:12px 20px}.muted{color:var(--cp-text-muted)}code{overflow-wrap:anywhere;font:14px/1.6 Consolas,monospace}
footer{margin-top:32px;border-top:1px solid var(--cp-border);padding-top:20px}@media(max-width:740px){main{padding:16px}.grid{grid-template-columns:1fr}article{padding:18px}}
</style></head><body><main><header><nav><strong class="kicker">ENTERPRISE VOICE · APPLICATION DECISIONS</strong>
<a href="voice-night-2026-12-23${zh ? "" : ".zh-CN"}.html">${zh ? "English" : "中文"}</a></nav>
<h1>${t("Design the complete voice service, not just a convincing demo", "选完整语音服务，不只选一段好听的演示")}</h1>
<p>${t("Current-shift application research · mobile lifecycle, full-call meters and role-specific practice visibility.", "本班企业应用研究：移动端生命周期、整通电话计量与对练角色可见性。")}</p>
<div class="notice"><strong>${t("Synthetic architecture teaching, not a model benchmark", "合成架构教学，不是模型benchmark")}</strong>
<p>${t("No real calls, mobile-device trials or measured speech quality/latency. Budgets use declared assumptions, not complete vendor quotes. Historical unpublished work is not counted as new research.", "无真实通话、真机试验或语音质量/时延实测；预算使用明确假设，不是完整报价。历史未发布成果不计作本班新研究。")}</p></div></header>
<section class="grid" aria-label="${t("Independent application topics", "独立应用专题")}">${topics.map(topic => `<article data-topic="${topic.id}">
<p class="kicker">${t("APPLICATION / ARCHITECTURE / SELECTION", "应用 / 架构 / 选型")}</p><h2>${esc(topic[zh ? "zh" : "en"][0])}</h2>
<p>${esc(topic[zh ? "zh" : "en"][1])}</p><nav>
<a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/${topic.faq}${zh ? "" : ".en"}.md">${t("Read the decision FAQ", "阅读选型FAQ")}</a>
<a href="${topic.cards}${suffix}.html">${t("Seven-card evidence", "七卡证据")}</a>
${topic.workbench ? `<a href="${topic.workbench}">${t("Offline calculator and state review", "离线计算器与状态评审")}</a>` : ""}</nav>
<p class="muted"><a href="https://github.com/turbo998/voice-agent-lab/blob/main/experiments/${topic.report}${zh ? "" : ".en"}.report.json">${t("Sealed synthetic inputs and limits", "封存合成输入与限制")}</a></p></article>`).join("")}</section>
<footer><p>${t("Official documentation and release metadata were checked on 2026-12-23; verification dates are not launch dates. Exact sources and unresolved qualifications are in each bilingual FAQ.", "官方资料及发布元数据于2026-12-23核验；核验日不是功能首发日。精确来源与未决资格见各双语FAQ。")}</p>
<nav><a href="https://github.com/turbo998/voice-agent-lab">${t("Source repository", "来源仓库")}</a><a href="https://github.com/turbo998/voice-agent-lab/blob/main/LICENSE">${t("Repository license", "仓库许可")}</a><a href="workflows/azure-icons-NOTICE.txt">${t("Official icon provenance / terms", "官方图标来源与条款")}</a></nav>
<p class="muted">AI-assisted research · provider inference calls 0 · independently_reproduced=false</p></footer></main></body></html>`;
  await writeFile(new URL(`../../site/voice-night-2026-12-23${suffix}.html`, import.meta.url), html);
}
