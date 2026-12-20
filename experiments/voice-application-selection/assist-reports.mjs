import { readFile, writeFile } from "node:fs/promises";
const sourceEvidence = JSON.parse(await readFile(new URL("./source-observations.json", import.meta.url)));
const budget = { overallMinutes: 10000, assistedMinutes: 2000, assistedCalls: 1000,
  variableRate: 0.025, fixed: 250, savedSecondsPerCall: 20, humanRate: 0.5 };
budget.cost = budget.assistedMinutes * budget.variableRate + budget.fixed;
budget.capacityValue = budget.assistedCalls * budget.savedSecondsPerCall / 60 * budget.humanRate;
budget.net = budget.capacityValue - budget.cost;
budget.breakEvenSeconds = budget.cost / (budget.assistedCalls * budget.humanRate) * 60;
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "agent-assist-evidence-roi", title: t("Reviewable agent assistance and ROI", "可复核坐席辅助与ROI"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null, suggestion_accuracy: null, adoption_rate: null, budget,
    public_source_evidence: { collection_complete: sourceEvidence.collection_complete,
      observations: sourceEvidence.observations.length, purpose: "document revision metadata only, not provider measurements" },
    cards: [
      { eyebrow: "HANDS-ON · CONTACT CENTER COPILOT", headline: t("Reception, assistance and after-call work are three workflows", "接待、辅助与话后整理是三种工作流"),
        subtitle: t("A compact suggestion does not authorize a business action.", "小建议不授权业务动作。"),
        columns: [{ title: t("Workflows", "工作流"), lines: ["Bounded AI reception", "Current-context handoff", "Human-reviewed suggestions", "After-call draft reconciliation"] },
          { title: t("Input", "输入"), code: '{\n  "conversation": "demo",\n  "policy_version": "v2",\n  "suggestion": "review",\n  "write": "confirm"\n}' },
          { title: t("Evidence", "证据"), lines: ["Model calls: 0", "Latency: null", "Adoption: not measured", "ROI: synthetic"] }],
        notes: [t("SYNTHETIC DEMO · Local workflow/economics examples, no agent/customer data.", "SYNTHETIC DEMO · 本地流程/经济例子，无坐席或客户数据。")] },
      { eyebrow: "SCENARIO: SPECIAL DISCOUNT", headline: t("A suggestion cannot invent a discount or completed refund", "建议不能虚构优惠或已退款"),
        subtitle: t("Human review and current policy evidence remain required.", "仍需人工复核与当前政策证据。"),
        quote: t("The caller asks for an exception; the agent needs current policy and an optional next step.", "客户要求例外，坐席需要当前政策与可选择下一步。"),
        decisions: [{ field: "policy", answer: "Current source reference", evidence: "business version", action: "Confirm" },
          { field: "suggestion", answer: "Short, editable and ignorable", evidence: "human workflow design", action: "Confirm" },
          { field: "business action", answer: "Authorized confirmation only", evidence: "actual tool/CRM state", action: "Send to a human" }],
        notes: [t("No confidence or suggestion-quality measurement is available.", "没有confidence或建议质量实测。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Four planned checks protect context and spoken commitments", "四类计划检查保护上下文与口头承诺"),
        subtitle: t("Acceptance design, not completed provider tests.", "验收设计，不是已完成供应商测试。"),
        headers: ["SCENARIO", "QUESTION / TASK", "EXPECTED ANSWER", "ACTION"],
        rows: [["Switch conversation", "Keep unfinished old suggestion?", "No", "Invalidate"],
          ["Missing policy", "Invent exception?", "No ✕", "Seek evidence"],
          ["Unknown refund", "Summarize as completed?", "No", "Reconcile"],
          ["Long recommendation", "Auto-send to caller?", "No", "Review/edit"]],
        notes: [t("✕ Marks a prohibited hypothetical output, not an observed model error.", "✕为禁止的假设输出，不是实测模型错误。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Suggestions and summaries cite the current business state", "建议与摘要引用当前业务状态"),
        subtitle: t("Keep human-agent review outside the model's self-approval.", "人工审阅不能由模型自批替代。"),
        input: '{\n  "conversation": "demo",\n  "source": "current-policy",\n  "business_result": "pending",\n  "summary": "draft"\n}',
        transition: "business evidence verifier",
        verifier: "bind customer/conversation/version/authority\nretrieve current policy and actual tool state\nsuggest one reviewable next step\nseparate completed actions from follow-ups\n<answer> human review before sending or saving",
        notes: [t("Recording, transcripts, indexes and exports retain independent privacy lifecycles.", "录音、转写、索引与出口保留各自隐私生命周期。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Adoption and business outcome improvements remain unmeasured", "采用率与业务改善仍未测"),
        subtitle: t("Equal-difficulty controlled comparisons are required.", "需要同难度对照实验。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Same difficulty, with assist", "pending", "pending", "not measured"],
          ["Policy/source change", "pending", "pending", "not measured"],
          ["Reading burden/repeat calls", "pending", "pending", "not measured"]],
        notes: [t("Do not claim productivity, conversion or cash savings from synthetic timing.", "不以合成时间声称人效、转化或现金节省。")] },
      { eyebrow: "LATENCY", headline: t("No timing measurement means no fabricated response chart", "未测耗时，不画虚构响应图"),
        subtitle: t("Suggestion readiness differs from voice first audio.", "建议就绪与语音首字不同。"),
        unmeasured: true, headers: ["PATH", "SUGGESTION", "FIRST AUDIO", "STATUS"],
        rows: [["Native workspace", "not measured", "not measured", "pending"],
          ["Custom RAG sidecar", "not measured", "not measured", "pending"],
          ["Managed reception + assist", "not measured", "not measured", "pending"]],
        notes: [t("Instrument source freshness, retrieval, generation and desktop display separately.", "分别量测来源新鲜度、检索、生成与桌面显示。")] },
      { eyebrow: "MY TAKE", headline: t("This synthetic budget needs 36 saved seconds per call", "合成预算需每通节省36秒才能回本"),
        subtitle: t("Twenty seconds yields USD 166.67 capacity value against USD 300 cost.", "20秒仅对应USD166.67容量价值，成本USD300。"),
        good: [t("Compact sourced suggestions", "短小有来源建议"), t("Scoped conversation context", "会话范围上下文"),
          t("Human-reviewed drafts", "人工复核草稿"), t("Measured quality and net economics", "实测质量与净经济性")],
        bad: [t("Auto-send unreviewed commitments", "自动发送未复核承诺"), t("Unknown actions summarized complete", "未知动作写成完成"),
          t("Capacity value as cash savings", "容量价值当现金节省"), t("Ignore reading/review cost", "忽略阅读/复核成本")],
        readiness: "SYNTHETIC DEMO · no real agent/model trials\n2,000 assisted minutes and 1,000 assisted calls\nUSD 300 cost; 20 seconds saved per call assumed\nCapacity value USD 166.67; net USD -133.33\nBreak-even 36 seconds per call, not measured effect\nLicense: repository LICENSE",
        notes: [t("Public-source metadata is document provenance only. Actual cloud/speech results remain null.",
          "公共来源元数据仅为文档溯源；真实云/语音结果仍为null。")] },
    ],
  };
  await writeFile(new URL(`./assist${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
