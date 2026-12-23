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
  { id: "qa-coverage", faq: "voice-qa-coverage-review-selection-faq", cards: "workflows/qa-coverage-cards",
    workbench: "workflows/qa-coverage.html", report: "voice-application-selection/qa-coverage",
    zh: ["先看覆盖率，再看QA通过率", "提取、抽样质检、独立复核与业务事实分开；未知不补成成功。"],
    en: ["Inspect coverage before QA pass rates", "Separate extraction, sampled evaluation, human review and business facts; unknown is not success."] },
  { id: "fallback-scope", faq: "voice-failover-scope-selection-faq", cards: "workflows/fallback-scope-cards",
    workbench: "workflows/fallback-scope.html", report: "voice-application-selection/fallback-scope",
    zh: ["模型fallback，不等于完整服务恢复", "区分Inference、插件与Python逐轮Realtime；部分输出、音频缺口与业务重试分别核验。"],
    en: ["Model fallback is not complete service recovery", "Separate Inference, plugins and Python turn-based realtime; qualify partial output, audio gaps and business retries."] },
  { id: "terminology", faq: "meeting-terminology-release-acceptance-selection-faq", cards: "economics/terminology-cards",
    report: "voice-economics/terminology",
    zh: ["术语发布要过识别、翻译与发音三段", "固定版本、方向与实际路径；词表命中不证明完整同传质量。"],
    en: ["Terminology needs recognition, translation and pronunciation", "Freeze revision, direction and route; vocabulary recognition alone does not establish interpretation quality."] },
  { id: "avatar-funnel", faq: "retail-avatar-funnel-unit-economics-selection-faq", cards: "economics/avatar-funnel-cards",
    report: "voice-economics/avatar-funnel",
    zh: ["数字人看完整访客漏斗与增量贡献", "保留未启动、失败与回退访客；活动视频分钟不等于语音分钟或收入。"],
    en: ["Evaluate the full avatar visitor funnel and contribution", "Retain nonstarts, failures and fallback visitors; active video minutes are not speech minutes or revenue."] },
  { id: "ownership", faq: "voice-orchestration-ownership-tco-selection-faq", cards: "economics/ownership-cards",
    report: "voice-economics/ownership",
    zh: ["原生/级联与自建/托管，是两条选型轴", "比较六平台运行责任与保留工程成本，不把假设交点当市场价格。"],
    en: ["Native/cascade and build/buy are separate axes", "Compare six-platform responsibilities and retained engineering; hypothetical crossover is not market pricing."] },
  { id: "survey", faq: "voice-survey-explicit-rating-nonresponse-selection-faq", cards: "economics/survey-cards",
    report: "voice-economics/survey",
    zh: ["明确评分才进CSAT，没答也留在分母", "回应者top-two不外推所有客户，情绪、拒答与含糊不伪造为评分。"],
    en: ["Only explicit ratings enter respondent CSAT", "Retain nonresponse denominators; sentiment, refusal and ambiguity are not invented ratings."] },
  { id: "approval", faq: "employee-voice-secure-screen-approval-selection-faq", cards: "economics/approval-cards",
    report: "voice-economics/approval",
    zh: ["语音转安全屏，仍需精确业务批准", "会话身份、step-up与当前动作授权分别核验；离线断言不是IdP实测。"],
    en: ["Voice-to-screen still needs exact-action approval", "Separate session identity, step-up and business authority; offline assertions are not live IdP evidence."] },
  { id: "contact-memory", faq: "voice-contact-memory-crm-authority-selection-faq", cards: "workflows/contact-memory-cards",
    workbench: "workflows/contact-memory.html", report: "voice-application-selection/contact-memory",
    zh: ["跨通话记忆，不等于身份或CRM事实", "读写、清空、未来保存与操作计费分开；历史摘要不授权业务。"],
    en: ["Cross-call memory is not identity or CRM fact", "Separate read/save/clear, future updates and operation billing; a brief grants no business authority."] },
  { id: "device-evidence", faq: "smart-device-voice-reported-state-evidence-selection-faq", cards: "economics/device-evidence-cards",
    report: "voice-economics/device-evidence",
    zh: ["设备已报告，不等于此刻物理状态已确认", "型号、固件、desired/reported与观察时间分开；旧观察不能因新接收而变新鲜。"],
    en: ["Reported device state is not guaranteed physical state now", "Separate model, firmware, desired/reported and observation time; newly received old observations stay old."] },
  { id: "regional", faq: "voice-regional-routing-active-session-recovery-selection-faq", cards: "economics/regional-cards",
    workbench: "economics/regional-workbench.html", report: "voice-economics/regional",
    zh: ["新呼叫可改路由，不代表活跃会话已恢复", "地域、额度、身份、业务与配置分别验收；候选不等于已预留。"],
    en: ["New-call routing does not restore an active session", "Qualify region, quota, identity, business and configuration; a candidate is not a reservation."] },
  { id: "realtime-mode", faq: "voice-realtime-mode-settings-transfer-selection-faq", cards: "economics/realtime-mode-cards",
    report: "voice-economics/realtime-mode",
    zh: ["切换语音模式，要审查设置回潮与转接图", "被忽略的设置不等于已删除；双向兼容与平台/token账单各自核对。"],
    en: ["Mode changes require settings and transfer-graph review", "Ignored settings are not deleted; qualify both transfer directions and platform/token units."] },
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
<p>${t(`${topics.length} current-shift application topics · customer service, employee assistants, meetings, practice and retail.`, `本班${topics.length}个独立应用专题：客服、员工助手、会议、对练与零售。`)}</p>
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
