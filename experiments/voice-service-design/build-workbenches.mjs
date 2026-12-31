import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const field = (id, value, en, zh, step = 1) => ({ id, value, en, zh, step });
const pair = (en, zh) => ({ en, zh });
const configs = {
  "service-desk": {
    slug: "service-desk-duplex-delegation",
    title: pair("Service desk: duplex conversation and completed work", "企业服务台：持续对话与业务完成"),
    short: pair("Service desk: conversation and business state", "企业服务台：对话与业务状态"),
    summary: pair("Compare session-only rates, full synthetic budgets and slow-tool waiting without calling a provider.", "不调用厂商，比较会话单价、完整合成预算与慢工具等待。"),
    fields: report => [
      field("contacts", report.assumptions.contacts, "Customer contacts", "客户联系次数"),
      field("waitSecondsPerTask", 0, "Extra nonoverlapping wait per task, seconds", "每任务额外非重叠等待，秒"),
      field("sessionRate", 0.05, "Assumed session USD / connected minute", "假设会话USD/连接分钟", 0.005),
    ],
    scenarios: report => report.budgets.map(row => ({ id: row.id, en: row.id, zh: row.id })),
    setup: report => `const defaults=${JSON.stringify(report.assumptions)};
const profiles=${JSON.stringify(report.budgets.map(({ id, sessionRate }) => ({ id, sessionRate })))};
return {
 runCase(id){const profile=profiles.find(x=>x.id===id);if(!profile)throw new RangeError("Unknown profile");
 return {profile:id,...serviceDeskBudget({...defaults,sessionRate:profile.sessionRate}),actualProviderCall:false};},
 budget(values){return serviceDeskBudget({...defaults,...values});}
};`,
    modules: ["service-desk.mjs"],
    cost: pair("The editable budget is an assumed duration-metered profile, independent of the selected fixed scenario. It does not update a vendor quote.", "可编辑预算是独立于固定情形的假设时长profile，不会修改厂商报价。"),
    nodes: [
      ["Web / App / phone", "Customer conversation", "No real media here"],
      ["API Management + app", "Auth and task versions", "Backend work ownership"],
      ["Azure OpenAI option", "Qualified native session", "Verify endpoint and model"],
      ["Cosmos DB: task state", "Confirmed business result", "Not model memory"],
      ["Azure Speech option", "Approved text / recording", "Separate playback path"],
      ["Application Insights", "Useful answer and receipts", "No measured latency here"],
    ],
    zhNodes: [["Web / App / 电话","客户对话","本例无真实媒体"],["API Management + 应用","授权与任务版本","后台工作责任"],["Azure OpenAI参考选项","已验收原生会话","核对端点与模型"],["Cosmos DB：任务状态","已核对业务结果","不是模型记忆"],["Azure Speech参考选项","审定文本或录音","独立播放路径"],["Application Insights","有效答案与业务收据","本例无真实时延"]],
    icons: [null, "api", "openai", "cosmos", "speech", "insights"],
  },
  multilingual: {
    slug: "multilingual-helpdesk-route-capacity",
    title: pair("Multilingual service: qualify the complete path", "多语种服务：验收完整业务路径"),
    short: pair("Multilingual service: preference and capacity", "多语种服务：偏好、资格与容量"),
    summary: pair("A detector hint does not override confirmed preference or reserve model, human and business capacity.", "检测提示不覆盖已确认偏好，也不自动预留模型、人工或业务容量。"),
    fields: report => [
      field("monthlyMinutes", report.input.routes.reduce((sum, row) => sum + row.monthlyMinutes, 0), "Monthly connected minutes", "月连接分钟"),
      field("qaHours", report.input.qaHours, "Monthly language QA hours", "每月语言QA小时", 0.5),
      field("englishVoiceRate", report.input.routes[0].voiceRate, "Assumed English path USD / minute", "假设英语路径USD/分钟", 0.005),
    ],
    scenarios: report => report.cases.map(row => ({ id: row.id, en: row.id, zh: row.id })),
    setup: report => `const defaults=${JSON.stringify(report.input)};
const cases=${JSON.stringify(report.cases.map(({ id, input }) => ({ id, input })))};
return {
 runCase(id){const item=cases.find(x=>x.id===id);if(!item)throw new RangeError("Unknown language case");
 return {case:id,...planLanguageAdmission(item.input),actualProviderCall:false};},
 budget(values){const ratio=values.monthlyMinutes/${report.budget.monthlyMinutes};
 return multilingualPlan({...defaults,qaHours:values.qaHours,routes:defaults.routes.map((row,i)=>({...row,
 monthlyMinutes:row.monthlyMinutes*ratio,voiceRate:i===0?values.englishVoiceRate:row.voiceRate}))});}
};`,
    modules: ["../enterprise-voice-workflows/admission.mjs", "multilingual.mjs"],
    cost: pair("Rates, monthly mix and peak arrival assumptions are synthetic; monthly minutes do not determine peak concurrency.", "单价、月分钟组合与高峰到达均为假设；月分钟不决定峰值并发。"),
    nodes: [
      ["Customer language", "Confirmed preference", "Detection is a hint"],
      ["API Management + app", "Approved locale directory", "Fresh admission gate"],
      ["Azure Speech option", "Recognition / output", "Exact product and locale"],
      ["Cosmos DB: evidence", "Locale and policy versions", "Explicit qualification"],
      ["Business / human path", "Localized knowledge", "Qualified human capacity"],
      ["Application Insights", "Per-language outcomes", "No language score here"],
    ],
    zhNodes: [["客户服务语言","已确认偏好","检测仅作提示"],["API Management + 应用","审定locale目录","新鲜准入快照"],["Azure Speech参考选项","识别与输出","精确产品与语言"],["Cosmos DB：资格证据","语言与政策版本","明确验收状态"],["业务与人工路径","本地化知识","已验收人工容量"],["Application Insights","按语言记录结果","本例无语言评分"]],
    icons: [null, "api", "speech", "cosmos", null, "insights"],
  },
  "peak-burst": {
    slug: "voice-peak-burst-reserve-economics",
    title: pair("Peak service: whole-call burst and reserve", "高峰服务：整通burst与容量预留"),
    short: pair("Peak service: admission, quota and reserve", "高峰服务：准入、额度与预留"),
    summary: pair("Replay a fixed synthetic surge and compare full-call premiums with assumed reserve costs.", "回放固定合成来电潮，对比整通附加费与假设预留费用。"),
    fields: report => [
      field("monthlyMinutes", report.input.monthlyMinutes, "Monthly connected minutes", "月连接分钟"),
      field("wavesPerMonth", report.input.wavesPerMonth, "Synthetic surge waves per month", "每月合成高峰波次数"),
      field("slotMonthlyPrice", report.input.slotMonthlyPrice, "Assumed USD / extra slot / month", "假设USD/额外槽/月", 1),
    ],
    scenarios: () => [
      { id: "base-only", ...pair("10 slots only", "只有10槽") },
      { id: "burst", ...pair("10 base / 30 burst cap", "10基础/30突发上限") },
      { id: "reserve", ...pair("16 reserved slots", "16个预留槽") },
    ],
    setup: report => `const defaults=${JSON.stringify(report.input)};
const calls=${JSON.stringify(report.calls)};
return {
 runCase(id){const capacities={"base-only":[10,10],burst:[10,30],reserve:[16,16]}[id];
 if(!capacities)throw new RangeError("Unknown surge case");
 const r=replayPeak({calls,standardSlots:capacities[0],maximumSlots:capacities[1]});
 return {offered:calls.length,admitted:r.admitted.length,rejected:r.rejected.length,peak:r.peak,
 burstTaggedMinutes:r.burstTaggedMinutes,aboveLimitSlotMinutes:r.aboveLimitSlotMinutes,scope:r.scope,actualCalls:0};},
 budget(values){const r=burstReserveBudget({...defaults,...values,wave:replayPeak({calls,standardSlots:10,maximumSlots:30})});
 return {...r,total:r.burstTotal,displayScope:"Main total is burst strategy; reserveTotal is the alternative, subject to equal-service qualification"};}
};`,
    modules: ["peak-burst.mjs"],
    cost: pair("Main total shows the burst strategy; reserve cost appears in the detailed result. No real queue, cold start or model quota is simulated.", "主总额为burst策略，预留费用见明细；不模拟真实队列、冷启动或模型额度。"),
    nodes: [
      ["Inbound / outbound", "Customer priority", "Different traffic classes"],
      ["API Management + app", "Fair admission and budget", "Reserve before creation"],
      ["Azure OpenAI option", "Model session capacity", "Not call-platform quota"],
      ["Cosmos DB: reservations", "Current ownership", "Unknown outcomes retained"],
      ["Queue / human fallback", "Bounded waiting", "Complete telephony bill"],
      ["Application Insights", "Capacity and full-call cost", "No load test here"],
    ],
    zhNodes: [["入站与出站","客户优先级","不同流量类别"],["API Management + 应用","公平准入与预算","预留后再创建"],["Azure OpenAI参考选项","模型会话容量","不是通话平台额度"],["Cosmos DB：预留记录","当前资源责任","保留未知结果"],["队列与人工回退","有界等待","完整电话账单"],["Application Insights","容量与整通费用","本例没有压测"]],
    icons: [null, "api", "openai", "cosmos", null, "insights"],
  },
  "voice-continuity": {
    slug: "enterprise-brand-voice-continuity",
    title: pair("Brand voice: asset support and QA economics", "品牌音色：资产支持与QA经济性"),
    short: pair("Brand voice: approved assets and playback", "品牌音色：已批准资产与播放"),
    summary: pair("Inspect exact asset/model rights and recalculate connected-time versus output-time budgets without using a real voice.", "不使用真人声音，核对资产/模型权利，并复算连接时长与输出时长预算。"),
    fields: report => [
      field("connectedMinutes", report.input.connectedMinutes, "Customer connected minutes", "客户连接分钟"),
      field("spokenFraction", report.input.spokenFraction, "Assistant speech fraction, 0 to 1", "助手发声比例，0至1", 0.05),
      field("locales", report.input.locales, "Locales in QA matrix", "QA矩阵语言数"),
    ],
    scenarios: () => [
      { id: "qualified", ...pair("Qualified synthetic asset", "已验收合成资产") },
      { id: "different-model", ...pair("Different target model", "不同目标模型") },
      { id: "revoked", ...pair("Voice rights revoked", "音色权利已撤销") },
      { id: "markup", ...pair("Markup capability required", "需要markup能力") },
    ],
    setup: report => `const defaults=${JSON.stringify(report.input)};
const example={tenant:"synthetic-tenant",phase:"generate",nowMs:1000,asset:{tenant:"synthetic-tenant",
 id:"synthetic-voice",revision:"v1",consentEpoch:"c1",qualifiedModel:"model-a",rightsReference:"synthetic-only",
 rightsReviewed:true,providerEligibilityVerified:true,voiceQualificationVerified:true,supportsSsml:false,
 status:"approved",expiresAtMs:2000,locales:["en-US"],channels:["web"],purposes:["support"]},
 request:{voiceId:"synthetic-voice",assetRevision:"v1",consentEpoch:"c1",model:"model-a",locale:"en-US",
 channel:"web",purpose:"support",contentRevision:"p1",requiresSsml:false}};
return {
 runCase(id){const item=structuredClone(example);
 if(id==="different-model")item.request.model="model-b";
 else if(id==="revoked")item.asset.status="revoked";
 else if(id==="markup")item.request.requiresSsml=true;
 else if(id!=="qualified")throw new RangeError("Unknown asset case");
 return {...planBrandVoice(item),evidence:"Synthetic metadata, not actual rights or platform access"};},
 budget(values){const r=voiceContinuityBudget({...defaults,...values});
 return {...r,total:r.native.firstPeriod,displayScope:"Main total is first-period native profile; cascade and recurring profiles are shown separately"};}
};`,
    modules: ["../enterprise-voice-workflows/brand.mjs", "voice-continuity.mjs"],
    cost: pair("All rates are assumptions. Main total is native first-period budget; detailed results preserve cascade, recurring cost and QA denominators.", "单价全为假设；主总额是原生首期，明细保留级联、后续费用与QA分母。"),
    nodes: [
      ["Brand / talent governance", "Rights and eligible use", "No voice samples here"],
      ["API Management + app", "Current asset/model gate", "Content release separate"],
      ["Azure Speech option", "Qualified voice endpoint", "Actual markup support"],
      ["Cosmos DB: voice registry", "Model / locale / channel", "Cache and rights versions"],
      ["Retirement workflow", "Stop new use and replay", "Provider receipts separate"],
      ["Application Insights", "Release and playback", "No similarity score here"],
    ],
    zhNodes: [["品牌与配音治理","权利与允许用途","本例没有声音样本"],["API Management + 应用","当前资产/模型门","内容发布独立"],["Azure Speech参考选项","已验收音色端点","实际markup能力"],["Cosmos DB：音色目录","模型、语言与渠道","缓存及权利版本"],["停用工作流","停止新用和旧范围播放","厂商收据独立"],["Application Insights","发布与播放结果","本例无相似度评分"]],
    icons: [null, "api", "speech", "cosmos", null, "insights"],
  },
  "release-radar": {
    slug: "enterprise-voice-new-year-capability-radar",
    title: pair("New voice capability: budget adoption evidence", "语音新能力：预算采用证据"),
    short: pair("Capability adoption: source to customer evidence", "能力采用：来源到客户证据"),
    summary: pair("A local evaluation planner, not a model benchmark, release monitor or authorization to call APIs.", "本地评估规划器，不是模型benchmark、实时监视器或API调用授权。"),
    fields: report => [
      field("paths", report.input.paths, "Candidate paths", "候选路径数"),
      field("scenarios", report.input.scenarios, "Business scenarios", "业务场景数"),
      field("engineeringHours", report.input.engineeringHours, "Engineering and review hours", "工程与复核小时"),
    ],
    scenarios: () => [
      { id: "baseline", ...pair("Three paths / eight scenarios", "三路径/八场景") },
      { id: "coverage", ...pair("Sixteen scenarios", "十六类场景") },
      { id: "labor-omitted", ...pair("Counterexample: omitted engineering", "反例：遗漏工程投入") },
    ],
    setup: report => `const defaults=${JSON.stringify(report.input)};
return {
 runCase(id){const changed={baseline:{},coverage:{scenarios:16},"labor-omitted":{engineeringHours:0}}[id];
 if(!changed)throw new RangeError("Unknown evaluation plan");
 return {...upgradeEvaluationBudget({...defaults,...changed}),actualProviderCall:false};},
 budget(values){return upgradeEvaluationBudget({...defaults,...values});}
};`,
    modules: ["release-radar.mjs"],
    cost: pair("Planned minutes and engineering are assumed. No microphone, model requests or live source refresh occurs in this page.", "计划分钟与工程均为假设；本页不使用麦克风、不请求模型，也不刷新在线来源。"),
    nodes: [
      ["Official public sources", "Dates and stable / beta", "Not popularity evidence"],
      ["API Management + PoC", "Bounded test permissions", "No production mutation"],
      ["Azure OpenAI option", "Qualified candidate model", "Actual tenant access"],
      ["Cosmos DB: evidence", "Version and acceptance", "Source / outcome separate"],
      ["Approval / old path", "Human acceptance", "Explicit rollback owner"],
      ["Application Insights", "Actual test outcomes", "No benchmark here"],
    ],
    zhNodes: [["官方公开来源","日期与稳定/beta","不是热度证据"],["API Management + PoC","有界测试权限","不修改生产"],["Azure OpenAI参考选项","已核验候选模型","实际租户准入"],["Cosmos DB：证据目录","版本与验收","来源和效果分开"],["审批与旧路径","人工验收","明确回退owner"],["Application Insights","真实测试结果","本例不是benchmark"]],
    icons: [null, "api", "openai", "cosmos", null, "insights"],
  },
};

const icons = { api: "10042-icon-service-API-Management-Services.svg",
  openai: "03438-icon-service-Azure-OpenAI.svg", speech: "00797-icon-service-Speech-Services.svg",
  cosmos: "10121-icon-service-Azure-Cosmos-DB.svg", insights: "00012-icon-service-Application-Insights.svg" };
const selected = process.argv.slice(2);
if (!selected.length || selected.some(id => !configs[id])) throw new Error("Provide known service-design topic IDs");
for (const id of selected) {
  const config = configs[id];
  const report = JSON.parse(await readFile(resolve(root, `${id}.report.json`), "utf8"));
  const sources = [];
  for (const module of config.modules) {
    let text = (await readFile(resolve(root, module), "utf8")).replaceAll("\r\n", "\n");
    if (module === "release-radar.mjs") text = text.slice(text.indexOf("export function upgradeEvaluationBudget"), text.indexOf("\nif (process.argv[1]"));
    text = text.replace(/^import .+;\n/gm, "").replace(/^export /gm, "");
    if (/^\s*(?:import|export)\s/m.test(text)) throw new Error(`Module cannot be inlined: ${module}`);
    sources.push(text);
  }
  await writeFile(resolve(root, `${id}-offline.mjs`), `const pageModel=(()=>{\n${sources.join("\n")}\n${config.setup(report)}\n})();\n`);
  const positions = [[40, 170], [535, 170], [1030, 170], [1030, 455], [535, 455], [40, 455]];
  const architecture = { title: config.short.en,
    description: "Azure reference option only. Official Microsoft icons identify actual services; application boxes represent logical responsibilities, not deployments.",
    subtitle: "Control-plane ownership and application data flow; synthetic design, not a deployed system",
    nodes: config.nodes.map((lines, index) => ({ x: positions[index][0], y: positions[index][1],
      width: 370, height: index < 3 ? 150 : 160, lines,
      ...(config.icons[index] ? { icon: icons[config.icons[index]] } : {}),
      ...(index === 1 || index === 3 || index === 4 ? { plane: "business" } : {}) })),
    edges: [
      { path: "M410 240 H530", x: 430, y: 220, label: "request" },
      { path: "M905 240 H1025", x: 922, y: 220, label: "qualified" },
      { path: "M1215 320 V450", x: 1234, y: 395, label: "evidence" },
      { path: "M1030 535 H910", x: 925, y: 514, label: "current" },
      { path: "M535 535 H415", x: 430, y: 514, label: "observe" },
    ],
    notes: ["Azure is one reference option, not a claim of parity with other vendors or an existing deployment.",
      "Identity, business authorization, budgets and release evidence remain application responsibilities.",
      "No model, phone, microphone, camera, voice sample or cloud resource is used by this local workbench."],
    zh: { title: config.short.zh, description: "仅Azure参考选项；官方图标标识真实服务，应用框表示逻辑责任，不代表部署。",
      subtitle: "控制平面责任与应用数据流；合成设计，不是已部署系统", nodeLines: config.zhNodes,
      edgeLabels: ["请求", "已验收", "证据", "当前", "观测"],
      notes: ["Azure只是参考选项，不代表与其他厂商功能对等，也不代表已有部署。",
        "身份、业务授权、预算与发布证据仍由应用负责。",
        "本地工作台不使用模型、电话、麦克风、相机、真人音频或云资源。"] },
  };
  await writeFile(resolve(root, `${id}-architecture.json`), JSON.stringify(architecture, null, 2) + "\n");
  const page = { title: config.title, summary: config.summary, date: report.verified_on,
    diagram: `${id}-architecture.svg`, diagramAlt: config.short.en,
    model: `${id}-offline.mjs`, controller: "workbench-controller.mjs",
    docZh: `https://github.com/turbo998/voice-agent-lab/blob/main/docs/${config.slug}-selection-faq.md`,
    docEn: `https://github.com/turbo998/voice-agent-lab/blob/main/docs/${config.slug}-selection-faq.en.md`,
    parentWorkbenchUrl: "index.zh-CN.html", scenarios: config.scenarios(report), inputs: config.fields(report),
    limitations: pair("Fixed scenarios use sealed synthetic inputs; results are plans, not actual operations or model accuracy.", "固定情形使用封存合成输入；结果是计划，不是实际操作或模型准确率。"),
    costNote: config.cost,
    headers: [pair("Layer", "层次"), pair("What is known", "已知证据"), pair("What remains unknown", "仍未知")],
    rows: [
      [pair("Documentation", "文档"), pair("Sources and exact scope in the FAQ", "FAQ中的来源与精确范围"), pair("Actual tenant eligibility and contract", "实际租户资格与合同")],
      [pair("Local model", "本地模型"), pair("Deterministic arithmetic and cases", "确定性算术与情形"), pair("Real speech and business outcomes", "真实语音与业务效果")],
      [pair("Production", "生产"), pair("No production operations here", "此处无生产操作"), pair("Latency, quality, concurrency and failure behavior", "时延、质量、并发与失败行为")],
    ],
    notes: [
      pair("All editable monetary inputs are assumptions, not current vendor quotes.", "所有可修改金额均为假设，不是当前厂商报价。"),
      pair("Scenario selection and editable budgets are separate controls.", "固定情形与可编辑预算是分离的控制。"),
      pair("Official icon source and rights: assets/vendor/azure-v25/NOTICE.txt in the domain repository.", "官方图标来源与权利见领域仓库assets/vendor/azure-v25/NOTICE.txt。"),
    ],
  };
  await writeFile(resolve(root, `${id}-page.json`), JSON.stringify(page, null, 2) + "\n");
  for (const locale of ["en", "zh-CN"]) {
    execFileSync(process.execPath, [resolve("experiments", "enterprise-voice-workflows", "render-architecture.mjs"),
      resolve(root, `${id}-architecture.json`), resolve("site", "service-design", `${id}-architecture${locale === "en" ? "" : ".zh-CN"}.svg`), locale],
    { stdio: "inherit" });
  }
  execFileSync(process.execPath, [resolve("experiments", "enterprise-voice-workflows", "render-page.mjs"),
    resolve(root, `${id}-page.json`), resolve("site", "service-design", `${id}-workbench.html`)], { stdio: "inherit" });
}
