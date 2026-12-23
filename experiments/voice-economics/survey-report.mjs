import { writeFile } from "node:fs/promises";
import { summarizeSurvey } from "./survey.mjs";

const contract = { questionRevision: "service-rating-v1", scale: "1-5" };
const plannedIds = Array.from({ length: 100 }, (_, i) => `synthetic-${i}`);
const ratings = [...Array(18).fill(5), ...Array(6).fill(4), ...Array(3).fill(3), ...Array(2).fill(2), 1];
const rows = plannedIds.map((id, i) => {
  const state = i < 30 ? "answered" : i < 40 ? "ambiguous" : i < 50 ? "abandoned" : i < 60 ? "declined" : "not_invited";
  return { id, questionRevision: contract.questionRevision, state, rating: i < 30 ? ratings[i] : null,
    customerConfirmed: i < 30 };
});
const summary = summarizeSurvey(contract, plannedIds, rows);
const budgetInput = { serviceMinutes: 10000, serviceMinutesPerCase: 5, invitationFraction: 0.6,
  extraMinutesPerInvitation: 0.5, surveyVoiceRate: 0.1, analysisRatePerCase: 0.005,
  ambiguousFractionOfInvitations: 0.1, humanMinutesPerReview: 0.5, humanRate: 0.5, fixed: 100 };
const b = budgetInput, cases = b.serviceMinutes / b.serviceMinutesPerCase;
const budget = { voice: cases * b.invitationFraction * b.extraMinutesPerInvitation * b.surveyVoiceRate,
  analysis: cases * b.analysisRatePerCase,
  review: cases * b.invitationFraction * b.ambiguousFractionOfInvitations * b.humanMinutesPerReview * b.humanRate,
  fixed: b.fixed };
budget.total = Object.values(budget).reduce((a, v) => a + v, 0);
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = { topic: "voice-survey-explicit-rating", title: t("An inferred positive sentiment is not a customer rating", "客户情绪Positive，不等于亲口打了满意分"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-24", provider_calls: 0, measured_customer_satisfaction: null,
    first_audio_latency_ms: null, contract, plannedIds, rows, summary, budgetInput, budget,
    sources: ["https://learn.microsoft.com/en-us/dynamics365/customer-voice/satisfaction-metrics",
      "https://docs.retellai.com/features/post-call-analysis-overview",
      "https://docs.retellai.com/features/post-call-analysis-consumption"],
    cards: [
      { eyebrow: "HANDS-ON · VOICE SURVEY", headline: t("80% top-two among 30 respondents does not describe 100 eligible cases", "30名答卷者80%选高分，不代表100个合格案件都满意"),
        subtitle: t("Keep invitation, response, explicit rating and inferred sentiment separate.", "邀请、回应、明确评分与推断情绪分别记录。"),
        columns: [{ title: t("Cohort", "队列"), lines: ["100 eligible", "60 invited", "30 confirmed ratings", "70 ratings unknown"] },
          { title: t("Question", "问题"), code: JSON.stringify(contract, null, 2) },
          { title: t("Output", "结果"), lines: ["Top-two: 24/30", `Mean: ${summary.respondentMean.toFixed(3)}/5`, "Real CSAT: null", "Provider calls: 0"] }],
        notes: [t("SYNTHETIC DEMO · All responses are constructed fixtures, not real survey results.", "SYNTHETIC DEMO · 全部为构造样例，不是真实客户调查。")] },
      { eyebrow: "SCENARIO: POST-SERVICE QUESTION", headline: t("Only a confirmed answer enters the explicit rating", "只有经确认的回答进入明确评分"),
        subtitle: t("Use neutral wording and allow refusal without affecting service.", "中性提问，允许拒绝且不影响服务。"),
        quote: t("Please rate this service from 1 to 5; you may skip the question.", "请为本次服务打1到5分；您也可以跳过。"),
        decisions: [{ field: "Clear confirmed five", answer: "rating=5", evidence: "synthetic customer confirmation", action: "Confirm" },
          { field: "Fine / ambiguous audio", answer: "rating=null", evidence: "not an explicit numeric rating", action: "Confirm" },
          { field: "Positive sentiment", answer: "Separate inferred field, not CSAT", evidence: "post-call model interpretation", action: "Send to a human" }],
        notes: [t("No model confidence or speech-recognition accuracy was measured.", "未测模型confidence或语音识别准确率。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Four nonresponse states remain outside the respondent mean", "四类非有效评分保留在完整分母中"),
        subtitle: t("Eligible counts and score denominators are not interchangeable.", "合格队列与评分分母不能互换。"),
        headers: ["SCENARIO", "COUNT", "RATING", "ACTION"],
        rows: [["Confirmed", "30", "1-5", "Score"],
          ["Ambiguous", "10", "null", "Clarify or missing"],
          ["Abandoned / declined", "20", "null", "Keep outcome"],
          ["Not invited", "40", "null", "Keep denominator"]],
        notes: [t("✕ Coding nonresponse as zero is invalid on this 1-5 scale.", "✕在1-5量表中把未回应记0是无效编码。"),
          t("The respondent top-two fraction is an explicit custom metric, not automatically the Customer Voice dashboard score.", "答卷者top-two比例是明确自定义指标，不自动等于Customer Voice仪表盘分数。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Call ended, analysis ready and customer answered are different events", "通话结束、分析就绪与客户作答是不同事件"),
        subtitle: t("Post-call extraction cannot create an answer that was never given.", "话后抽取不能创造客户没给过的回答。"),
        input: JSON.stringify({ questionRevision: contract.questionRevision, state: "ambiguous",
          rating: null, inferred_sentiment: "Positive" }, null, 2),
        transition: "deterministic survey ledger",
        verifier: "bind exact question and scale\nrequire confirmed integer 1..5 for answered\nkeep declined/abandoned/ambiguous/not_invited\nmissing records => unknown invitation metrics\n<answer> null is not zero; sentiment is not rating",
        notes: [t("The local code trusts an independently verified confirmation field; it does not authenticate a customer or infer audio truth.", "本地代码消费独立核验后的确认字段，不实现客户认证或音频真伪判断。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Unknown ratings allow a wide 24%–94% hypothetical range", "未知评分使完整队列的假设范围宽达24%–94%"),
        subtitle: t("A missing-outcome bound, not a confidence interval or estimated CSAT.", "缺失结果边界，不是置信区间或估计CSAT。"),
        headers: ["QUESTION / ANSWER", "KNOWN TOP-TWO", "UNKNOWN", "POSSIBLE SHARE"],
        rows: [["All missing low", "24", "70", "24/100 = 24%"],
          ["All missing high", "24", "70", "94/100 = 94%"],
          ["Respondents only", "24", "not included", "24/30 = 80%"]],
        notes: [t("These bounds assume every eligible case could receive the same question/scale; no representativeness claim is made.", "边界假定每个合格案件都可回答同一量表，不声称答卷具有代表性。")] },
      { eyebrow: "LATENCY", headline: t("Survey clarification and post-call analysis need separate clocks", "评分澄清与话后分析分别计时"),
        subtitle: t("No real voice or analysis latency has been measured.", "未测真实语音或分析时延。"),
        unmeasured: true, headers: ["PATH", "NEXT AUDIO", "ANALYSIS READY", "STATUS"],
        rows: [["Native spoken survey", "null", "null", "not_measured"],
          ["Cascaded / keypad-confirmed", "null", "null", "not_measured"],
          ["Managed post-call extraction", "not applicable", "null", "not_measured"]],
        notes: [t("Keep missing analysis fields pending; do not turn an ended call into a completed survey.", "分析字段缺失保留待定，不把通话结束当调查完成。")] },
      { eyebrow: "MY TAKE", headline: t(`USD ${budget.total} is an assumed survey add-on per 10,000 service minutes`, `每万服务分钟的调查增量成本假设USD${budget.total}`),
        subtitle: t("Voice USD60 + analysis USD10 + review USD30 + fixed USD100.", "语音USD60 + 分析USD10 + 人审USD30 + 固定USD100。"),
        good: [t("Neutral explicit questions", "中性明确问题"), t("Current opt-out respected", "尊重当前拒绝"), t("Versioned question and scale", "固定问题与量表"), t("Full denominators alongside scores", "分数并列完整分母")],
        bad: [t("Sentiment presented as customer rating", "情绪推断当客户评分"), t("Nonresponse coded zero", "未答记0"), t("Pressure for five stars", "诱导五星"), t("Unpermitted outbound retries", "无许可外呼追分")],
        readiness: "SYNTHETIC DEMO · no survey calls or customer records\nExplicit rating, inferred sentiment and task success are separate\nAdditional survey cost, not total contact-center TCO\nCode: survey.mjs; tests: survey.test.mjs\nLicense: repository LICENSE",
        notes: [t("Real survey representativeness, speech accuracy and customer satisfaction remain unmeasured.", "真实代表性、语音准确率和客户满意度均未测。")] },
    ] };
  await writeFile(new URL(`./survey${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
