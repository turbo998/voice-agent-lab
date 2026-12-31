import { writeFile } from "node:fs/promises";
import { burstReserveBudget, replayPeak } from "./peak-burst.mjs";

const calls = [
  ...Array.from({ length: 10 }, (_, n) => ({ id: `base-${n}`, startSeconds: 0, durationSeconds: 120 })),
  ...Array.from({ length: 6 }, (_, n) => ({ id: `burst-${n}`, startSeconds: 60, durationSeconds: 600 })),
  ...Array.from({ length: 4 }, (_, n) => ({ id: `later-${n}`, startSeconds: 180, durationSeconds: 600 })),
];
const wave = replayPeak({ calls, standardSlots: 10, maximumSlots: 30 });
const reserveWave = replayPeak({ calls, standardSlots: 16, maximumSlots: 16 });
const baseOnlyWave = replayPeak({ calls, standardSlots: 10, maximumSlots: 10 });
const input = { wavesPerMonth: 10, monthlyMinutes: 10000, baseRate: 0.08,
  burstRate: 0.10, extraReservedSlots: 6, slotMonthlyPrice: 40, commonFixed: 300 };
const budget = burstReserveBudget({ ...input, wave });
const sensitivity = [10, 20, 40, 80].map(wavesPerMonth => ({
  wavesPerMonth, ...burstReserveBudget({ ...input, wavesPerMonth, wave }),
}));

for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const report = { topic: "voice-peak-burst-reserve-economics", locale,
    title: t("Peak voice service: buy capacity against full-call burst meters", "高峰语音服务：按整通burst计量采购容量"),
    provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-31", provider_calls: 0,
    measurements: { firstAudioP50Ms: null, firstAudioP95Ms: null, actualColdStartMs: null, realThroughput: null },
    calls, wave, reserveWave, baseOnlyWave, input, budget, sensitivity,
    sources: [
      "https://docs.retellai.com/deploy/concurrency",
      "https://docs.retellai.com/deploy/inbound-call.md",
      "https://docs.vapi.ai/calls/call-concurrency.md",
      "https://docs.vapi.ai/calls/call-queue-management.md",
      "https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling",
      "https://docs.livekit.io/deploy/agents/managing-deployments/",
      "https://docs.livekit.io/deploy/admin/quotas-and-limits.md",
      "https://learn.microsoft.com/en-us/azure/foundry/openai/quotas-limits",
    ],
    cards: [
      { eyebrow: "HANDS-ON · PEAK SERVICE CAPACITY",
        headline: t("Six excess slot-minutes can create sixty burst-billed minutes", "6个超额槽分钟，可能产生60个burst计费分钟"),
        subtitle: t("SYNTHETIC DEMO · Whole-call start tagging, not excess-occupancy billing.", "SYNTHETIC DEMO · 按开通时整通打标，不是超额占用计费。"),
        columns: [
          { title: t("Workload", "负载"), lines: ["10 calls at 0 s, 2 min", "6 calls at 60 s, 10 min", "4 calls at 180 s, 10 min"] },
          { title: t("Input", "输入"), code: JSON.stringify({ standard_slots: 10, maximum_slots: 30, calls: 20, admitted_min: 120 }, null, 2) },
          { title: t("Local replay", "本地回放"), lines: ["Peak: 16 sessions", "Burst-tagged: 60 min", "Above-base area: 6 min", "Audio latency: null"] },
        ],
        notes: [t("Local Node event replay; instantaneous admission is assumed. No provider, telephony, queue or cold-start measurements.", "本地Node事件回放；假定即时准入。无厂商、电话、队列或冷启动实测。")] },
      { eyebrow: "SCENARIO: RETAIL CAMPAIGN SURGE",
        headline: t("A tagged ten-minute call keeps its premium after the peak ends", "10分钟通话一旦打标，高峰结束也不抹去附加费"),
        subtitle: t("Retell's documented meter; actual workload here is synthetic.", "采用Retell文档计量规则；此处负载是合成的。"),
        quote: t("Six ten-minute calls arrive while ten short calls are active; the short calls end one minute later.", "10通短电话仍在进行时，6通各10分钟的新电话进入；短电话一分钟后结束。"),
        decisions: [
          { field: "meter", answer: "6 × 10 min = 60 burst minutes", evidence: t("Whole duration of calls started in burst mode", "burst模式开通的电话计完整时长"), action: "Confirm" },
          { field: "premium", answer: "USD 6.00 per wave", evidence: "60 min × published USD 0.10/min", action: "Confirm" },
          { field: "wrong-proxy", answer: "USD 0.60 is not the documented bill", evidence: t("Excess-occupancy area is only six slot-minutes", "超额面积只有6个槽分钟"), action: "Send to a human" },
        ],
        notes: [t("No learned confidence is available. The arithmetic does not verify tenant eligibility or actual call admission.", "无模型置信度；算术不验证租户资格或真实通话准入。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("A cheaper rejected-call path is not equal service", "拒接后更便宜，不是相同服务"),
        subtitle: t("All paths replay the same twenty offered calls.", "三条路径回放同一组20次来电。"),
        headers: ["SCENARIO", "ADMITTED", "REJECTED", "LOCAL OUTCOME"],
        rows: [["10 slots only", String(baseOnlyWave.admitted.length), String(baseOnlyWave.rejected.length), "✕ not equal service"],
          ["10 base / 30 burst cap", String(wave.admitted.length), String(wave.rejected.length), "60 tagged min"],
          ["16 reserved slots", String(reserveWave.admitted.length), String(reserveWave.rejected.length), "No burst tag"]],
        notes: [t("Actual inbound queues, fallback, CPS, model quota and warm workers are not simulated.", "未模拟真实来电队列、回退、CPS、模型额度与热worker。"),
          t("The budget refuses comparison if the input wave rejects calls or reserved slots cannot admit its peak.", "输入负载有拒接，或预留槽不足以接同一峰值时，预算拒绝比较。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Tag at start; charge duration; keep queue behavior out of the replay", "开通时打标、按全时长计费，不冒充队列仿真"),
        subtitle: t("Explicit synthetic event and accounting contract.", "明确的合成事件与记账合同。"),
        input: JSON.stringify({ order: "start time then call id", release: "end <= next start",
          burst_tag: "active count >= base at admission", instant_admission: true }, null, 2),
        transition: "local event replay -> tagged durations -> monthly budget",
        verifier: "burst premium = tagged full-call minutes × rate\nreserve fee = extra slots × assumed monthly slot price\ncommon base minutes counted once\nrejected work != equal-service cost comparison\n<answer> no queue SLA or supplier performance claim",
        notes: [t("Retell's rate is published; the base rate, reserve price and other monthly costs are assumptions.", "Retell附加费是公开单价；基础费、预留单价和其他月费均为假设。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("The assumed reserve crosses over at 2,400 tagged minutes", "假设的预留方案在2400个打标分钟处交叉"),
        subtitle: t("Monthly customer minutes stay at 10,000.", "客户月连接分钟固定为10,000。"),
        headers: ["WAVES / MONTH", "BURST MIN", "BURST USD", "RESERVE USD"],
        rows: sensitivity.map(row => [String(row.wavesPerMonth), String(row.burstMinutes),
          row.burstTotal.toFixed(2), row.reserveTotal.toFixed(2)]),
        notes: [t("Six extra slots at assumed USD40/slot/month cost USD240. This is not a supplier reserve quote.", "额外6槽按假设USD40/槽/月计USD240；不是供应商预留报价。")] },
      { eyebrow: "LATENCY",
        headline: t("More quota does not prove a faster answered call", "额度更多，不代表接听更快"),
        subtitle: t("Cold starts, queues and model response times remain unmeasured.", "冷启动、队列与模型答复均未测。"),
        unmeasured: true, headers: ["PATH", "FIRST AUDIO", "P95", "MISSING EVIDENCE"],
        rows: [["Managed burst", "null", "null", "real admission and tool load"],
          ["Reserved concurrency", "null", "null", "warm worker and model quota"],
          ["External queue / fallback", "null", "null", "waiting, abandonment, destination"]],
        notes: [t("Provider documentation describes different limit scopes and warm-pool behavior; none is an enterprise end-to-end SLA.", "各平台文档的额度范围与热池行为不同，不能当企业端到端SLA。")] },
      { eyebrow: "MY TAKE",
        headline: t("Buy the bottleneck, not a larger number on one dashboard", "采购真实瓶颈，不只买某个面板上的更大数字"),
        subtitle: t("Call quota, starts, workers, model, tools and humans are separate resources.", "通话、启动速率、worker、模型、工具和人工是不同资源。"),
        good: [t("Reserve inbound customer capacity", "保护入站客户容量"),
          t("Whole-call premium estimates", "按整通附加费测算"),
          t("Warm and drain tests", "热池与drain验收"),
          t("Complete fallback billing", "完整回退账单")],
        bad: [t("Minute volume as burst shape", "月分钟当突发形状"),
          t("Quota as ready compute", "额度当就绪算力"),
          t("Model limits ignored", "忽略模型限制"),
          t("Failed calls as cost savings", "拒接当成本节省")],
        readiness: "SYNTHETIC DEMO · independently_reproduced=false\nLocal replay only; provider calls: 0\nNo customer traffic, queue SLA or cloud load test\nCode: peak-burst.mjs / peak-burst.test.mjs\nSealed JSON: peak-burst.report.json; license: repository LICENSE",
        notes: [t("Review exact plan, workspace/subscription scope, eligibility and written pricing before purchase.", "采购前审查具体套餐、workspace/subscription范围、准入与书面报价。")] },
    ],
  };
  await writeFile(new URL(`peak-burst${zh ? "" : ".en"}.report.json`, import.meta.url),
    JSON.stringify(report, null, 2) + "\n");
}
