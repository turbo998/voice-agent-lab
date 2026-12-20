import { writeFile } from "node:fs/promises";
import { evaluateRubric } from "./rubric.mjs";
const items = [
  { id: "accuracy", weight: 0.4, score: 1, evidence: "synthetic segment a" },
  { id: "discovery", weight: 0.35, score: 0.5, evidence: "synthetic segment b" },
  { id: "next_step", weight: 0.25, score: 0.75, evidence: "synthetic segment c" },
];
const complete = evaluateRubric(items);
const missing = evaluateRubric(items.map(x => x.id === "discovery" ? { ...x, score: null } : x));
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "sales-roleplay-evidence-rubric", title: t("Reviewable voice coaching", "可复核的语音对练教练"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null, inputs: items, complete, missing,
    budget: { minutes: 10000, sessions: 500, speechRate: 0.08, assessmentShare: 0.2,
      assessmentRate: 0.015, coachRatePerSession: 0.04, fixed: 300,
      reviewMinutesPerSession: 2, reviewRatePerMinute: 1, total: 2150 },
    cards: [
      {
        eyebrow: "HANDS-ON · VOICE COACHING", headline: t("Natural actors need independent evidence-based coaches", "自然角色需要独立证据教练"),
        subtitle: t("Training-only architecture, not automated employment decisions.", "只用于训练，不自动做人事决策。"),
        columns: [
          { title: t("Scenarios", "场景"), lines: ["Sales roleplay", "Mock-interview practice", "Language practice", "Fixed evidence rubric"] },
          { title: t("Input", "输入"), code: JSON.stringify({ rubric: "demo-v1", score: null, evidence: "pending" }, null, 2) },
          { title: t("Outputs", "输出"), lines: ["Model calls: 0", "Audio latency: null", "Missing evidence: null", "Coach review required"] },
        ], notes: [t("SYNTHETIC DEMO · Local fixture arithmetic, no learner data or inference hardware.",
          "SYNTHETIC DEMO · 本地合成算术，无真实学员或推理硬件。")],
      },
      {
        eyebrow: "SCENARIO: MISSING DISCOVERY", headline: t("Missing evidence cannot become a zero or partial average", "缺证据不能扣零分或算部分平均"),
        subtitle: t("The fixed synthetic score is 76.25%; removing evidence makes it null.", "固定合成分数76.25%；缺证据后总分为null。"),
        quote: t("The learner explained limits and a next step, but discovery evidence is missing.",
          "学员解释了限制与下一步，但需求澄清的证据缺失。"),
        decisions: [
          { field: "accuracy", answer: "1.0, synthetic input", evidence: "synthetic segment a", action: "Confirm" },
          { field: "discovery", answer: "null", evidence: "missing", action: "Send to a human" },
          { field: "overall", answer: String(missing.score), evidence: "no fabricated imputation", action: "Collect evidence" },
        ], notes: [t("Values are supplied synthetic rubric inputs, not model confidence or measured ability.",
          "这些数值是合成rubric输入，不是模型置信度或实测能力。")],
      },
      {
        eyebrow: "WHAT I TESTED", headline: t("Three predicate tests protect missing-evidence behavior", "三项谓词测试保护缺证据行为"),
        subtitle: t("Deterministic code tests, not provider model evaluation.", "确定性代码测试，不是供应商模型评测。"),
        headers: ["SCENARIO", "QUESTION / TASK", "RULE ANSWER", "ACTION"],
        rows: [["Complete fixture", "Score with all evidence?", "76.25%", "Coach review"],
          ["Missing discovery", "Impute or renormalize?", "score=null", "Collect evidence"],
          ["Reversed item order", "Same result?", "Yes", "Coach review"],
          ["Invalid/duplicate rubric", "Accept malformed data?", "Explicit error", "Correct input"]],
        notes: [t("✕ Missing evidence interpreted as zero is the regression this PoC rejects.",
          "✕ 将缺证据当零分是该PoC拒绝的回归。")],
      },
      {
        eyebrow: "UNDER THE HOOD", headline: t("A rubric score is evidence arithmetic, not a hiring verdict", "Rubric是证据算术，不是招聘裁决"),
        subtitle: t("Keep acting, coaching and business authority separate.", "角色、教练与业务权限分离。"),
        input: JSON.stringify(items, null, 2),
        transition: "deterministic verifier",
        verifier: "validate IDs, weights, score range\nrequire evidence for every required item\nmissing evidence => score=null\ncomplete => weighted arithmetic\n<answer> coach review required",
        notes: [t("Pronunciation feedback is a separate language-practice dimension, not personality or job suitability.",
          "发音反馈是独立语言训练维度，不代表人格或任职适配度。")],
      },
      {
        eyebrow: "ROBUSTNESS CHECK", headline: t("Code order is stable; semantic grading is still unmeasured", "代码顺序稳定；语义评分仍未实测"),
        subtitle: t("Do not confuse fixture determinism with model consistency.", "不把合成算术确定性当模型一致性。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Fixture item reversal", "76.25%", "76.25%", "0"],
          ["Same speech, different accent", "pending", "pending", "not measured"],
          ["Repeated LLM grading", "pending", "pending", "not measured"]],
        notes: [t("Zero refers only to reordered deterministic items. Human blind calibration remains required.",
          "零偏移仅针对确定性项目重排；仍需人工盲审校准。")],
      },
      {
        eyebrow: "LATENCY", headline: t("Async coaching leaves only the actor on the realtime path", "异步教练让实时路径只承担角色响应"),
        subtitle: t("Synthetic actor 500ms; full coach analysis 1000ms per turn.", "合成预算：角色500ms，完整教练分析每轮1000ms。"),
        primaryLabel: "Actor only", baselineLabel: "Actor + coach",
        rows: [{ label: "1 turn", primaryMs: 500, baselineMs: 1500 },
          { label: "2 turns", primaryMs: 1000, baselineMs: 3000 },
          { label: "3 turns", primaryMs: 1500, baselineMs: 4500 }],
        notes: [t("Deterministic latency budget, not provider first-audio, median or P95.",
          "确定性时间预算，不是供应商首字、中位数或P95。")],
      },
      {
        eyebrow: "MY TAKE", headline: t("Human review contributes USD 1,000 to the synthetic budget", "人工复核在合成预算中占 USD 1,000"),
        subtitle: t("The full 10,000-minute illustrative total is USD 2,150.", "10,000分钟完整示例总额为USD 2,150。"),
        good: [t("Sales practice with source citations", "有源引用的销售训练"), t("Separate actor and coach", "角色与教练分离"),
          t("Null for missing evidence", "缺证据留null"), t("Human review and appeals", "人工复核与申诉")],
        bad: [t("Automated hiring or discipline", "自动招聘或处分"), t("Accent/personality judgments", "口音/人格判断"),
          t("Random persona changes criteria", "随机角色改评分标准"), t("Claimed learning gains without trials", "无实验声称学习提升")],
        readiness: "SYNTHETIC DEMO · local predicate PoC\nNo provider calls; semantic calibration pending\n500 sessions × 20 practice minutes\nUSD 800 speech + 30 assessment + 20 coach\nUSD 300 fixed + 1,000 human review\nTotal USD 2,150; hypothetical prices\nLicense: repository LICENSE",
        notes: [t("Human costs, reruns and consent cannot be hidden behind an automatic-coach label.",
          "不能以自动教练之名隐藏人工成本、复跑和同意要求。")],
      },
    ],
  };
  await writeFile(new URL(`./coaching${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
