import { writeFile } from "node:fs/promises";
import { contactBudget, staffForTarget } from "./capacity.mjs";

const budgetInput = { contacts: 2000, aiMinutesPerContact: 4, transferFraction: 0.2,
  humanMinutesPerTransfer: 5, overlapMinutesPerTransfer: 0.5, aiRate: 0.08,
  mediaRate: 0.01, humanRate: 0.5, fixedCost: 300, warmReserveCost: 120 };
const staffingInput = { arrivalsPerHour: 180, aiMinutes: 4, transferFraction: 0.2,
  handlingMinutes: 5, targetSeconds: 20, targetServiceLevel: 0.8, maxOccupancy: 0.85 };
const tiers = [1, 2, 3].map(multiplier => {
  const callsPerHour = staffingInput.arrivalsPerHour * multiplier;
  return { multiplier, callsPerHour, meanAiSessions: callsPerHour * staffingInput.aiMinutes / 60,
    human: staffForTarget({ ...staffingInput, arrivalsPerHour: callsPerHour * staffingInput.transferFraction }) };
});
const budget = contactBudget(budgetInput);
const sources = [
  { url: "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits",
    claim: "Voice Live connection rate is not a standalone concurrency cap; underlying model quotas still apply." },
  { url: "https://docs.livekit.io/deploy/admin/billing/",
    claim: "Agent, media, model, and observability metering are separate resources." },
  { url: "https://docs.livekit.io/deploy/admin/quotas-and-limits/",
    claim: "Session concurrency, per-model limits and cold starts require separate checks." },
  { url: "https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling",
    claim: "One active session per Cloud instance; pool cap and warm instances are explicit." },
];
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "contact-center-capacity-economics", title: t("Contact-center capacity and full-call economics", "联络中心容量与整通电话经济性"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-23", provider_calls: 0, first_audio_latency_ms: null,
    measured_queue_service_level: null, budgetInput, budget, staffingInput, tiers, sources,
    cards: [
      { eyebrow: "HANDS-ON · CONTACT CENTER", headline: t("10,000 caller minutes cost USD 2,176 in this scenario", "合成场景：每万客户分钟总成本USD 2,176"),
        subtitle: t("Queue sizing and complete costs, not a provider benchmark.", "队列容量与完整费用，不是供应商benchmark。"),
        columns: [{ title: t("Scenario", "场景"), lines: ["2,000 contacts", "20% human handoff", "80% answered in 20s target", "M/M/c, no abandonment"] },
          { title: t("Input", "输入"), code: JSON.stringify({ ai_min: 4, human_min: 5, overlap_min: 0.5, arrivals_h: 180 }, null, 2) },
          { title: t("Output", "结果"), lines: [`USD ${budget.total}`, `${tiers[0].human.agents} human agents`, "Audio latency: null", "API calls / tokens: 0 / 0"] }],
        notes: [t("SYNTHETIC DEMO · Local Node.js arithmetic. All rates and traffic are assumptions; no customer or cloud calls.", "SYNTHETIC DEMO · 本地Node.js算术；费率与流量均为假设，无客户数据与云调用。")] },
      { eyebrow: "SCENARIO: PEAK HOUR", headline: t("12 mean AI sessions do not replace six staffed human seats", "平均12个AI会话，仍需按假设配置6个人工席位"),
        subtitle: t("Six is an Erlang-C planning output, not a production guarantee.", "6来自Erlang-C规划，不是生产保证。"),
        quote: "180 calls/h; AI 4 min; 20% handoff; human 5 min; target 80% in 20s.",
        decisions: [{ field: "AI occupancy", answer: "180 × 4 / 60 = 12 mean sessions", evidence: "Little's law; stationary input", action: "Confirm" },
          { field: "Human pool", answer: `${tiers[0].human.agents} agents; ${(tiers[0].human.serviceLevel * 100).toFixed(2)}% modeled service level`,
            evidence: "M/M/c; homogeneous agents; no abandonment", action: "Confirm" },
          { field: "SLA approval", answer: t("Replay burst and language-specific traffic first", "先回放突发及分语种流量"), evidence: "production result not measured", action: "Send to a human" }],
        notes: [t("Confidence is not measured. Staffing excludes breaks/shrinkage and multi-skill fragmentation.", "未测confidence；席位未计休假、培训等shrinkage与多技能碎片。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Three load tiers expose separate AI and human budgets", "三档流量分别暴露AI与人工预算"),
        subtitle: t("Deterministic model outputs, no actual load generation.", "确定性模型结果，没有真实压测。"),
        headers: ["SCENARIO", "QUESTION / TASK", "MODEL OUTPUT", "ACTION"],
        rows: tiers.map(x => [`${x.multiplier}x`, `${x.callsPerHour} calls/h`, `${x.meanAiSessions} mean AI; ${x.human.agents} human`, "Plan + replay"]),
        notes: [t("✕ A forbidden inference is 'average concurrency guarantees P95 or queue SLA'. It was not an observed model error.", "✕禁止推论：平均并发可保证P95或队列SLA；这不是实测模型失误。"),
          t("The 80%/20s target is a scenario assumption, not a provider SLA.", "80%/20秒是场景假设，不是供应商SLA。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Overlap adds agent time, not another caller minute", "转接重叠增加Agent时间，不重复增加客户时长"),
        subtitle: t("Each meter keeps its own denominator.", "每项计费保留自己的分母。"),
        input: JSON.stringify(budgetInput, null, 2),
        transition: "deterministic capacity + budget verifier",
        verifier: "caller = initial_AI + human_interval\nAI_session = initial_AI + overlap\ncost = AI + media + human + fixed + warm\nErlang_C requires offered_load < agents\n<answer> null real audio latency; synthetic budget only",
        notes: [t("A caller waiting for a human may consume more media/AI time; that extra queue duration is excluded here and must be added from real data.", "真人排队可能继续消耗媒体/AI费用；本例未计额外排队时长，须用实际数据补入。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("A 3x arrival burst requires more than the baseline human pool", "3倍到达流量需要超出基线的人工池"),
        subtitle: t("Sensitivity of the declared queue assumptions, not model robustness.", "检验声明假设的敏感度，不是模型鲁棒性。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE"],
        rows: tiers.slice(1).map(x => [`${x.multiplier}x arrivals / human seats`, `${tiers[0].human.agents}`, `${x.human.agents}`, `+${x.human.agents - tiers[0].human.agents} seats`]),
        notes: [t("Revisit abandonment, skill groups, redials and correlated bursts before production.", "生产前补上放弃、技能组、重复来电及相关突发。")] },
      { eyebrow: "LATENCY", headline: t("No real speech latency is measured in this capacity study", "本容量研究未测真实语音时延"),
        subtitle: t("Do not turn predicted wait time into first-audio evidence.", "不能把预计排队时间当成首音证据。"),
        unmeasured: true, headers: ["PATH", "FIRST AUDIO", "P95", "STATUS"],
        rows: [["Native speech", "null", "null", "not_measured"], ["STT + LLM + TTS", "null", "null", "not_measured"], ["Managed agent", "null", "null", "not_measured"]],
        notes: [t("Load-test accepted/failed/abandoned calls and meaningful client playback with the same clock.", "用同一时钟压测接收/失败/放弃与有意义音频播放。")] },
      { eyebrow: "MY TAKE", headline: t("USD 640 of initial AI is only part of USD 2,176 total", "初始AI费用USD640只是总计USD2,176的一部分"),
        subtitle: t("Complete customer-minute economics change procurement decisions.", "完整客户分钟经济性会改变采购判断。"),
        good: [t("Bounded AI reception", "有边界的AI首线"), t("Human-ready overflow", "人工可接的溢出设计"), t("Explicit overlap meters", "明确重叠计费"), t("Scenario capacity review", "场景容量评审")],
        bad: [t("Average concurrency as SLA", "把平均并发当SLA"), t("Model price as whole-call cost", "模型价当整通成本"), t("Unlimited human fallback", "假设人工无限"), t("Synthetic results as provider rank", "合成结果排供应商名次")],
        readiness: "SYNTHETIC DEMO · provider_calls=0\nNo production SLA, pricing quote or staffing guarantee\nInput + output: experiments/voice-economics/capacity*.json\nCode: capacity.mjs; tests: capacity.test.mjs\nLicense: repository LICENSE",
        notes: [t("Official documentation supports meter/capacity definitions, not these assumed rates or measured outcomes.", "官方文档支撑计费/容量定义，不为假设费率或实测效果背书。")] },
    ],
  };
  await writeFile(new URL(`./capacity${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
