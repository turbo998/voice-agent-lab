import { writeFile } from "node:fs/promises";

const topics = [
  { id: "service-desk", slug: "service-desk-duplex-delegation",
    title: ["Conversation is not completed work", "持续对话，不等于业务完成"],
    question: ["Native duplex, Realtime or controlled speech?", "全双工、Realtime还是受控级联？"],
    finding: ["Choose backend ownership and approved playback before comparing session rates.", "先明确后台责任与审定播放，再比较会话单价。"] },
  { id: "multilingual", slug: "multilingual-helpdesk-route-capacity",
    title: ["A detected language is not a qualified service", "识别到语言，不等于能交付服务"],
    question: ["Can the whole path serve the customer's locale?", "完整路径能否服务客户选择的locale？"],
    finding: ["Qualify recognition, reasoning, speech, knowledge, human fallback and local capacity.", "逐项核对理解、推理、发声、知识、人工及本语言容量。"] },
  { id: "peak-burst", slug: "voice-peak-burst-reserve-economics",
    title: ["Whole-call meters change burst economics", "整通计量，改变高峰经济性"],
    question: ["Reserve capacity, enable burst or queue?", "买预留、临时burst还是排队？"],
    finding: ["A call's burst tag may outlast the occupancy peak; compare equal service, not rejected-call savings.", "burst打标可持续到通话结束；比较相同服务，拒接不是节省。"] },
  { id: "voice-continuity", slug: "enterprise-brand-voice-continuity",
    title: ["A brand voice is not a portable identifier", "品牌音色，不是通用可移植ID"],
    question: ["Can the exact asset run in native and TTS paths?", "同一资产能否用于原生和TTS路径？"],
    finding: ["Creation type, rights, model/API support and release QA are independent requirements.", "创建类型、权利、模型/API支持与发布QA分别验收。"] },
  { id: "release-radar", slug: "enterprise-voice-new-year-capability-radar",
    title: ["An announcement is not a production-ready path", "有模型公告，不等于已有生产交付路径"],
    question: ["Which recent capability deserves a customer PoC?", "哪些近期能力值得客户PoC？"],
    finding: ["Separate publication dates, sampled metadata, documented capability and unmeasured customer outcomes.", "分开原始发布日期、采样元数据、文档能力与未测客户效果。"] },
];
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const selected = process.argv.slice(2);
if (selected.some(id => !topics.some(topic => topic.id === id))) throw new Error("Unknown service-design topic");
const visibleTopics = selected.length ? topics.filter(topic => selected.includes(topic.id)) : topics;
for (const zh of [false, true]) {
  const i = zh ? 1 : 0, t = (en, cn) => zh ? cn : en;
  const html = `<!doctype html><html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${t("Enterprise voice service design", "企业语音服务设计与选型")}</title>
<style>*{box-sizing:border-box}body{margin:0;background:#f8fafc;color:#0f172a;font:18px/1.65 "Segoe UI",Arial,sans-serif}main{max-width:1120px;margin:auto;padding:36px 22px}header{border-top:8px solid #3b82f6;padding-top:24px}h1{font-size:clamp(30px,5vw,50px);line-height:1.15;max-width:960px}h2{font-size:25px;line-height:1.3}a{color:#1d4ed8;text-underline-offset:3px}a:focus-visible{outline:3px solid #1d4ed8;outline-offset:4px}.lead{font-size:21px;color:#334155}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:30px}article{border:1px solid #cbd5e1;border-radius:16px;background:white;padding:26px;overflow-wrap:anywhere}article small{font-weight:700;color:#4f46e5}.links{display:flex;flex-wrap:wrap;gap:14px}.notice{padding:22px;background:#0f172a;color:#f8fafc;border-radius:14px;margin:28px 0}.notice a{color:#93c5fd}footer{border-top:1px solid #cbd5e1;margin-top:36px;padding-top:18px;color:#475569;font-size:15px}@media(max-width:700px){.grid{grid-template-columns:1fr}main{padding:20px 16px}article{padding:22px}}</style></head>
<body><main><header><nav aria-label="${t("Language", "语言")}"><a href="${zh ? "index.html" : "index.zh-CN.html"}">${zh ? "English" : "中文"}</a> · <a href="https://github.com/turbo998/voice-agent-lab">${t("Domain repository", "领域仓库")}</a></nav>
<p>ENTERPRISE VOICE · APPLICATION / ARCHITECTURE / SELECTION</p><h1>${t("Choose a voice service that completes the right work", "选择能把业务办对的企业语音方案")}</h1>
<p class="lead">${t("Decision guides for enterprise architects: conversational control, multilingual service, peak capacity, brand voices and evidence-led adoption.", "面向企业方案架构师的决策导读：对话控制、多语种、高峰容量、品牌音色与证据驱动采用。")}</p></header>
<aside class="notice"><strong>${t("Evidence boundary", "证据边界")}</strong><p>${t("Official capabilities and selected public meters were checked on 2026-12-31. All example TCO, capacity and QA workloads are synthetic. No model APIs, calls, voice cloning or audio quality tests were performed; missing performance stays null.", "官方能力与部分公开计量于2026-12-31核验。示例TCO、容量和QA负载均为合成；未调用模型、拨号、克隆音色或测试音质，缺测性能保留null。")}</p></aside>
<section class="grid" aria-label="${t("Decision guides", "决策导读")}">${visibleTopics.map((topic, n) => `<article><small>${n + 1} / ${visibleTopics.length} · ${esc(topic.question[i])}</small><h2>${esc(topic.title[i])}</h2><p>${esc(topic.finding[i])}</p>
<nav class="links" aria-label="${esc(topic.title[i])}"><a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/${topic.slug}-selection-faq${zh ? "" : ".en"}.md">${t("Selection FAQ", "选型FAQ")}</a><a href="${topic.id}-workbench.html">${t("Local budget and architecture", "本地预算与架构")}</a><a href="${topic.id}-cards${zh ? ".zh-CN" : ""}.html">${t("Seven evidence cards", "7张证据卡")}</a><a href="https://github.com/turbo998/voice-agent-lab/blob/main/experiments/voice-service-design/${topic.id}${zh ? "" : ".en"}.report.json">${t("Sealed data", "封存数据")}</a></nav></article>`).join("")}</section>
<footer>${t("AI-assisted research, not a model benchmark or procurement certification. Architecture, rights, eligibility and prices require human review. No external scripts, fonts or network requests.", "AI辅助研究，不是模型benchmark或采购认证。架构、权利、准入与价格须人工评审。页面无外部脚本、字体或网络请求。")}</footer></main></body></html>`;
  await writeFile(new URL(`../../site/service-design/index${zh ? ".zh-CN" : ""}.html`, import.meta.url), html);
}
