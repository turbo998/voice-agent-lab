import { writeFile } from "node:fs/promises";
import { trainingPilotBudget, trainingTransferEvidence, transferBudgetInput, transferEvidenceInput } from "./training-transfer.mjs";

const evidence = trainingTransferEvidence(transferEvidenceInput);
const budget = trainingPilotBudget(transferBudgetInput);
const pct = value => `${(value * 100).toFixed(1)}%`;
const pp = value => `${(value * 100).toFixed(1)} pp`;
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "sales-voice-training-transfer-evidence", title: t("Practice engagement is not demonstrated learning transfer", "练习投入不等于已证明的任务迁移"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_learners_studied: 0, first_audio_latency_ms: null,
    input: transferEvidenceInput, evidence, budgetInput: transferBudgetInput, budget,
    extraAutomaticScoringEnabled: false,
    interpretation: "All cohorts/outcomes are synthetic. Missing-outcome extremes are descriptive arithmetic, not confidence intervals, causal bounds, WWC ratings or evidence of real learning.",
    sources_verified: "2026-12-23",
    sources: ["https://airc.nist.gov/airmf-resources/playbook/measure/",
      "https://ies.ed.gov/ncee/wwc/Handbooks", "https://ies.ed.gov/ncee/wwc/Document/243",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment"],
    cards: [
      { eyebrow: "HANDS-ON · ENTERPRISE VOICE TRAINING", headline: t("10,000 practice minutes do not prove a learning gain", "10,000练习分钟，不能证明学习提升"),
        subtitle: t("Choose a programme that supports independent task acceptance.", "选择能支持独立任务验收的方案。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["Fixed business skill", "Unpractised transfer task", "Independent review", "Missing outcomes + full cost"] },
          { title: t("Synthetic pilot", "合成试点"), code: '{\n  "practice_assigned": 100,\n  "comparison_assigned": 100,\n  "ai_practice_min": 10000\n}' },
          { title: t("Evidence", "证据"), lines: ["Actual learners: 0", "Provider calls: 0", "Learning impact: null", "Employment decisions: none"] },
        ], notes: [t("SYNTHETIC DEMO · No educational experiment or model benchmark was conducted.",
          "SYNTHETIC DEMO · 未开展真实教学实验或模型benchmark。")] },
      { eyebrow: "SCENARIO: COMPLETER REPORT", headline: t("70% of observed follow-ups is not 70% of everyone assigned", "后测已观察者70%成功，不等于全体70%"),
        subtitle: t("56 successes among 80 observed, from 100 assigned.", "分配100个样例，后测观察80个，成功56个。"),
        quote: t("Our dashboard says 70% passed. Can procurement call the pilot effective?", "看板写70%通过，采购就能说试点有效吗？"),
        decisions: [
          { field: "Denominator", answer: t("Show assigned and observed counts", "并列分配数与观察数"), evidence: "100 assigned / 80 observed", action: "Confirm" },
          { field: "Missingness", answer: t("20 outcomes remain unknown, not failed", "20个结果未知，不是失败"), evidence: "no imputation in fixture", action: "Confirm" },
          { field: "Effect", answer: t("Independent study review still required", "仍须独立研究/业务评审"), evidence: "synthetic counts are not causal evidence", action: "Send to a human" },
        ], notes: [t("No model confidence, ability score or personnel judgment.", "没有模型置信度、个人能力分或人事判断。")] },
      { eyebrow: "WHAT I TESTED", headline: t("30 of 200 assigned follow-up outcomes are unknown", "分配200个样例，30个后测结果未知"),
        subtitle: t("The comparison group improves too in the synthetic counts.", "合成数据中的对照组也有进步。"),
        headers: ["SCENARIO", "QUESTION / TASK", "SYNTHETIC RESULT", "ACTION"],
        rows: [["Practice / pre", "fixed task criterion", "40 / 100 observed", "Baseline only"],
          ["Practice / post", "unpractised task", "56 / 80; 100 assigned", "20 unknown"],
          ["Comparison / pre", "same construct", "45 / 100 observed", "Baseline only"],
          ["Comparison / post", "same construct", "54 / 90; 100 assigned", "10 unknown"]],
        notes: [t("A hypothetical 10 pp goal is not automatically met by a completer-only 15 pp contrast.",
          "不能用只看完成者的15 pp差分，自动宣称达到假设10 pp目标。"),
          t("✕ Pre/post improvement alone is not attributable AI benefit.", "✕ 前后提升不自动归因给AI。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Missing-outcome extremes span -3 to 27 percentage points", "缺失结果极端假设下，描述差分跨-3至27个百分点"),
        subtitle: t("Not a confidence interval or causal-effect interval.", "不是置信区间或因果效应区间。"),
        input: JSON.stringify({ practice: { assigned: 100, observedPost: 80, succeededPost: 56 },
          comparison: { assigned: 100, observedPost: 90, succeededPost: 54 } }, null, 2),
        transition: "descriptive arithmetic only",
        verifier: "Practice post share may be 56%..76%\nComparison post share may be 54%..64%\nPre shares are 40% and 45%\nLowest contrast = (56-40)-(64-45) = -3 pp\nHighest contrast = (76-40)-(54-45) = 27 pp\n<answer> learning gain remains unverified",
        notes: [t("Counts alone cannot establish randomization, comparable groups, paired change or measurement validity.",
          "总数不能证明随机、组间可比、同人变化或测量有效性。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("A single 15 pp headline hides a 30-point descriptive range", "单个15 pp标题，隐藏了30点描述性范围"),
        subtitle: t("All values are sealed synthetic counts, not actual learning outcomes.", "全部来自封存合成计数，不是真实学习结果。"),
        headers: ["METRIC", "OBSERVED ONLY", "POSSIBLE RANGE", "INTERPRETATION"],
        rows: [["Practice post", pct(evidence.practice.post.observedRate),
          `${pct(evidence.practice.post.knownSucceededShare)} .. ${pct(evidence.practice.post.possibleSucceededShare)}`, "20 unknown"],
        ["Comparison post", pct(evidence.comparison.post.observedRate),
          `${pct(evidence.comparison.post.knownSucceededShare)} .. ${pct(evidence.comparison.post.possibleSucceededShare)}`, "10 unknown"],
        ["Pre/post contrast", pp(evidence.completerOnlyContrast),
          `${pp(evidence.descriptiveBounds.lower)} .. ${pp(evidence.descriptiveBounds.upper)}`, "No causal claim"]],
        notes: [t("These are not WWC attrition thresholds or statistical uncertainty estimates.", "这不是WWC失访阈值或统计不确定性估计。")] },
      { eyebrow: "LATENCY", headline: t("Fast feedback is not a delayed transfer-task result", "反馈快，不等于延后任务迁移有效"),
        subtitle: t("Interaction, feedback readiness and learning outcomes have different clocks.", "对话、反馈就绪与学习结果使用不同时间口径。"),
        unmeasured: true, headers: ["LOAD", "ROLEPLAY AUDIO", "COACH FEEDBACK", "LEARNING"],
        rows: [["1 session", "not measured", "not measured", "not studied"],
          ["10 sessions", "not measured", "not measured", "not studied"],
          ["40 sessions", "not measured", "not measured", "not studied"]],
        notes: [t("No invented before/after study duration or speech P95.", "不编造研究随访周期或语音P95。")] },
      { eyebrow: "MY TAKE", headline: t("The pilot plans USD 13,400, not only USD 800 of voice", "试点计划USD 13,400，不只USD 800语音费"),
        subtitle: t("Includes comparison, independent review and learner opportunity cost.", "包含对照、独立审查与学员机会成本。"),
        good: [t("Fixed task and held-out scenarios", "固定目标与未练过场景"), t("Independent human review", "独立人工复核"),
          t("Missingness reported", "报告缺失结果"), t("Complete programme economics", "完整项目投入核算")],
        bad: [t("Engagement as learning proof", "练得久当学会"), t("Pronunciation score as job suitability", "发音分当任职适配"),
          t("Only completers reported", "只报结课者"), t("Automatic hiring or discipline", "自动招聘或处分")],
        readiness: "SYNTHETIC DEMO · actual learners 0\nPlanned cash 4600 + opportunity 8800 = USD 13400\nUSD 67 per assigned learner, not per improvement\nActual learning effect and contract TCO: null\nLicense: repository LICENSE",
        notes: [t("Independent L&D, privacy and procurement review are required before a real pilot.",
          "真实试点前需要独立学习发展、隐私与采购评审。")] },
    ],
  };
  await writeFile(new URL(`./training-transfer${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
