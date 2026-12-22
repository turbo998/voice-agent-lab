import { writeFile } from "node:fs/promises";
import { dataBoundaryBudget, dataBoundaryInput, processingFixtures, processingPolicy, qualifyProcessingFlow } from "./processing-scope.mjs";

const budget = dataBoundaryBudget(dataBoundaryInput);
const noRecording = dataBoundaryBudget({ ...dataBoundaryInput, retentionBillingMonths: 0 });
const decisions = processingFixtures.map(fixture => ({ id: fixture.id, ...qualifyProcessingFlow(processingPolicy, fixture.hops) }));
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-processing-scope", title: t("Resource region is not the complete voice data boundary", "资源区域不是完整语音数据边界"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, first_audio_latency_ms: null,
    policy: processingPolicy, fixtures: processingFixtures, decisions, budgetInput: dataBoundaryInput, budget, noRecording,
    source_verification_date: "2026-12-23",
    sources: ["https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions?tabs=voice-live",
      "https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/voice-live/data-privacy-security",
      "https://docs.cloud.google.com/gemini/platform/resources/data-residency",
      "https://docs.cloud.google.com/gemini/platform/resources/locations"],
    cards: [
      { eyebrow: "HANDS-ON · VOICE DATA BOUNDARIES", headline: t("One resource region does not define 7 processing hops", "一个资源区域，定义不了7个处理环节"),
        subtitle: t("Inspect media, models, tools, telemetry and storage separately.", "媒体、模型、工具、遥测与存储分别检查。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["Purpose + data classes", "Processing boundary", "Storage + retention", "Fallback + evidence"] },
          { title: t("Policy fixture", "政策样例"), code: '{\n  "candidate": "fixture-config-A",\n  "required_hops": 7,\n  "allowed_zone": "fixture-approved-zone"\n}' },
          { title: t("Evidence", "证据"), lines: ["5 local inventory fixtures", "Provider calls: 0", "Legal certification: false"] },
        ], notes: [t("SYNTHETIC DEMO · Fixture labels are not vendor attestations, jurisdictions or legal conclusions.",
          "SYNTHETIC DEMO · 样例标签不是供应商证明、实际司法辖区或法律结论。")] },
      { eyebrow: "SCENARIO: LOCAL STORAGE", headline: t("Local storage cannot qualify global inference", "本地存储不能替全球推理过关"),
        subtitle: t("Processing and persistence are independent questions.", "处理地点与持久化是两个问题。"),
        quote: t("Our recordings stay locally. Does that prove the live model stays locally too?", "录音留在本地，就证明实时模型也在本地处理吗？"),
        decisions: [
          { field: "Model", answer: t("Check its exact inference scope", "核对精确模型的推理范围"), evidence: "separate provider model table", action: "Confirm" },
          { field: "Voice features", answer: t("Check STT, HD voice and avatar independently", "STT、HD声音与Avatar分别核对"), evidence: "separate speech-feature scope", action: "Confirm" },
          { field: "Approval", answer: t("Keep the full flow in architecture/privacy review", "完整数据流仍需架构与隐私评审"), evidence: "local preflight is not a certificate", action: "Send to a human" },
        ], notes: [t("No model confidence. 'Not recorded' does not mean 'not processed'.", "没有模型置信度。不录音不等于不处理。")] },
      { eyebrow: "WHAT I TESTED", headline: t("4 of 5 inventory fixtures are blocked for review", "5个数据流样例有4个被拦待审"),
        subtitle: t("Deterministic policy matching, not compliance certification.", "确定性政策匹配，不是合规认证。"),
        headers: ["SCENARIO", "QUESTION / TASK", "PREFLIGHT RESULT", "ACTION"],
        rows: decisions.map(d => [d.id, "all declared hops", d.decision, d.blockers.join(", ") || "Human review"]),
        notes: [t("Every required hop must be present; extra fallback hops are checked too.", "每个必需环节都要在册；新增fallback也检查。"),
          t("✕ The negative fixtures are intentional architecture examples, not measured provider violations.",
          "✕ 反例是设计的架构样例，不是实测供应商违规。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("A fallback model is another reviewed processing hop", "备用模型也是一个待审核处理环节"),
        subtitle: t("Availability does not override the declared data policy.", "可用性不能覆盖声明的数据政策。"),
        input: JSON.stringify({ hop: "fallback-model", data: ["audio", "transcript"],
          processing: "global", required: "fixture-approved-zone" }, null, 2),
        transition: "deterministic inventory check",
        verifier: "require all mandatory hops\ncheck every primary and fallback processor\ncheck storage separately from processing\nbind review evidence to this candidate\nreject unknown scope or disallowed fields\n<answer> architecture review, not legal approval",
        notes: [t("Do not infer scope from a hostname, region string, encryption or store=false alone.",
          "不能只凭主机名、region字符串、加密或store=false推断边界。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("No recording reduces this budget by USD 2.40, not the inference scope", "本预算关录音减少USD 2.40，不改变推理边界"),
        subtitle: t("All workload, storage and dollar inputs are hypothetical.", "负载、存储和美元输入全部是假设。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Stored archive footprint", `${budget.steadyStoredGb} GB`, `${noRecording.steadyStoredGb} GB`, "-120 GB"],
          ["Storage allocation", `USD ${budget.storageCost.toFixed(2)}`, `USD ${noRecording.storageCost.toFixed(2)}`, "-USD 2.40"],
          ["Global model fixture", "blocked", "still blocked", "not a score"]],
        notes: [t("Zero storage here is an explicit scenario, not an unknown price filled with zero.",
          "这里的零存储是明确情景，不是把未知价格填零。")] },
      { eyebrow: "LATENCY", headline: t("Processing scope does not establish a latency ranking", "处理范围不能推导出延迟排名"),
        subtitle: t("No client playback or regional failover timing is measured.", "未测客户端播放或区域内切换时延。"),
        unmeasured: true, headers: ["LOAD", "APPROVED PATH", "APPROVED FALLBACK", "TIMING"],
        rows: [["1 session", "not measured", "not measured", "PoC"],
          ["10 sessions", "not measured", "not measured", "PoC"],
          ["40 sessions", "not measured", "not measured", "PoC"]],
        notes: [t("An unapproved global route is not a valid SLA fallback.", "未获准全球路径不是可承诺的SLA兜底。")] },
      { eyebrow: "MY TAKE", headline: t("The illustrative operating budget is USD 2,552.40", "本例运营预算USD 2,552.40"),
        subtitle: t("No customer quote or legal qualification follows from it.", "不由此得出客户报价或法律资格。"),
        good: [t("Complete processor inventory", "完整处理者清单"), t("Exact component scope evidence", "精确组件范围证据"),
          t("Minimized tool/log fields", "最少工具/日志字段"), t("Reviewed in-boundary alternatives", "已审查同边界替代方案")],
        bad: [t("Resource region as blanket guarantee", "资源区域当全链保证"), t("No recording as no processing", "不录音当不处理"),
          t("Redacted IDs assumed anonymous", "脱敏ID当完全匿名"), t("Cheaper global fallback without approval", "未审批切便宜全球兜底")],
        readiness: "SYNTHETIC DEMO · no live deployment checked\nActual contracts, legal approval, latency: pending\nSource: processing-scope.mjs + bilingual FAQ\nNo customer data is included\nLicense: repository LICENSE",
        notes: [t("Official scope sources checked 2026-12-23; privacy/legal review remains independent.",
          "2026-12-23核验官方范围；隐私与法律评审仍独立完成。")] },
    ],
  };
  await writeFile(new URL(`./processing-scope${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
