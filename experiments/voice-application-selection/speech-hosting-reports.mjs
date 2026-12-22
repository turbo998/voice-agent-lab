import { writeFile } from "node:fs/promises";
import { speechHostingBudget, speechHostingInput } from "./speech-hosting.mjs";

const result = speechHostingBudget(speechHostingInput);
const scheduled = speechHostingBudget({ ...speechHostingInput, gpuHours: 176 });
const unquotedLicense = speechHostingBudget({ ...speechHostingInput, licenseMonthly: null });
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "speech-api-versus-self-hosted", title: t("Speech self-hosting needs rights and peak capacity", "语音自托管先核权利与峰值容量"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, first_audio_latency_ms: null, input: speechHostingInput, result, scheduled, unquotedLicense,
    sources_verified: "2026-12-23",
    source_revisions: { whisper: "86098128c0b4f24f0e2aa2994de830614b474227",
      cosyvoice_code: "06becc8476ae40d1cb9afe8143e7311e650a301c",
      cosyvoice_weights: "29e01c4e8d000f4bcd70751be16fa94bf3d85a18",
      fish_speech: "0f8a12e8a651062fdee9c33a894bdccd3a8513f1" },
    cards: [
      { eyebrow: "HANDS-ON · SPEECH HOSTING", headline: t("Open weights are not a free production speech service", "可下载权重不等于免费生产语音服务"),
        subtitle: t("Whisper is STT; CosyVoice/Fish are TTS candidates, not interchangeable models.", "Whisper是STT；CosyVoice/Fish是TTS候选，不能直接互相替换。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["Code + weight license", "Voice / input rights", "Joint STT/TTS capacity", "On-call and fallback"] },
          { title: t("Workload", "负载"), code: '{\n  "minutes": 10000,\n  "peak_sessions": 40,\n  "tts_activity": 0.4\n}' },
          { title: t("Evidence", "证据"), lines: ["Model calls: 0", "GPU SKU / rate: null", "Throughput: not measured"] },
        ], notes: [t("SYNTHETIC DEMO · No GPU inference. USD rates and worker capacity below are planning assumptions.",
          "SYNTHETIC DEMO · 未运行GPU推理；下列美元价与单节点容量均是假设。")] },
      { eyebrow: "SCENARIO: ENTERPRISE RIGHTS", headline: t("Code, weights and generated voice require separate checks", "代码、权重与生成声音分别核验"),
        subtitle: t("A repository license does not settle every model artifact.", "仓库license不能替全部模型资产定性。"),
        quote: t("Can we use any Fish Speech checkpoint commercially because the code is available?", "代码能下载，就能把任意Fish Speech权重商用吗？"),
        decisions: [
          { field: "Exact artifact", answer: t("Pin model/checkpoint and its accompanying terms", "固定模型/权重及随附条款"), evidence: "official repository revisions archived", action: "Confirm" },
          { field: "Fish variants", answer: t("Community terms and S2-Pro research terms differ", "Community条款与S2-Pro研究条款不同"), evidence: "current upstream README/license", action: "Confirm" },
          { field: "Enterprise use", answer: t("Obtain review and any required written license", "完成审查并取得所需书面许可"), evidence: "not legal approval", action: "Send to a human" },
        ], notes: [t("No model confidence. This guide is an engineering checklist, not legal advice.",
          "没有模型置信度；这是工程检查表，不是法律意见。")] },
      { eyebrow: "WHAT I TESTED", headline: t("The 10,000-minute self-operated plan is USD 5,632", "每万分钟自营预算为USD 5,632"),
        subtitle: t("The hypothetical API path is USD 948; no vendor is assigned either quote.", "假设API路线USD 948；两者都不是厂商报价。"),
        headers: ["SCENARIO", "QUESTION / TASK", "MODEL ANSWER / BUDGET", "ACTION"],
        rows: [["Speech API", "STT + TTS + ops + common", `USD ${result.apiTotal}`, "Replace assumed prices"],
          ["Self, 730 GPU hours", "4 workers + ops + storage", `USD ${result.selfTotal.toFixed(2)}`, "Measure capacity"],
          ["Self, 176 GPU hours", "Different availability coverage", `USD ${scheduled.selfTotal.toFixed(2)}`, "Do not call equivalent SLA"],
          ["Unquoted license", "Known subtotal only", "total null", "Obtain terms/quote"]],
        notes: [t("No quality score or safe auto-action threshold exists.", "没有质量分数或自动放行阈值。"),
          t("✕ Dividing one offline real-time factor into concurrency is not a service capacity test.",
          "✕ 单次离线RTF的倒数不是服务并发验收。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("3 active workers plus 1 standby determine fixed compute cost", "3个工作节点加1个备用决定固定算力费"),
        subtitle: t("20 sessions/worker is explicitly unmeasured.", "20会话/节点明确尚未实测。"),
        input: JSON.stringify({ peak: 40, planning_sessions_per_worker: 20, utilization: 0.7, standby: 1 }, null, 2),
        transition: "deterministic planning arithmetic",
        verifier: "Active = ceil(40 / (20 * 0.7)) = 3\nWorkers = 3 + 1 = 4\nCompute = 4 * 730 * 1.10 = USD 3212\nBreak-even assumes this fixed peak envelope\n<answer> capacity qualification remains pending",
        notes: [t("Actual SKU, memory fit, batching and joint STT/TTS tests are required before purchase.",
          "采购前须验证真实SKU、显存、批处理及STT/TTS混合负载。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Removing hours changes coverage, not just cost", "减少运行小时，也改变服务覆盖"),
        subtitle: t("Cost sensitivity is not a model benchmark.", "成本敏感性不是模型benchmark。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["GPU hours/worker", "730", "176", "-554 hours"],
          ["Self total", result.selfTotal.toFixed(2), scheduled.selfTotal.toFixed(2), `USD ${(scheduled.selfTotal - result.selfTotal).toFixed(2)}`],
          ["Accent / noise / TTS fidelity", "not measured", "not measured", "not measured"]],
        notes: [t("A scheduled fleet needs an explicitly funded out-of-hours route if 24/7 service is required.",
          "若需7×24服务，定时GPU池的非运行时段必须另有已计费路径。")] },
      { eyebrow: "LATENCY", headline: t("Neither GPU throughput nor end-to-end speech latency is measured", "GPU吞吐与端到端语音时延均未测"),
        subtitle: t("Use production-like joint workloads.", "使用接近生产的STT/TTS混合负载。"),
        unmeasured: true, headers: ["PEAK SESSIONS", "SELF-OPERATED", "API", "STATUS"],
        rows: [[10, "not measured", "not measured", "PoC"], [20, "not measured", "not measured", "PoC"],
          [40, "not measured", "not measured", "PoC"]],
        notes: [t("Vendor first-byte or offline RTF numbers cannot fill this missing evidence.",
          "不能用厂商首字节或离线RTF填补这块缺测。")] },
      { eyebrow: "MY TAKE", headline: t("Break-even is conditional on a validated peak envelope", "盈亏点以已验证的峰值容量为前提"),
        subtitle: t(`Illustrative break-even: ${Math.ceil(result.breakEvenMinutes)} minutes, not a buying threshold.`,
          `示例盈亏点约${Math.ceil(result.breakEvenMinutes)}分钟，不是采购门槛。`),
        good: [t("Exact artifact/license records", "精确资产与许可记录"), t("Stable measured demand", "稳定且已测需求"),
          t("Qualified service fleet and on-call", "已验收节点池与值守"), t("Reviewed brand/voice rights", "已审查品牌与声音权利")],
        bad: [t("Free weights treated as free service", "免费权重当免费服务"), t("STT and TTS compared as substitutes", "STT与TTS当替代品"),
          t("Unquoted rights set to zero", "未报价权利填零"), t("Hypothetical GPU sessions sold as capacity", "假设并发当已获容量")],
        readiness: "SYNTHETIC DEMO · no provider/GPU tests\nActual GPU SKU, rate, capacity: null\nSource revisions pinned in report and FAQ\nSource: speech-hosting.mjs\nLicense: repository LICENSE; upstream rights separate",
        notes: [t("Official artifact terms checked 2026-12-23; legal and production approval remain pending.",
          "2026-12-23核验官方资产条款；法律和生产审批仍待完成。")] },
    ],
  };
  await writeFile(new URL(`./speech-hosting${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
