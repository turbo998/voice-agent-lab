import { writeFile } from "node:fs/promises";
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "platform-quote-normalization", title: t("Voice platform quote normalization", "语音编排平台报价归一化"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null,
    publicComponents: { verified: "2026-12-21", retellInfraPerMinute: 0.055, vapiHostingPerMinute: 0.05,
      livekitShipMonthly: 50, livekitShipIncludedMinutes: 5000, livekitShipExcessPerMinute: 0.01,
      sources: ["https://www.retellai.com/pricing", "https://vapi.ai/pricing", "https://livekit.com/pricing.md"] },
    syntheticBudget: { minutes: 10000, speechModel: 0.06, channel: 0.015, runtime: 0.02,
      fixed: 300, humanMinutes: 3000, humanRate: 0.5, total: 2750 },
    cards: [
      {
        eyebrow: "HANDS-ON · VOICE PLATFORMS", headline: t("Compare ownership before minute prices", "先比较责任，再比较分钟价"),
        subtitle: t("Different product layers cannot be ranked by one fee.", "不同产品层不能按一项费率排名。"),
        columns: [
          { title: t("Eligibility gates", "适用性门控"), lines: ["Ingress / model", "Human warm transfer", "Business state", "Contract / SLA"] },
          { title: t("Workload", "工作负载"), code: '{\n  "ai_minutes": 10000,\n  "human_minutes": 3000,\n  "peak_calls": 50\n}' },
          { title: t("Evidence", "证据"), lines: ["Public component prices", "Full quotes: pending", "Model calls: 0", "Audio latency: null"] },
        ], notes: [t("SYNTHETIC DEMO · Local budgeting, no inference hardware. Public unit prices have cited sources.",
          "SYNTHETIC DEMO · 本地预算，无推理硬件；公开单位价另有来源。")],
      },
      {
        eyebrow: "SCENARIO: QUOTE COMPARISON", headline: t("A hosting fee is not a complete voice quote", "Hosting fee不是完整语音报价"),
        subtitle: t("10,000 minutes are a synthetic comparison workload.", "10,000分钟为合成比较负载。"),
        quote: t("Which vendor is cheaper if the platform line says USD 0.05/min?", "平台费写USD 0.05/min，就能说谁更便宜吗？"),
        decisions: [
          { field: "Scope", answer: t("Separate included capabilities", "拆开已包含能力"), evidence: "public pricing definitions", action: "Confirm" },
          { field: "Units", answer: t("Count audio, token and phone units", "分别计量音频、token与电话"), evidence: "workload contract", action: "Confirm" },
          { field: "Recommendation", answer: t("Full quote and PoC required", "完整报价和PoC后推荐"), evidence: "no provider benchmark", action: "Send to a human" },
        ], notes: [t("Confidence is not measured; these are architect decisions.", "未测模型置信度；这里是架构决策。")],
      },
      {
        eyebrow: "WHAT I TESTED", headline: t("Three fee subtotals do not establish a cheapest vendor", "三个组件小计不能证明最便宜平台"),
        subtitle: t("Published price × synthetic workload; not comparable total TCO.", "公开价×合成负载；不是可比的完整TCO。"),
        headers: ["SCENARIO", "QUESTION / TASK", "SUBTOTAL", "ACTION"],
        rows: [
          ["Retell Infra", "10,000 × 0.055", "USD 550", "Add remaining items"],
          ["Vapi hosting", "10,000 × 0.05", "USD 500", "Add remaining items"],
          ["LiveKit Ship sessions", "50 + (10,000-5,000) × 0.01", "USD 100", "Add remaining items"],
          ["Cheapest total?", "Is the fee sufficient?", "No", "Full quote pending"],
        ], notes: [t("✕ Ranking total cost from one component is a methodology error, not a measured model miss.",
          "✕ 按单个组件排名总成本，是方法错误，不是实测模型错误。")],
      },
      {
        eyebrow: "UNDER THE HOOD", headline: t("Meter real paths without double-counting native speech", "按真实路径计量，避免原生语音重复计费"),
        subtitle: t("Native and cascade have different units.", "原生和级联采用不同计费单位。"),
        input: '{\n  "path": "native-or-cascade",\n  "ai_connected_minutes": 10000,\n  "transferred_human_minutes": 3000\n}',
        transition: "cost verifier",
        verifier: "identify included speech/model capability\ncount side channels only if actually active\napply allowance and minimum per line item\nadd phone, recording, assist and people\n<answer> unquoted items remain pending",
        notes: [t("Public plan limits are not approved capacity or an end-to-end SLA.",
          "公开套餐上限不等于已批准容量或端到端SLA。")],
      },
      {
        eyebrow: "ROBUSTNESS CHECK", headline: t("Provider robustness remains unmeasured", "供应商鲁棒性仍未实测"),
        subtitle: t("Use the same failure cases for all eligible paths.", "对所有适用路径使用同一组故障案例。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Barge-in / stale tools", "pending", "pending", "not measured"],
          ["Slow CRM / human queue", "pending", "pending", "not measured"],
          ["Accent / noisy phone", "pending", "pending", "not measured"]],
        notes: [t("Do not convert missing evidence to zero or invent provider scores.", "不把缺失证据填零，不虚构供应商评分。")],
      },
      {
        eyebrow: "LATENCY", headline: t("Independent tool preparation can remove serial waiting", "独立工具准备可减少串行等待"),
        subtitle: t("Synthetic 200ms per independent read plus 300ms response preparation.", "合成预算：独立读取各200ms，回复准备300ms。"),
        primaryLabel: "Parallel", baselineLabel: "Serial",
        rows: [{ label: "1 read", primaryMs: 500, baselineMs: 500 },
          { label: "2 reads", primaryMs: 500, baselineMs: 700 },
          { label: "3 reads", primaryMs: 500, baselineMs: 900 }],
        notes: [t("A schedule illustration, not provider P50/P95. Never parallelize dependent writes.",
          "调度示例，不是供应商P50/P95；依赖写入不能盲目并行。")],
      },
      {
        eyebrow: "MY TAKE", headline: t("The full illustrative cascade budget is USD 2,750", "完整合成级联预算为 USD 2,750"),
        subtitle: t("Includes human minutes; no vendor is assigned this quote.", "包含人工分钟；不归属于任何供应商报价。"),
        good: [t("Explicit responsibility matrix", "明确责任矩阵"), t("Same-workload PoC", "同负载PoC"),
          t("Itemized bills and allowances", "分项账单与额度"), t("Eligibility before price", "先适用性后价格")],
        bad: [t("Platform fee as total cost", "平台费当总价"), t("Support SLA as call SLA", "支持SLA当通话SLA"),
          t("Unapproved maximum concurrency", "未批准最大并发"), t("Unmeasured latency rankings", "未测延迟排名")],
        readiness: "SYNTHETIC DEMO · provider tests pending\n10,000 AI minutes + 3,000 human minutes\nTotal USD 2,750 with hypothetical rates\nActual full quotes and SLA: pending\nPublic pricing sources in report and FAQ\nLicense: repository LICENSE",
        notes: [t("Do not treat unquoted exclusions as zero.", "未报价的排除项不是零成本。")],
      },
    ],
  };
  await writeFile(new URL(`./platform${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
