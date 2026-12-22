import { writeFile } from "node:fs/promises";
import { augmentationBudget, brownfieldInput } from "./brownfield.mjs";
import { erlangC, peakOverflow, peakOverflowInput } from "./peak-overflow.mjs";

const result = peakOverflow(peakOverflowInput);
const aiOnly = peakOverflow({ ...peakOverflowInput, aiSlots: 80 });
const paired = peakOverflow({ ...peakOverflowInput, aiSlots: 80, humanAgents: 60 });
const accountingInput = { ...brownfieldInput, humanMinutesPerHandoff: 8,
  arrivalsPerHour: peakOverflowInput.arrivalsPerHour, paths: [brownfieldInput.paths[0]] };
const accounting = augmentationBudget(accountingInput);
const baseTotal = accounting.paths[0].total;
const budgetAssumptions = { aiCapacityReservation: 300, humanCapacityReservation: 1200,
  callbackOperations: 350, offerMinutes: 0.5, ivrPerMinute: 0.03, phoneLegPerMinute: 0.015,
  attemptsPerCallback: 1.2, costPerAttempt: 0.04 };
const budgetCallbacks = accountingInput.cases * peakOverflowInput.handoffShare * peakOverflowInput.humanCallbackShare;
const offerCost = budgetCallbacks * budgetAssumptions.offerMinutes
  * (budgetAssumptions.ivrPerMinute + budgetAssumptions.phoneLegPerMinute);
const callbackAttempts = budgetCallbacks * budgetAssumptions.attemptsPerCallback;
const attemptCost = callbackAttempts * budgetAssumptions.costPerAttempt;
const budget = { baseTotal, budgetCallbacks, callbackAttempts, offerCost, attemptCost,
  callbackTotal: baseTotal + offerCost + attemptCost + budgetAssumptions.callbackOperations + budgetAssumptions.aiCapacityReservation,
  pairedCapacityTotal: baseTotal + budgetAssumptions.aiCapacityReservation + budgetAssumptions.humanCapacityReservation,
  actualContractTco: null };
const queueTiers = [600, 700, 780].map(arrivals => {
  const parameters = { arrivalsPerHour: arrivals * peakOverflowInput.handoffShare, serviceMinutes: 8.75, targetSeconds: 20 };
  return { arrivals, current: erlangC({ ...parameters, agents: 40 }), expanded: erlangC({ ...parameters, agents: 45 }) };
});
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "contact-center-peak-overflow", title: t("More AI does not remove a human queue bottleneck", "多开AI不消除人工队列瓶颈"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_calls_placed: 0, first_audio_latency_ms: null,
    input: peakOverflowInput, result, aiOnly, paired, accountingInput, accounting, budgetAssumptions, budget, queueTiers,
    sources_verified: "2026-12-23",
    sources: ["https://learn.microsoft.com/en-us/dynamics365/contact-center/administer/configure-customer-first-callback",
      "https://learn.microsoft.com/en-us/dynamics365/customer-service/administer/manage-overflow",
      "https://www.twilio.com/docs/voice/api/call-resource"],
    cards: [
      { eyebrow: "HANDS-ON · CONTACT-CENTER PEAKS", headline: t("80 AI slots cannot stabilize 40 overloaded humans", "80路AI也不能稳定过载的40人队列"),
        subtitle: t("Human and AI workloads require separate capacity decisions.", "AI与人工工作量分别做容量决策。"),
        columns: [
          { title: t("Choices", "选择"), lines: ["AI capacity", "Human staffing", "Bounded admission", "Consented callback"] },
          { title: t("Peak input", "峰值输入"), code: '{\n  "arrivals_per_hour": 900,\n  "handoff_share": 0.35,\n  "human_service_min": 8.75\n}' },
          { title: t("Evidence", "证据"), lines: ["Model / phone calls: 0", "Human load: 45.9375", "Current humans: 40"] },
        ], notes: [t("SYNTHETIC DEMO · M/M/c planning and local accounting, not provider load tests.",
          "SYNTHETIC DEMO · M/M/c规划与本地计费，不是供应商负载实测。")] },
      { eyebrow: "SCENARIO: PEAK OVERFLOW", headline: t("40% of human escalations create 126 callback plans", "40%人工升级请求产生126个回拨计划"),
        subtitle: t("The one-hour peak is a synthetic workload.", "一小时峰值为合成负载。"),
        quote: t("Can we keep every caller waiting because the bot still answers?", "机器人还能说话，就能让所有客户一直等吗？"),
        decisions: [
          { field: "Human admission", answer: t("189 immediate human cases/hour", "立即进入人工189案/小时"), evidence: "900 * 0.35 * (1 - 0.4)", action: "Confirm" },
          { field: "Future work", answer: t("133 human cases/hour during the next two hours", "后续两小时人工133案/小时"), evidence: "200 * 0.35 + 126/2", action: "Confirm" },
          { field: "Business result", answer: t("Keep planned, dialed, answered and resolved separate", "计划、发起、接通与解决分别记录"), evidence: "no calls placed", action: "Send to a human" },
        ], notes: [t("Queue-model probabilities are not model confidence or measured customer behavior.",
          "排队模型概率不是模型置信度，也不是实测客户行为。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Only expanding AI leaves the human queue unstable", "只扩AI，人工队列仍不稳定"),
        subtitle: t("Stability is a necessary planning condition, not an SLA.", "稳定性是必要规划条件，不是SLA。"),
        headers: ["SCENARIO", "QUESTION / TASK", "PLANNING RESULT", "ACTION"],
        rows: [["50 AI / 40 humans", "900 cases/hour", "both overloaded", "Bound admission"],
          ["80 AI / 40 humans", "900 cases/hour", "human unstable", "Do not call solved"],
          ["80 AI / 60 humans", "900 cases/hour", "mean loads fit", "Validate full service"],
          ["80 AI + human callbacks", "189 human cases/h now", "human load fits", "Future AI still needs validation"]],
        notes: [t("Unstable steady-state wait is null, not zero or a measured infinite delay.", "不稳定时稳态等待为null，不是零或实测无限等待。"),
          t("✕ A speaking bot is not proof of available human capacity.", "✕ 机器人仍在说话，不证明人工容量充足。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Human offered load is 45.9375 concurrent busy-agent equivalents", "人工负载相当于45.9375个持续忙碌坐席"),
        subtitle: t("Erlang C assumes stationary arrivals and service.", "Erlang C假设稳定的到达与服务分布。"),
        input: JSON.stringify({ cases_per_hour: 900, handoff_share: 0.35, human_service_min: 8.75, agents: 40 }, null, 2),
        transition: "deterministic queueing calculation",
        verifier: "Human arrivals = 900 * 0.35 = 315/hour\nOffered load = 315 * 8.75 / 60 = 45.9375\n45.9375 >= 40 → no stable M/M/c estimate\nCallback work is shifted, not deleted\n<answer> trace-based capacity validation required",
        notes: [t("Poisson arrivals, exponential service, identical agents and no abandonment are assumptions, not observations.",
          "泊松到达、指数服务、同质坐席和无弃呼均是假设，不是观测。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("At 780 cases/hour, 45 humans still miss an 80%-within-20s planning target", "780案/小时，45人仍未达20秒内80%的预算目标"),
        subtitle: t("A synthetic threshold check, not a production service-level result.", "合成阈值检查，不是生产服务水平。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: queueTiers.map(q => [String(q.arrivals) + " cases/h", `${(q.current.withinTargetProbability * 100).toFixed(2)}% / 40 humans`,
          `${(q.expanded.withinTargetProbability * 100).toFixed(2)}% / 45 humans`,
          `${((q.expanded.withinTargetProbability - q.current.withinTargetProbability) * 100).toFixed(2)} pp`]),
        notes: [t("Do not substitute mean wait for the probability of meeting a deadline.", "不能用平均等待代替在目标时间内服务的概率。")] },
      { eyebrow: "LATENCY", headline: t("Near capacity, predicted human waiting rises nonlinearly", "接近满载时，预测人工等待会非线性上升"),
        subtitle: t("Synthetic expected queue wait, not model first audio or provider P95.", "合成期望排队等待，不是模型首音或厂商P95。"),
        primaryLabel: "45 humans", baselineLabel: "40 humans",
        rows: queueTiers.map(q => ({ label: `${q.arrivals} cases/h`, primaryMs: Math.round(q.expanded.expectedWaitSeconds * 1000),
          baselineMs: Math.round(q.current.expectedWaitSeconds * 1000) })),
        notes: [t("Computed to the nearest millisecond, displayed as ms/s. Analytic model only; no repeated measurements or inference hardware. Real voice latency: null.",
          "计算取整到毫秒，显示为ms/s。仅解析模型，无重复实测或推理硬件；真实语音时延：null。")] },
      { eyebrow: "MY TAKE", headline: t(`AI reserve and callbacks add USD ${(budget.callbackTotal - baseTotal).toFixed(2)}`,
          `AI预留加回拨增加USD ${(budget.callbackTotal - baseTotal).toFixed(2)}`),
        subtitle: t("Same eventual case workload assumed; callback acceptance and outcomes are unmeasured.", "假设最终案件工作量相同；真实回拨接受和结果未测。"),
        good: [t("Separate AI and human admission", "AI与人工分别准入"), t("Bounded consented callback backlog", "有界且获同意的回拨积压"),
          t("Future capacity budget", "未来容量预算"), t("Actual business outcome ledger", "实际业务结果台账")],
        bad: [t("AI expansion as human staffing", "扩AI当人工排班"), t("CPS as concurrency", "CPS当并发"),
          t("Callback plan as resolved case", "回拨计划当已解决"), t("Irreversible platform toggle as a casual test", "不可逆平台开关随意试用")],
        readiness: "SYNTHETIC DEMO · no calls or provider tests\nAll prices are hypothetical; contract TCO null\nSource: peak-overflow.mjs + bilingual FAQ\nModel assumptions exclude abandonment/skills\nLicense: repository LICENSE",
        notes: [t("Customer-first callback can consume AI credits and has irreversible enablement; review the exact product first.",
          "Customer-first回拨可能消耗AI Credits且启用不可逆，先审查精确产品。")] },
    ],
  };
  await writeFile(new URL(`./peak-overflow${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
