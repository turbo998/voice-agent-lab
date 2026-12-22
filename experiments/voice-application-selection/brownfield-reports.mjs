import { writeFile } from "node:fs/promises";
import { augmentationBudget, brownfieldInput } from "./brownfield.mjs";

const result = augmentationBudget(brownfieldInput);
const money = number => `USD ${number.toFixed(2)}`;
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "contact-center-brownfield-augmentation", title: t("Augment the contact center before replacing it", "先增补既有联络中心，再讨论替换"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, first_audio_latency_ms: null, input: brownfieldInput, result,
    sources_verified: "2026-12-22",
    sources: [
      "https://docs.livekit.io/telephony/features/transfers/warm/",
      "https://docs.pipecat.ai/pipecat/telephony/overview",
      "https://docs.retellai.com/build/single-multi-prompt/transfer-call",
      "https://docs.vapi.ai/calls/assistant-based-warm-transfer",
      "https://learn.microsoft.com/en-us/azure/communication-services/concepts/call-automation/call-automation",
    ],
    cards: [
      { eyebrow: "HANDS-ON · CONTACT CENTER", headline: t("3 routes; the human queue remains a dependency", "3条路线，都不能省掉人工队列"),
        subtitle: t("A common synthetic workload, not a vendor benchmark.", "相同合成负载，不是供应商benchmark。"),
        columns: [
          { title: t("Gates", "选型门控"), lines: [t("Keep existing queues?", "保留既有队列？"), t("Operator accepts?", "人工确认接听？"),
            t("Business context received?", "业务上下文已收到？")] },
          { title: t("Input", "输入"), code: '{\n  "cases": 2500,\n  "ai_min_per_case": 4,\n  "handoff_share": 0.35\n}' },
          { title: t("Evidence", "证据"), lines: ["Model calls: 0", "Latency / tokens: null", `AI session min: ${result.aiSessionMinutes}`,
            `Human min: ${result.humanMinutes}`] },
        ], notes: [t("SYNTHETIC DEMO · Local arithmetic; no inference hardware or API key. No vendor unit prices are asserted.",
          "SYNTHETIC DEMO · 本地算术，无推理硬件或API key；不主张任何供应商单价。")] },
      { eyebrow: "SCENARIO: BROWNFIELD", headline: t("875 handoffs add 1,312.5 AI session-minutes", "875次转人工增加1,312.5个AI会话分钟"),
        subtitle: t("Assumes two billed AI sessions during a 0.75-minute consultation.", "假设0.75分钟咨询期间计费2个AI会话。"),
        quote: t("Can the pilot keep our numbers, queues and agent desktop?", "试点能否保留现有号码、队列和坐席桌面？"),
        decisions: [
          { field: "Queue ownership", answer: t("Keep the incumbent queue in the first cohort", "首批保留既有队列"), evidence: "application design choice", action: "Confirm" },
          { field: "Handoff", answer: t("Require operator acceptance and business context receipt", "人工接受与上下文回执分别验收"), evidence: "two independent acceptance events", action: "Confirm" },
          { field: "Exception", answer: t("Return or offer a permitted callback when no operator accepts", "无人接受时回到AI或提供已许可回拨"), evidence: "fallback must be configured", action: "Send to a human" },
        ], notes: [t("Confidence is not measured. Product/transport/model compatibility must be verified for the exact path.",
          "置信度未测。产品、接入通道、模型的精确组合须单独验证。")] },
      { eyebrow: "WHAT I TESTED", headline: t("The managed planning path is USD 321.25 lower here", "此组预算中托管路线低USD 321.25"),
        subtitle: t("Same outcomes assumed; no vendor quality or savings claim.", "假设业务结果相同；不代表厂商质量或真实节省。"),
        headers: ["SCENARIO", "QUESTION / TASK", "MODEL ANSWER / BUDGET", "ACTION"],
        rows: result.paths.map(path => [path.id, "same workload + all declared costs", money(path.total), "Obtain actual quote"]),
        notes: [t("No probability threshold is justified; all procurement choices require confirmation.",
          "没有可用概率阈值；采购决策均需确认。"),
        t("✕ Omitting overlap or human cost is a budgeting error, not a measured model miss.",
          "✕ 漏掉转接重叠或人工费用是预算错误，不是实测模型失误。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("AI minutes and phone-leg minutes use different denominators", "AI分钟与电话腿分钟分母不同"),
        subtitle: t("The calculator keeps these units separate.", "计算器独立计量这两种单位。"),
        input: JSON.stringify({ initial_ai_min: result.initialAiMinutes, consultation_wall_min: result.consultationWallMinutes,
          ai_streams_during_consultation: 2, human_work_min: result.humanMinutes }, null, 2),
        transition: "deterministic accounting",
        verifier: `AI = 10000 + 656.25 * 2 = ${result.aiSessionMinutes}\nPhone = 10000 + 656.25 * 2 + 5250 * 2\nPhone leg-min = ${result.phoneLegMinutes}\nTCO = AI + phone + human + operations\n    + migration allocation + license overlap\n<answer> unknown quotes are not zero`,
        notes: [t("A held-session exemption changes the input; never assume one from a marketing page.",
          "暂停会话免计费必须改输入，不能从营销页面推断。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Removing one billed hold stream saves only USD 65.63 in the self-operated path", "少计1路hold会话，自建预算仅减少USD 65.63"),
        subtitle: t("Accounting sensitivity; not model robustness.", "账务敏感性，不是模型鲁棒性。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Billed consultation sessions", "2", "1", "not a score"],
          ["Self-operated AI cost", money(result.paths[0].aiCost), money(augmentationBudget({ ...brownfieldInput, aiStreamsDuringConsultation: 1 }).paths[0].aiCost), "-USD 65.63"],
          ["Model / speech robustness", "not measured", "not measured", "not measured"]],
        notes: [t("Noise, accents, barge-in and operator refusal still need the same audio test cohort.",
          "噪声、口音、打断与人工拒接仍需相同音频样本验收。")] },
      { eyebrow: "LATENCY", headline: t("None of the 3 load tiers has measured voice latency", "3档负载的语音时延均未实测"),
        subtitle: t("Mean-load capacity arithmetic is not a P95 or queue SLA.", "平均负载容量算术不是P95或队列SLA。"),
        unmeasured: true, headers: ["ARRIVALS / HOUR", "PLANNING AI SLOTS", "VOICE LATENCY", "STATUS"],
        rows: [60, 120, 240].map(arrivalsPerHour => [arrivalsPerHour,
          augmentationBudget({ ...brownfieldInput, arrivalsPerHour }).planningAiSlots, "not measured", "Load test required"]),
        notes: [t("70% planning utilization is synthetic. No timing bars, repeat count or inference hardware is invented.",
          "70%预算利用率为合成假设。不编造时延柱、重复数或推理硬件。")] },
      { eyebrow: "MY TAKE", headline: t("Preserve the desktop; test the complete handoff", "先保留坐席桌面，验收完整转接"),
        subtitle: t("Replacement is a separate migration business case.", "整个平台替换应独立立项测算。"),
        good: [t("One queue and one service cohort first", "先选一个队列和客群"), t("Transport/model compatibility proved", "接入与模型组合已证明"),
          t("Context receipt and operator acceptance", "上下文回执与人工接受"), t("Itemized full quote", "完整分项报价")],
        bad: [t("Media transfer as case completion", "媒体转接当业务完成"), t("AI minutes as all billed minutes", "AI分钟当全部计费分钟"),
          t("New generic ACS telephony without eligibility review", "不审资格就新建通用ACS电话方案"), t("Synthetic budgets as vendor rankings", "合成预算当厂商排名")],
        readiness: "SYNTHETIC DEMO · no provider calls\nAudio SLA / production approval: pending\nSource: brownfield.mjs and bilingual FAQ\nLocal arithmetic tests only\nLicense: repository LICENSE",
        notes: [t("Source verification date is not a product launch date.", "来源核验日期不是产品发布日期。")] },
    ],
  };
  await writeFile(new URL(`./brownfield${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
