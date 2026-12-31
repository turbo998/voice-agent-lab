import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import * as model from "./model.mjs";
import { sources, topics } from "./topics.mjs";
import { theme } from "./theme.mjs";

const [slug, refinementPath] = process.argv.slice(2);
const t = topics.find(x => x.slug === slug);
if (!t) throw new Error("Provide an exact current-shift topic slug");
const root = resolve("experiments", "voice-outcomes"), site = resolve("site", "outcomes");
await mkdir(resolve(root, "evidence"), { recursive: true });
await mkdir(site, { recursive: true });
const judge = model[t.judge], fixtureRows = t.cases.map(([id, patch, expected]) => {
  const input = { ...t.initial, ...patch }, actual = judge(input);
  assert.equal(actual, expected, id);
  return { id, input, expected, actual, provenance: "synthetic_offline_rule" };
});
const costInput = { minutes: 10000, uniqueCases: 2000, resolvedCandidates: 1500, reopenedCases: 300,
  variablePerMinute: 0.06, fixed: 400, recontactMinutes: 1200, handoffMinutes: 1000,
  backend: null, humanPerMinute: null, renderer: null, observationComplete: true };
const thresholdInput = { selfFixed: 3000, managedFixed: 500, selfVariable: 0.03, managedVariable: 0.08 };
const sensitivity = [0, 150, 300, 600].map(reopenedCases => ({
  reopenedCases, input: { ...costInput, reopenedCases }, result: model.economics({ ...costInput, reopenedCases }),
}));
const sourceIds = new Set([...t.sources, "A1", "A4", "A5", "L3", "D1", "E1", "REL1", "REL2", "REL3"]);
const refinement = refinementPath ? JSON.parse(await readFile(refinementPath, "utf8")) : null;
if (refinement) assert.equal(refinement.topic, slug);
const r = { schema: "voice-outcome-study/1", shift_date: "2026-12-31", topic: slug,
  generatedAt: new Date().toISOString(), provenance: "synthetic", independently_reproduced: false,
  provider_calls: 0, realFirstAudioMs: null, realP95Ms: null, realQuality: null, realTokens: null,
  fixtureCount: fixtureRows.length, fixtures: fixtureRows, costInput, cost: model.economics(costInput),
  thresholdInput, breakEven: model.breakEven(thresholdInput), sensitivity, refinement,
  sources: sources.filter(s => sourceIds.has(s.id)),
  environment: { runtime: process.version, os: process.platform, architecture: process.arch,
    execution: "offline arithmetic and business rules; no inference hardware" } };
const seal = createHash("sha256").update(JSON.stringify(r)).digest("hex");
await writeFile(resolve(root, "evidence", `${slug}.summary.json`), `${JSON.stringify(r, null, 2)}\n`);
const esc = v => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const text = (pair, zh) => pair[zh ? 0 : 1];
const table = (heads, rows) => `<table><thead><tr>${heads.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead><tbody>${rows
  .map(row => `<tr>${row.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const hashScripts = html => {
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1];
  assert.ok(script);
  return html.replace("script-src 'unsafe-inline'", `script-src 'sha256-${createHash("sha256").update(script).digest("base64")}'`);
};
const matrix = zh => [
  ["Azure OpenAI / GPT-Realtime", text(["原生对话；指定模型/音色/region核验", "Native speech; qualify model/voice/region"], zh),
    text(["业务许可与结果由应用层把关", "Application owns business rights/results"], zh), "unknown", "unknown", text(["实际usage+业务/媒体费用", "Actual usage + business/media costs"], zh)],
  ["Gemini Live / LiveKit", text(["自然语音/视觉候选；插件与Inference分开", "Speech/vision candidate; separate plugin/Inference"], zh),
    text(["语言、会话历史与工具行为逐路径验收 [L3]", "Qualify language/history/tools per path [L3]"], zh), "unknown", "unknown", text(["托管/自建与模型费用分账", "Separate hosting and model bills"], zh)],
  ["Speech + LLM + TTS", text(["可审核关键文本/品牌音色", "Review material text / brand voice"], zh),
    text(["逐组件选择；不保证整通对话合规", "Component selection; no full-call compliance guarantee"], zh), "unknown", "unknown", text(["STT时长+LLM token+TTS字符", "STT duration + LLM tokens + TTS chars"], zh)],
  ["Hybrid", text(["自然澄清与受控结果分路", "Separate natural clarification and controlled outcomes"], zh),
    text(["统一case/request与播放版本", "One case/request and playback revision"], zh), "unknown", "unknown", text(["分段计量，避免双路重复计费", "Meter segments; avoid duplicate path fees"], zh)],
];
function architecture(zh) {
  const controls = zh ? t.controls : t.controlsEn;
  const spec = {
    title: text(["语音体验与业务结果分层", "Separate voice experience and business outcome"], zh),
    description: text(t.finding, zh), subtitle: (zh ? t.controls : t.controlsEn).join(" / "),
    nodes: [
      { x: 40, y: 145, width: 370, height: 160, lines: [text(["用户与多渠道", "User / channels"], zh), text(["浏览器、移动端、电话", "Web / mobile / phone"], zh)] },
      { x: 500, y: 145, width: 430, height: 160, icon: "03438-icon-service-Azure-OpenAI.svg",
        lines: ["Azure OpenAI", text(["原生语音候选", "Native speech candidate"], zh), text(["其它云仅文字候选", "Other clouds: text candidates"], zh)] },
      { x: 40, y: 430, width: 370, height: 170, icon: "10042-icon-service-API-Management-Services.svg",
        lines: ["Azure API Management", text(["应用侧权限与请求", "App rights / requests"], zh), text(["对象级业务校验", "Object-level business checks"], zh)] },
      { x: 500, y: 430, width: 430, height: 170, icon: "00797-icon-service-Speech-Services.svg",
        lines: ["Azure Speech", text(["受控文本 / 转写 / TTS", "Reviewed text / ASR / TTS"], zh), text(["只用适格的具体功能", "Qualify exact feature"], zh)] },
      { x: 1010, y: 145, width: 390, height: 160, icon: "10121-icon-service-Azure-Cosmos-DB.svg", plane: "business",
        lines: ["Azure Cosmos DB", text(["业务版本与回执账本", "Versions / receipt ledger"], zh)] },
      { x: 1010, y: 430, width: 390, height: 170, icon: "10836-icon-service-Azure-Service-Bus.svg", plane: "business",
        lines: ["Azure Service Bus", text(["异步核对与人工流程", "Async review / human flow"], zh), text(["不是媒体流路径", "Not the media stream"], zh)] },
    ],
    edges: [
      { path: "M410 225 H500", x: 423, y: 205, label: "media" },
      { path: "M715 305 V360 H225 V430", x: 485, y: 348, label: "propose" },
      { path: "M410 510 H450 V330 H1205 V305", x: 800, y: 325, label: "authorized request" },
      { path: "M1205 305 V430", x: 1217, y: 380, label: "workflow" },
      { path: "M1010 510 H930", x: 943, y: 490, label: "result" },
      { path: "M500 540 H470 V650 H225 V600", x: 270, y: 641, label: "reviewed output" },
    ],
    notes: [text(["应用控制平面：身份、对象权限、版本、人工接受和终态费用。", "Application control plane: identity, object rights, versions, human receipt and final costs."], zh),
      text(["数据平面：媒体、转写和播放；逻辑图不代表任意客户端可直连所有云模型。", "Data plane: media, transcripts and playback. Logical paths do not grant arbitrary client-direct access."], zh),
      text(["本专题核对：", "Topic gates: "], zh) + controls.join(" / ")],
  };
  if (zh) spec.zh = { title: spec.title, description: spec.description, subtitle: spec.subtitle, notes: spec.notes,
    nodeLines: spec.nodes.map(n => n.lines), edgeLabels: spec.edges.map(e => e.label) };
  return spec;
}
for (const zh of [true, false]) {
  const suffix = zh ? ".zh-CN" : "", locale = zh ? "zh-CN" : "en", name = `${slug}${suffix}`;
  const spec = resolve(root, "evidence", `${name}.architecture.json`), svgPath = resolve(site, `${name}.svg`);
  await writeFile(spec, JSON.stringify(architecture(zh), null, 2));
  execFileSync(process.execPath, [resolve("experiments", "enterprise-voice-workflows", "render-architecture.mjs"), spec, svgPath, locale], { stdio: "pipe" });
  const svg = await readFile(svgPath, "utf8"), rows = matrix(zh);
  const headings = zh ? ["📌 核心选型结论速览", "🎯 客户与架构师Q&A", "🧭 可视化图解",
    "📊 多方案横向选型决策矩阵", "🧪 并发、每万分钟TCO与证据边界", "🛠️ 售前与上线验收Checklist"] :
    ["📌 Executive findings", "🎯 Customer and architect Q&A", "🧭 Visual reference design",
      "📊 Cross-path decision matrix", "🧪 Concurrency, 10,000-minute TCO and evidence limits", "🛠️ Presales and launch checklist"];
  const heads = zh ? ["路线", "语音/音色", "业务/工具可控性", "首可听音频", "自然度", "成本/运维"] :
    ["PATH", "SPEECH / VOICE", "BUSINESS / TOOLS", "FIRST AUDIBLE", "NATURALNESS", "COST / OPS"];
  const q = t.qa.map((a, i) => `### Q${i + 1}: ${a[zh ? 0 : 1]}\n\n${a[zh ? 2 : 3]}`).join("\n\n");
  const sourceMd = r.sources.map(s => `- **[${s.id}] [${s.title}](${s.url})** — ${s.finding} Observed ${s.observed}; source date ${s.sourceDate ?? "not stated"} (${s.dateMeaning ?? "not a verified launch date"}).`).join("\n");
  const diagrams = `\`\`\`mermaid
flowchart TD
  A["${text(t.title, zh)}"] --> Q{"${text(["关键结果需要审核文本？", "Reviewed material outcome required?"], zh)}"}
  Q -->|Yes| C["STT - approved text - TTS"]
  Q -->|No| N["Native speech candidate"]
  C --> G["Exact model / language / region / SLA"]
  N --> G
  G --> B["Authoritative version and receipt"]
\`\`\`

\`\`\`mermaid
flowchart LR
  U["Web / mobile / phone"] --> O["Conversation orchestration"]
  O --> N["Native speech"]
  O --> C["Cascaded STT / LLM / TTS"]
  N --> P["Application permissions"]
  C --> P
  P --> B["Business records / revision ledger"]
  B --> H["Human / reviewed outcome"]
  H --> O
\`\`\`

\`\`\`mermaid
sequenceDiagram
  participant U as User
  participant V as Voice layer
  participant B as Business authority
  participant H as Human reviewer
  U->>V: Request or corrected source
  V-->>U: Acknowledgment, not completion
  V->>B: Scoped request with current revision
  B-->>V: Confirmed / unknown / stale result
  alt evidence incomplete
    V->>H: Exact uncertainty and source receipts
    H-->>V: Reviewed outcome or pending
  end
  V-->>U: Current approved result
\`\`\``;
  const costProse = zh ?
    "合成客服参考工作负载：1万初次客户分钟、1200再联系分钟、2000唯一case、1500候选解决、其中300同case复开，完整观察窗下候选持续解决1200。基础语音/媒体/平台合计每分钟0.06美元和固定400美元都是假设，不含另列后台、人工、渲染，不是供应商报价；已知小计1072美元。后三项为null，因此完整费用和每持续解决成本仍unknown。其它专题的该计算器仅为共享客服经济性例子，不冒充会议/数字人自己的计量规则。" :
    "Synthetic support example: 10,000 first-contact minutes, 1,200 recontact minutes, 2,000 unique cases, 1,500 candidate resolutions with 300 same-case reopenings; 1,200 durable candidates after a complete window. Base speech/media/platform $0.06/minute and fixed $400 are assumptions, excluding separately listed backend/human/rendering, not vendor quotes; known subtotal $1,072. Those three remain null, so complete cost and cost/durable resolution are unknown. For other topics this is a shared support-economics example, not their meeting/avatar billing model.";
  const checks = (zh ? t.controls : t.controlsEn).map(s => `- [ ] ${s}: ${zh ? "有明确责任人、范围与回执" : "named owner, scope and receipt"}`).join("\n");
  const md = `# ${text(t.title, zh)}

${zh ? "**中文**" : `[中文](${slug}-selection-faq.md)`} | ${zh ? `[English](${slug}-selection-faq.en.md)` : "**English**"} | [H5](../site/outcomes/${name}.html) | [7-Card design guide](../site/outcomes/${name}.cards.html)

> SYNTHETIC ARCHITECTURE STUDY · provider_calls=0 · independently_reproduced=false. ${zh ? "卡片为架构学习摘要，不是模型benchmark。真实首音频/P95/质量/token均为unknown/null。" : "Cards are design-learning summaries, not model benchmarks. Real first audio/P95/quality/tokens are unknown/null."}

## ${headings[0]}

**${text(t.finding, zh)}**

${text(t.pain, zh)}

${zh ? "先定义客户业务成功、身份与人工职责，再比较模型体验。原生路线不是天然无限制，级联也不等于金融/医疗整通话100%可控；用真实端点、语种、音色和合同边界验收。" :
    "Define business success, identity and human responsibility before model experience. Native is not unlimited; a cascade does not make an entire regulated call deterministic. Qualify actual endpoint/language/voice/contracts."}

## ${headings[1]}

${q}

## ${headings[2]}

${diagrams}

![${text(t.finding, zh)}](../site/outcomes/${name}.svg)

${zh ? "图为逻辑职责，不是已部署资源。模型只提议，业务服务做对象级权限检查；APIM不替代业务授权。官方Azure图标仅标Azure候选；其他云用文字。应用数据区域、推理区域、媒体接入和录音导出范围分别验收。" :
    "Logical responsibilities, not deployed resources. Models propose; business services check object-level rights. APIM does not replace business authorization. Official Azure icons identify Azure candidates only. Qualify application storage, inference, media ingress and recording exports separately."}

## ${headings[3]}

| ${heads.join(" | ")} |
| --- | --- | --- | --- | --- | --- |
${rows.map(row => `| ${row.join(" | ")} |`).join("\n")}

${zh ? "**夜内1.9.8更新门禁**：03:42:52 BJT发布、05:10独立核验的LiveKit说明，hosted OpenAI TTS默认Realtime且可能改写文本，句级时间戳行为也变更；Azure/custom端点保留HTTP默认。关键金额/告知不能只因“用了TTS”就视为逐字受控，必须固定实际adapter/model/voice并回听输出。默认模型/音色变化和Nova Sonic 1移除分别纳入升级验收，不将release说明当实测SLA。[REL3]" :
    "**Overnight 1.9.8 gate:** Published 03:42:52 BJT and independently checked 05:10, LiveKit documents hosted OpenAI TTS defaulting to Realtime with possible rephrasing and changed sentence timestamps; Azure/custom endpoints retain HTTP defaults. TTS alone does not establish exact wording for material amounts/notices: pin the adapter/model/voice and listen to actual output. Requalify changed model/voice defaults and removed Nova Sonic 1 support; release notes are not measured SLA. [REL3]"}

${zh ? "LiveKit/Pipecat适合需要代码与业务边界自主权的团队；托管Vapi/Retell可减少媒体与运营工程，但不能转移企业订单事实、身份与人工责任。ACS先查退役服务资格，不能作为新客户默认购买前提。[A5] 自托管STT/TTS另含峰值GPU、warm pool、升级与权重/声音许可成本，不把开源当免费平台。" :
    "LiveKit/Pipecat suit teams owning code/business boundaries; Vapi/Retell reduce media/operations engineering, not enterprise facts, identity or human responsibility. Check ACS retiring-service eligibility before new-customer selection [A5]. Self-hosted speech adds peak GPUs, warm pools, upgrades and weight/voice rights; open source is not free operations."}

## ${headings[4]}

${costProse}

${zh ? "公式：已知成本=(初次+再联系分钟)×基础语音/媒体/平台价+固定运维+已知后台/人工/渲染。持续解决分母仅在完整观察窗、唯一case与复开子集核对后计算；任一完整费用未知不输出单位成功成本。若实际套餐已含后台或渲染，只在合同确认后将对应增量填0；未知不能归零，不能给已捆绑TTS再加一份。" :
    "Known cost=(first+recontact minutes)×base speech/media/platform rate + fixed ops + known backend/human/rendering. Durable denominators require a complete window, unique cases and verified reopen subsets. Missing complete cost means unknown cost/success. Zero an incremental bundled component only when its contract includes it; unknown is not zero, and bundled TTS is not charged twice."}

${zh ? "回本例子：自建固定3000、托管固定500、自建0.03/托管0.08美元每分钟，假设质量与覆盖同等时阈值为50000分钟。此为合成成本阈值，非质量等价证明；若变动差≤0则不存在随量回本点。实际合同、迁移、人工与失败成本未知时不排名。" :
    "Break-even example: self-built fixed $3,000, managed $500, self-built $0.03/managed $0.08 per minute gives 50,000 minutes, assuming matched quality/coverage. This is a synthetic cost threshold, not quality-equivalence evidence. No volume-driven threshold when variable savings are nonpositive. Unknown contracts/migration/human/failure costs prevent ranking."}

${zh ? "时延验收分别记录客户端首可听音频、首次有用业务答复、工具完成与人工接管；安抚不算解决，组件P95不可相加。用到达率×平均服务时长估算平均占用，再单独测峰值/长尾；模型、业务API、媒体和人工四层各有限额。当前没有真机、云模型或并发实测，不画时延柱。" :
    "Track client first-audible audio, first useful business answer, tool completion and human takeover separately. Filler is not resolution; component P95s do not add. Arrival rate×mean duration estimates mean occupancy, not burst/tail capacity; bound model/business API/media/humans independently. No device/cloud/concurrency measurement here, so no latency bars."}

| FIXTURE | EXPECTED | OFFLINE ACTUAL |
| --- | --- | --- |
${fixtureRows.map(f => `| ${f.id} | ${f.expected} | ${f.actual} |`).join("\n")}

[Sealed summary](../experiments/voice-outcomes/evidence/${slug}.summary.json) · SHA256 \`${seal}\`. ${zh ? "重复布尔扰动不增加真实客户或模型样本数。" : "Boolean perturbations do not add real customer/model samples."}

## ${headings[5]}

${checks}
- [ ] ${zh ? "真实客户端验证首可听、有用答复、打断/修订与业务结果；失败和unknown留分母" : "Validate real audible/useful response, interruption/revision and outcome; retain failures/unknowns"}
- [ ] ${zh ? "核验模型/API/SDK/语种/region/合同SLA，不沿用别的型号通过记录" : "Qualify model/API/SDK/language/region/contract SLA; no inherited qualification from another model"}
- [ ] ${zh ? "录音/图片用途、留存、数据区域和声音权利独立审批；本实验无真人数据" : "Review audio/image purpose, retention, region and voice rights separately; no real-person data here"}

### ${zh ? "当日能力线索与可信来源" : "Current capability signals and sources"}

${sourceMd}

${zh ? "当日能力线索有两类：12月30日Voice Live转写-only文档把字幕/记录与对话Agent解耦；本夜03:42:52 BJT发布的LiveKit1.9.8改变TTS默认/文本保真与迁移边界，05:10已独立核验。23:07开场1.9.7只保留作基线，不再当收官最新。Deepgram现价刷新429，故不引用未核验现价。Azure事实可信度中等：官方文档支持，但真实部署/合同未验收；采购前复核官方报价与地区资格。" :
    "Two capability signals matter: December 30 Voice Live transcription-only documentation separates captions/records from conversation agents; LiveKit 1.9.8, released at 03:42:52 BJT and independently checked at 05:10, changes TTS defaults/text fidelity and migration boundaries. The opening 1.9.7 observation is baseline, not nightly latest. Deepgram refresh returned 429, so no current-price claim. Azure factual confidence is medium: official docs, not deployment/contracts; recheck quotes/eligibility."}

AI-assisted design research; enterprise architecture/procurement review required.
`;
  await writeFile(resolve("docs", `${slug}-selection-faq${zh ? "" : ".en"}.md`), md);
  const controls = Object.entries(t.initial).map(([key, value]) => typeof value === "boolean" ?
    `<label for="scenario-${key}">${esc(key)}<select id="scenario-${key}" data-scenario="${key}" data-kind="boolean">${["true", "false", "unknown"].map(v =>
      `<option value="${v}" ${String(value) === v ? "selected" : ""}>${v}</option>`).join("")}</select></label>` :
    `<label for="scenario-${key}">${esc(key)}<input id="scenario-${key}" data-scenario="${key}" data-kind="string" value="${esc(value)}"></label>`).join("");
  const costLabels = {
    minutes: ["初次客户分钟", "First-contact minutes"], recontactMinutes: ["再联系分钟", "Recontact minutes"],
    uniqueCases: ["唯一case数", "Unique cases"], resolvedCandidates: ["候选解决数", "Candidate resolutions"], reopenedCases: ["同case复开数", "Same-case reopenings"],
    variablePerMinute: ["假设语音/媒体/平台美元/分钟", "Assumed speech/media/platform USD/min"], fixed: ["固定运维美元", "Fixed operations USD"],
    handoffMinutes: ["人工分钟", "Human minutes"], backend: ["后台美元（空=未知）", "Backend USD (blank=unknown)"],
    humanPerMinute: ["人工美元/分钟（空=未知）", "Human USD/min (blank=unknown)"], renderer: ["渲染美元（空=未知）", "Rendering USD (blank=unknown)"],
  };
  const costFields = Object.entries(costInput).filter(([k]) => k !== "observationComplete").map(([key, value]) =>
    `<label for="cost-${key}">${esc(text(costLabels[key], zh))}<input id="cost-${key}" data-cost="${key}" type="number" step="any" min="0" value="${value ?? ""}"></label>`).join("");
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">
<title>${esc(text(t.title, zh))}</title><style>${theme}</style></head><body><main>
<nav><a href="index${suffix}.html">${zh ? "专题目录" : "Topic index"}</a> · <a href="${slug}${zh ? "" : ".zh-CN"}.html">${zh ? "English" : "中文"}</a> · <a href="${name}.cards.html">7-Card design guide</a></nav>
<h1>${esc(text(t.title, zh))}</h1><p class="notice"><strong>${esc(text(t.finding, zh))}</strong><br>SYNTHETIC ARCHITECTURE STUDY · provider_calls=0 · real latency / quality / tokens: unknown</p>
<section><h2>${headings[1]}</h2><p>${esc(text(t.pain, zh))}</p>${t.qa.map(a =>
    `<h3>${esc(a[zh ? 0 : 1])}</h3><p>${esc(a[zh ? 2 : 3])}</p>`).join("")}</section>
<section><h2>${headings[2]}</h2>${svg}<p>${zh ? "逻辑图不代表任意客户端直连；应用层做对象权限，Service Bus不是媒体流。此处未部署资源。" : "Logical paths do not imply arbitrary client-direct access. Business services own object permissions; Service Bus is not media. No resources deployed."}</p></section>
<section><h2>${zh ? "离线业务证据工作台" : "Offline business-evidence workbench"}</h2><p>${zh ? "只修改合成变量，不拨号/下单/删数据/调用模型。" : "Synthetic variables only; no calls, orders, deletion or inference."}</p><div class="grid">${controls}</div>
<p id="scenario-error" class="error" role="alert"></p><output id="business-action" aria-live="polite"></output><div class="scroll">${table(["FIXTURE", "EXPECTED", "OFFLINE ACTUAL"],
    fixtureRows.map(f => [f.id, f.expected, f.actual]))}</div></section>
<section><h2>${headings[3]}</h2><div class="scroll">${table(heads, rows)}</div><p>${zh ?
    "夜内1.9.8发布更新：hosted OpenAI TTS默认Realtime且可能改写，Azure/custom保留HTTP默认；逐字金额/告知须固定实际路径并回听，不以TTS类名保证文本保真。[REL3]" :
    "Overnight 1.9.8: hosted OpenAI TTS defaults to Realtime and may rephrase; Azure/custom retain HTTP defaults. Pin/listen to the exact path for material wording; a TTS class name does not guarantee text fidelity. [REL3]"}</p></section>
<section><h2>${zh ? "客服经济性参考计算器" : "Support-economics reference calculator"}</h2><p>${esc(costProse)}</p><div class="grid">${costFields}
<label for="observationComplete">${zh ? "观察窗完整" : "Observation window complete"}<select id="observationComplete"><option value="true">true</option><option value="false">false / unknown</option></select></label></div>
<p id="cost-error" class="error" role="alert"></p><output id="cost-result" aria-live="polite"></output><p>${zh ? "基础单价不含另列的后台/人工/渲染；若实际套餐已含某组件，合同确认后只填增量。空费项/不完整观察窗不归零。" :
    "Base rate excludes separately listed backend/humans/rendering. Add only incremental charges for a contractually bundled component. Blank fees/incomplete observation are never zero."}</p></section>
<section><h2>${headings[5]}</h2><ul>${(zh ? t.controls : t.controlsEn).map(x => `<li>${esc(x)}: ${zh ? "责任、范围与回执" : "owner, scope and receipt"}</li>`).join("")}</ul>
<pre>Evidence SHA256: ${seal}</pre><p>${zh ? "卡片是架构学习摘要，不是模型性能测试。" : "Cards summarize architecture learning, not model performance."}</p></section>
<section><h2>${zh ? "可核验来源" : "Verifiable sources"}</h2><ul>${r.sources.map(s => `<li><a href="${esc(s.url)}">${s.id} · ${esc(s.title)}</a><br><small>${esc(s.finding)} · observed ${s.observed}; ${esc(s.sourceDate ?? "release date unknown")}</small></li>`).join("")}</ul></section>
<footer>AI-assisted design · no real customer data · official icons: vendor-icons.NOTICE.txt</footer></main><script>
(()=>{const p=new URLSearchParams(location.search).get("scoutTheme");document.documentElement.dataset.theme=p||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")})();
${model.number.toString()}
${judge.toString()}
${model.economics.toString()}
const scenario=${JSON.stringify(t.initial)},cost=${JSON.stringify(costInput)};
function renderScenario(){const e=document.getElementById("scenario-error"),o=document.getElementById("business-action");e.textContent="";o.textContent="";try{const i={...scenario};for(const el of document.querySelectorAll("[data-scenario]"))i[el.dataset.scenario]=el.dataset.kind==="boolean"?(el.value==="unknown"?null:el.value==="true"):el.value;o.textContent=${judge.name}(i)}catch(x){e.textContent=x.message}}
function renderCost(){const e=document.getElementById("cost-error"),o=document.getElementById("cost-result");e.textContent="";o.textContent="";try{const i={...cost};for(const el of document.querySelectorAll("[data-cost]")){const k=el.dataset.cost;if(el.value.trim()===""){if(cost[k]!==null)throw new Error(k+" missing");i[k]=null}else i[k]=Number(el.value)}i.observationComplete=document.getElementById("observationComplete").value==="true";const r=economics(i);o.textContent="Known subtotal: $"+r.knownSubtotal.toFixed(2)+"\\nComplete cost: "+(r.total===null?"unknown":"$"+r.total.toFixed(2))+"\\nDurable candidates: "+(r.durableResolved===null?"unknown":r.durableResolved)+"\\nCost/durable: "+(r.costPerDurableResolution===null?"unknown":"$"+r.costPerDurableResolution.toFixed(3))+"\\nMissing: "+r.missing.join(", ")}catch(x){e.textContent=x.message}}
for(const el of document.querySelectorAll("[data-scenario]"))el.addEventListener("input",renderScenario);
for(const el of document.querySelectorAll("[data-cost],#observationComplete"))el.addEventListener("input",renderCost);
renderScenario();renderCost();</script></body></html>`;
  await writeFile(resolve(site, `${name}.html`), hashScripts(html));
  const notes = [zh ? "SYNTHETIC ARCHITECTURE STUDY；不是模型benchmark，真实语音时延和质量未测。" :
    "SYNTHETIC ARCHITECTURE STUDY; not a model benchmark. Real speech latency/quality unmeasured."];
  const deck = { topic: slug, title: text(t.title, zh), locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, summary_sha256: seal, cards: [
      { eyebrow: "HANDS-ON · ARCHITECTURE", headline: text(t.finding, zh), subtitle: text(t.pain, zh),
        columns: [{ title: "SCENARIO / GATES", lines: zh ? t.controls : t.controlsEn },
          { title: "SYNTHETIC INPUT", code: JSON.stringify(Object.fromEntries(Object.entries(t.initial).slice(0, 3)), null, 2) },
          { title: "KNOWN / UNKNOWN", lines: [`Offline fixtures: ${fixtureRows.length}`, "Real latency: unknown", "Real quality: unknown", "Provider calls: 0"] }],
        notes: [...notes, `Runtime ${process.version} / ${process.platform} / ${process.arch}; no inference hardware.`] },
      { eyebrow: "SCENARIO: BUSINESS EVIDENCE", headline: zh ? "先核对权威证据，再播报当前结果" : "Verify authoritative evidence before announcing the current outcome",
        subtitle: text(t.pain, zh), quote: text(t.title, zh),
        decisions: fixtureRows.slice(0, 2).map(f => ({ field: f.id, answer: f.actual, evidence: "deterministic synthetic rule", action: "Confirm" })), notes },
      { eyebrow: "WHAT I CHECKED", headline: zh ? `${fixtureRows.length}个离线业务样例，0次模型调用` : `${fixtureRows.length} offline business cases, zero model calls`,
        subtitle: "Expected vs deterministic action; not model answer/score.",
        headers: ["CASE", "EXPECTED", "OFFLINE ACTION", "STATUS"], rows: fixtureRows.map(f => [f.id, f.expected, f.actual, "fixture passed"]), notes },
      { eyebrow: "UNDER THE HOOD", headline: zh ? "业务版本和回执是批准依据，不是语音流状态" : "Business revisions and receipts, not media state, support approval",
        subtitle: "Sealed contract → offline rule", input: JSON.stringify(t.initial, null, 2),
        transition: "offline deterministic verifier; no provider", verifier: "assert(provider_calls === 0)\nassert(realP95Ms === null)\nassert(actual === expected)\n<answer>", notes },
      { eyebrow: "SENSITIVITY CHECK", headline: zh ? "同一候选解决数，复开越多分母越小" : "More reopenings reduce the durable denominator",
        subtitle: "Synthetic support cohort; not model robustness.",
        headers: ["REOPENED", "CANDIDATES", "DURABLE", "FULL COST"],
        rows: sensitivity.map(x => [x.reopenedCases, costInput.resolvedCandidates, x.result.durableResolved, "unknown"]), notes },
      { eyebrow: "LATENCY · UNMEASURED", headline: zh ? "首可听、有用答复和业务完成分别计时" : "Clock audibility, useful answers and completion separately",
        subtitle: "No latency bars: no live measurements.", unmeasured: true,
        headers: ["CLOCK", "STATUS"], rows: [["client first audible", "unknown"], ["first useful answer", "unknown"], ["business / human receipt", "not measured"]],
        notes: [...notes, "Component P95 values must not be added; filler is not business completion."] },
      { eyebrow: "MY TAKE", headline: zh ? "架构可复核；采购资格和真实语音仍待PoC" : "Reviewable architecture; procurement and real speech still require a PoC",
        subtitle: text(t.finding, zh), good: zh ? t.controls : t.controlsEn,
        bad: [zh ? "用合成成本宣布生产SLA" : "Claiming SLA from synthetic costs", zh ? "把框架文档当独立模型排名" : "Ranking models from framework docs"],
        readiness: `provider_calls=0\nReal speech / quality / tokens: null\nOvernight 1.9.8 release: REL3\nSummary SHA256: ${seal}`, notes },
    ] };
  const deckPath = resolve(root, "evidence", `${name}.report.json`);
  await writeFile(deckPath, `${JSON.stringify(deck, null, 2)}\n`);
  execFileSync(process.execPath, [resolve("experiments", "voice-application-selection", "render.mjs"), deckPath, resolve(site, `${name}.cards.html`)], { stdio: "pipe" });
}
await writeFile(resolve(site, "vendor-icons.NOTICE.txt"), await readFile(resolve("assets", "vendor", "azure-v25", "NOTICE.txt")));
const published = (await readdir(resolve(root, "evidence"))).filter(x => x.endsWith(".summary.json")).map(x => x.slice(0, -13));
for (const zh of [true, false]) {
  const suffix = zh ? ".zh-CN" : "";
  const html = `<!doctype html><html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<title>${zh ? "企业语音业务结果选型" : "Enterprise voice outcome selection"}</title><style>${theme}</style></head><body><main>
<a href="index${zh ? "" : ".zh-CN"}.html">${zh ? "English" : "中文"}</a><h1>${zh ? "企业语音：业务结果、数据治理与选型" : "Enterprise voice: outcomes, data governance and selection"}</h1>
<p class="notice">2026-12-31 shift · SYNTHETIC ARCHITECTURE STUDY · ${zh ? "真实模型时延/质量未测，未发布性能排名。" : "Real latency/quality unmeasured; no performance rankings."}</p>
${topics.filter(x => published.includes(x.slug)).map(x => `<section><h2><a href="${x.slug}${suffix}.html">${esc(text(x.title, zh))}</a></h2><p>${esc(text(x.finding, zh))}</p><a href="${x.slug}${suffix}.cards.html">7-Card design guide</a></section>`).join("")}
<footer>AI-assisted research · no real customer data</footer></main><script>(()=>{document.documentElement.dataset.theme=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})();</script></body></html>`;
  await writeFile(resolve(site, `index${suffix}.html`), hashScripts(html));
}
console.log(JSON.stringify({ topic: slug, summary_sha256: seal, fixtures: fixtureRows.length, bilingual: true, provider_calls: 0 }));
