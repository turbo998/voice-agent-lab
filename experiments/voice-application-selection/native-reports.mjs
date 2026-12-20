import { writeFile } from "node:fs/promises";
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "native-managed-speech-business-routing", title: t("Native, managed and delegated speech", "原生、托管与委派语音"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null,
    prices: { verified: "2026-12-21", gptLiveAudio: 0.05, gptLiveVideo: 0.07,
      geminiDuplexAudio: 0.09, geminiDuplexVideo: 0.105,
      sources: ["https://developers.openai.com/api/docs/models/gpt-live-1.2",
        "https://aistudio.google.com/docs/models/gemini-live-duplex-1"] },
    workload: { provenance: "synthetic", activeMinutes: 10000, videoShare: 0.2,
      standby: "excluded, not assumed available", gptSessionCost: 540, geminiSessionCost: 930 },
    budget: { provenance: "synthetic", backendRate: 0.015, runtimeRate: 0.02, fixed: 300,
      humanMinutes: 3000, humanRate: 0.5, gptTotal: 2690, geminiTotal: 3080 },
    cards: [
      {
        eyebrow: "HANDS-ON · SPEECH ARCHITECTURES", headline: t("A unified speech API does not prove a native speech model", "统一语音API不等于原生语音模型"),
        subtitle: t("Separate model modality, managed components and delegated work.", "区分模型模态、托管组件和委派任务。"),
        columns: [
          { title: t("Architecture gates", "架构门控"), lines: ["Native speech model", "Managed STT/text/TTS", "Duplex plus backend", "Business authorization"] },
          { title: t("Input", "输入"), code: '{\n  "model": "explicit-id",\n  "input_path": "verified",\n  "output_path": "verified",\n  "business_write": "confirm"\n}' },
          { title: t("Evidence", "证据"), lines: ["Public model docs", "Model calls: 0", "Tokens: not measured", "Audio latency: null"] },
        ], notes: [t("SYNTHETIC DEMO · Local architecture/price calculations, no inference hardware.",
          "SYNTHETIC DEMO · 本地架构与价格计算，没有推理硬件。")],
      },
      {
        eyebrow: "SCENARIO: SLOW BUSINESS LOOKUP", headline: t("Progress speech is not the final factual answer", "安抚首音不是最终事实答案"),
        subtitle: t("A slow tool remains slow even when voice continues.", "语音持续交流，不代表慢工具已经加速。"),
        quote: t("Check my order, then change the delivery date—wait, use a different date.",
          "查订单并改配送日期……等等，换个日期。"),
        decisions: [
          { field: "progress", answer: t("Say that the lookup is in progress", "说明正在查询"), evidence: "application design", action: "Confirm" },
          { field: "correction", answer: t("Invalidate old answer plan; reconcile task state", "旧回答失效，核对任务状态"), evidence: "business state", action: "Confirm" },
          { field: "write", answer: t("Require current authorization and confirmation", "要求当前权限与确认"), evidence: "deterministic business gate", action: "Confirm" },
        ], notes: [t("No confidence or provider timing was measured.", "未实测模型置信度或供应商耗时。")],
      },
      {
        eyebrow: "WHAT I TESTED", headline: t("Four planned checks separate speech from business authority", "四项待执行检查分离语音与业务权限"),
        subtitle: t("Documentation review and planned acceptance, not model benchmarks.", "文档核查与计划验收，不是模型测评。"),
        headers: ["SCENARIO", "QUESTION / TASK", "EXPECTED ANSWER", "ACTION"],
        rows: [["Unified text-LLM API", "Native speech model?", "Not necessarily", "Inspect path"],
          ["Slow tool", "Progress equals completion?", "No", "Wait for facts"],
          ["Datazone model", "All components regional?", "Not necessarily", "Review scopes"],
          ["Duplex standby", "Coming soon available?", "No", "Exclude from plan"]],
        notes: [t("✕ Treating a wrapper or progress utterance as proof is a methodology error, not a measured model miss.",
          "✕ 将统一接口或安抚话术当证明，是方法错误，不是实测模型失误。")],
      },
      {
        eyebrow: "UNDER THE HOOD", headline: t("Business permissions remain outside all three speech routes", "三条语音路线都不能替代业务权限"),
        subtitle: t("Only one active voice output; common state and confirmation.", "唯一活跃语音输出，共享状态与确认。"),
        input: '{\n  "route": "native|managed|delegated",\n  "turn_version": 2,\n  "authorization": "server-verified",\n  "confirmation": "current"\n}',
        transition: "business verifier",
        verifier: "identify actual input/output/model route\nrun required fact lookup\ninvalidate old answer on correction\ncheck current identity and confirmation\n<answer> execute idempotently; report actual result",
        notes: [t("Review LLM, STT, TTS, video, logs and backend processing separately.", "分别审阅LLM、STT、TTS、视频、日志与后端处理范围。")],
      },
      {
        eyebrow: "ROBUSTNESS CHECK", headline: t("Model-route robustness remains unmeasured", "模型路线鲁棒性仍未实测"),
        subtitle: t("Use the same customer languages and tool failures.", "使用相同客户语种与工具故障。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Language switch", "pending", "pending", "not measured"],
          ["Corrected tool request", "pending", "pending", "not measured"],
          ["Long session / reconnect", "pending", "pending", "not measured"]],
        notes: [t("No invented vendor distributions, scores or zero deltas.", "不虚构厂商分布、评分或零偏移。")],
      },
      {
        eyebrow: "LATENCY", headline: t("Independent lookup scheduling reduces a synthetic final-answer budget", "独立查询调度降低合成最终答案预算"),
        subtitle: t("Progress 200ms; independent reads 1500ms each; final response 300ms.", "安抚200ms；独立查询各1500ms；最终回复300ms。"),
        primaryLabel: "Parallel reads", baselineLabel: "Serial reads",
        rows: [{ label: "1 independent read", primaryMs: 1800, baselineMs: 2000 },
          { label: "2 independent reads", primaryMs: 1800, baselineMs: 3500 },
          { label: "3 independent reads", primaryMs: 1800, baselineMs: 5000 }],
        notes: [t("Synthetic schedules: parallel=max(200,1500)+300; serial=200+n×1500+300. Not provider latency or a guarantee.",
          "合成预算：并行=max(200,1500)+300；串行=200+n×1500+300。非供应商延迟或承诺。")],
      },
      {
        eyebrow: "MY TAKE", headline: t("Session-only costs are USD 540 and 930 under one workload", "同一负载下会话费为USD 540与930"),
        subtitle: t("Public rates, synthetic 10,000 minutes and 20% video; not full TCO.", "公开价，合成10,000分钟与20%视频；不是完整TCO。"),
        good: [t("Explicit model and component map", "明确模型与组件图"), t("Controlled disclosure path", "受控声明路径"),
          t("Separate progress/final timing", "安抚与最终答案分开计时"), t("Itemized session/backend meters", "会话与后端分项计量")],
        bad: [t("Unified API equals native model", "统一API等于原生模型"), t("Datazone implies all data regional", "datazone保证所有数据区域内"),
          t("Coming-soon standby savings", "用coming soon待机省钱"), t("Unmeasured model rankings", "未测模型排名")],
        readiness: "SYNTHETIC DEMO · provider tests pending\nGPT-Live-1.2 session only: USD 540\nGemini Duplex 1 session only: USD 930\nHypothetical shared allowances: USD 2,150\nPlanning totals: USD 2,690 / 3,080\nActual backend work differs; full quotes pending\nLicense: repository LICENSE",
        notes: [t("The price difference is not evidence of equivalent quality, total cost or production readiness.",
          "价差不证明同等质量、完整成本或生产就绪。")],
      },
    ],
  };
  await writeFile(new URL(`./native${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
