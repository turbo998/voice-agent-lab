import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { qaCoverage, qaCoverageInput, qaReviewInput, qaReviewPlan } from "./qa-coverage.mjs";

const inputs = [qaCoverageInput,
  { ...qaCoverageInput, modelPassCalls: 140, modelFailCalls: 20 },
  { ...qaCoverageInput, completedCalls: 100, modelPassCalls: 90, modelFailCalls: 10 },
  { ...qaCoverageInput, humanReviewedCalls: 0, humanDisagreements: 0 }];
const cases = inputs.map(input => ({ input, result: qaCoverage(input) }));
const budgets = [qaReviewInput, { ...qaReviewInput, explicitRemainingCreditMinutes: 100 },
  { ...qaReviewInput, explicitRemainingCreditMinutes: null }, { ...qaReviewInput, usageFinal: false }]
  .map(input => ({ input, result: qaReviewPlan(input) }));
const hashes = {};
for (const name of ["qa-coverage.mjs", "qa-coverage-controller.mjs", "qa-coverage-page.json", "qa-coverage-architecture.json"]) {
  hashes[name] = createHash("sha256").update((await readFile(new URL(name, import.meta.url), "utf8"))
    .replaceAll("\r\n", "\n")).digest("hex");
}
const pct = value => value === null ? "null" : `${(value * 100).toFixed(1)}%`;
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-qa-coverage-review", title: t("A sampled pass rate is not population quality", "抽样通过率，不等于全体通话质量"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_calls_evaluated: 0, first_audio_latency_ms: null,
    real_evaluator_accuracy: null, sourceInputSha256: hashes, cases, budgets, verified_date: "2026-12-24",
    sources: ["https://docs.retellai.com/features/post-call-analysis-overview",
      "https://docs.retellai.com/features/post-call-analysis-consumption",
      "https://docs.retellai.com/ai-qa/overview", "https://docs.retellai.com/ai-qa/create-cohort",
      "https://docs.retellai.com/ai-qa/terminologies", "https://www.retellai.com/pricing"],
    cards: [
      { eyebrow: "HANDS-ON · CONTACT-CENTER QA",
        headline: t("Extraction, sampled QA and independent review are 3 different layers", "提取、抽样质检、独立复核是3层能力"),
        subtitle: t("Compare responsibilities before equating dashboard scores with business success.", "先比较责任，再讨论仪表盘分数与业务成功。"),
        columns: [
          { title: t("Choices", "选择"), lines: ["Transcript extraction", "Managed sampled AI QA", "Shared review pipeline", "Independent adjudication"] },
          { title: t("Synthetic cohort", "合成群体"), code: '{"population":2000,\n"eligible":1200,\n"selected":200,\n"outputs":180}' },
          { title: t("Evidence", "证据"), lines: ["Real calls: 0", "Evaluator accuracy: null", "True quality: null", "Compliance: not certified"] },
        ], notes: [t("SYNTHETIC DEMO · Arithmetic over supplied labels, not model inference or real employee/customer scoring.",
          "SYNTHETIC DEMO · 只计算输入标签，不推理或评分真实员工/客户。")] },
      { eyebrow: "SCENARIO: A HEALTHY-LOOKING DASHBOARD",
        headline: t(`${pct(cases[0].result.passShareAmongScored)} sample passes coexist with only 9% completed coverage`, `样本${pct(cases[0].result.passShareAmongScored)}通过，但总体完成覆盖仅9%`),
        subtitle: t("Keep every denominator visible.", "把每个分母写清楚。"),
        quote: t("150 of 180 scored calls passed. Are all 2,000 customer calls now qualified?", "180个有标签的通话中150通过，能否说2,000通都合格？"),
        decisions: [
          { field: "Selected", answer: t("20 selected calls still lack output", "20个选中通话仍无完成输出"), evidence: "200 selected, 180 completed", action: "Confirm" },
          { field: "Population", answer: t("1,820 have no completed evaluation", "1,820通没有完成评估"), evidence: "not imputed as pass or failure", action: "Send to a human" },
          { field: "Business result", answer: t("Read the system-of-record receipt separately", "另查业务系统原始回执"), evidence: "model pass is not a transaction receipt", action: "Confirm" },
        ], notes: [t("No random-sampling guarantee, causal conclusion or true global pass rate is inferred.", "不推导随机抽样保证、因果结论或真实全局通过率。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("Missing output and missing labels remain separate", "缺输出与缺标签，不能混成失败或通过"),
        subtitle: t("All rows are synthetic bookkeeping cases.", "全部行均为合成台账样例。"),
        headers: ["CASE", "COMPLETED / SELECTED", "PASS / SCORED", "POPULATION COVERAGE"],
        rows: cases.map((item, index) => [String(index + 1), `${item.input.completedCalls}/${item.input.selectedCalls}`,
          `${item.input.modelPassCalls}/${item.input.modelPassCalls + item.input.modelFailCalls}`, pct(item.result.populationCompletedCoverage)]),
        notes: [t("✕ Fewer completed calls can make the displayed pass fraction rise without improving service.", "✕ 完成样本变少，显示通过率也可能升高，不证明服务改善。"),
          t("Human-disagreement arithmetic is not real evaluator accuracy.", "人工分歧算术不是实际评估器准确率。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Call ended is not call analyzed", "通话结束，不等于分析完成"),
        subtitle: t("Extraction events and business receipts serve different contracts.", "提取事件与业务回执承担不同契约。"),
        input: JSON.stringify({ event: "call_ended", final_call_analysis: null, original_business_result: "pending" }, null, 2),
        transition: "documented workflow boundary; no webhook was received here",
        verifier: "Wait for analyzed output / query the exact call\nCheck field presence; absent is not success\nKeep selected/completed/scored denominators\nRead business outcome from its own ledger\n<answer> no automatic case closure or compliance label",
        notes: [t("Retell documents per-call calibration as an override, not future evaluator retraining.", "Retell逐通话校准是该通话覆盖，不是未来评估器重训。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("A 90% displayed pass fraction can accompany only 5% coverage", "显示90%通过时，总体覆盖也可能只有5%"),
        subtitle: t("This perturbation changes missingness, not real provider quality.", "扰动的是缺失结构，不是供应商真实质量。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "LESS COMPLETE", "CHANGE (PTS)"],
        rows: [["Completed outputs", "180", "100", "-80 outputs"],
          ["Pass among scored", pct(cases[0].result.passShareAmongScored), pct(cases[2].result.passShareAmongScored), "selection changes"],
          ["Population coverage", pct(cases[0].result.populationCompletedCoverage), pct(cases[2].result.populationCompletedCoverage), "-4 coverage pts"],
          ["True population quality", "null", "null", "not estimated"]],
        notes: [t("Do not certify a call population from a filtered, capped cohort without an appropriate study design.", "没有合适设计，不用经过过滤/封顶的群体认证全部通话。")] },
      { eyebrow: "LATENCY",
        headline: t("Post-call evaluation timing is not realtime first-audio latency", "通话后评估时长，不是实时首音延迟"),
        subtitle: t("No real speech, evaluation throughput or accuracy was measured.", "未测真实语音、质检吞吐或准确率。"),
        unmeasured: true, headers: ["SCOPE", "MANAGED QA", "OWN PIPELINE", "REALTIME AUDIO"],
        rows: [["1 / 10 / 40 active calls", "not measured", "not measured", "not measured"],
          ["Analysis completion", "not measured", "not measured", "different clock"],
          ["Human adjudication", "not studied", "not studied", "not first audio"]],
        notes: [t("Separate post-call queue objectives and interactive voice SLOs.", "异步质检队列目标与交互语音SLO分别验收。")] },
      { eyebrow: "MY TAKE",
        headline: t("USD 635 covers declared QA/review components, not complete voice TCO", "USD 635只含已声明质检/复核，不是整条语音TCO"),
        subtitle: t("Published QA minute fee plus hypothetical review/operations.", "公开QA分钟组件，加假设人工/运营。"),
        good: [t("Explicit sampled/complete denominators", "抽样/完成分母明确"), t("Independent business receipts", "业务回执独立"),
          t("Human review and appeal", "人工复核与申诉"), t("Known credit balance scope", "额度范围明确")],
        bad: [t("Missing output becomes pass", "缺输出当通过"), t("Automated reference called gold", "自动参考当人工金标准"),
          t("Single-call calibration called retraining", "单通校准当重训"), t("Sample QA certifies compliance", "抽样QA当合规认证")],
        readiness: "SYNTHETIC DEMO · actual calls/provider calls 0\nQA 900 * published 0.10 = 90 USD\nHypothetical review/operations/calibration 545\nDeclared QA plan 635; actual full TCO null\nSource: qa-coverage.mjs + bilingual FAQ\nLicense: repository LICENSE; Azure art retains its terms",
        notes: [t("Unknown remaining credit or final usage keeps the relevant total null.", "剩余额度或最终用量未知，相关合计保持null。")] },
    ],
  };
  await writeFile(new URL(`./qa-coverage${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
