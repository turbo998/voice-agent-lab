import { writeFile } from "node:fs/promises";
import { projectPracticeContext } from "./practice-context.mjs";

const fixture = { tenantId: "demo", id: "practice", learnerId: "learner", phase: "practice",
  publicBrief: "Synthetic renewal roleplay", publicTurns: [], rubric: "Private rubric",
  coachPrivateNotes: "Private notes", reviewAllowed: true, approvedFeedback: "Approved feedback" };
const roleplay = projectPracticeContext(fixture, { tenantId: "demo", sessionId: "practice",
  subjectId: "simulator", scopes: ["practice:simulate"] }, "roleplay");
const input = { trainingMinutes: 10000, minutesPerSession: 10, voiceRate: 0.1,
  reviewsPerSession: 1, reviewRate: 0.04, humanReviewFraction: 0.2, humanMinutesPerReview: 3,
  humanRate: 0.6, fixedCost: 250 };
const sessions = input.trainingMinutes / input.minutesPerSession;
const cost = { voice: input.trainingMinutes * input.voiceRate,
  coach: sessions * input.reviewsPerSession * input.reviewRate,
  human: sessions * input.humanReviewFraction * input.humanMinutesPerReview * input.humanRate,
  fixed: input.fixedCost };
cost.total = Object.values(cost).reduce((a, b) => a + b, 0);
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = { topic: "sales-practice-context-boundaries", title: t("Separate the roleplayer from the private coach", "销售对练：角色演员与私有教练分离"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-24", provider_calls: 0, first_audio_latency_ms: null,
    learning_gain: null, security_assurance: "projection example only, not a penetration test or complete authorization service",
    input, sessions, cost, projection: roleplay,
    sources: ["https://docs.livekit.io/agents/logic/agents-handoffs.md",
      "https://docs.pipecat.ai/pipecat/learn/multiple-llm-agents",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-agent-integration"],
    cards: [
      { eyebrow: "HANDS-ON · SALES PRACTICE", headline: t("Three contexts, not one model pretending to forget", "三个上下文，而非让一个模型假装忘记"),
        subtitle: t("Roleplay, private coaching and published learner feedback have different readers.", "角色对练、私有教练与学员反馈有不同读者。"),
        columns: [{ title: t("Boundaries", "边界"), lines: ["Roleplayer: public turns", "Coach: authorized review", "Learner: approved feedback", "No live CRM writes"] },
          { title: t("Input", "输入"), code: JSON.stringify({ phase: "practice", purpose: "roleplay", scope: "practice:simulate" }, null, 2) },
          { title: t("Evidence", "证据"), lines: ["Provider calls: 0", "Latency / gain: null", `${sessions} synthetic sessions`, `USD ${cost.total} budget`] }],
        notes: [t("SYNTHETIC DEMO · Local field projection and scenario economics, not provider security or teaching efficacy.", "SYNTHETIC DEMO · 本地字段投影与经济假设，不是供应商安全或教学效果实测。")] },
      { eyebrow: "SCENARIO: RENEWAL ROLEPLAY", headline: t("The simulated customer receives no private coach notes", "模拟客户不接收私有教练笔记"),
        subtitle: t("Construct a new permitted context before invoking a model.", "调用模型前构造获准上下文。"),
        quote: t("A learner practices renewal discovery while private feedback remains in a separate review workflow.", "学员练续约需求发现，私有反馈留在独立审阅流程。"),
        decisions: [{ field: "roleplayer", answer: Object.keys(roleplay).join(", "), evidence: "local projection output", action: "Confirm" },
          { field: "coach", answer: "Submitted phase + review permission + rubric", evidence: "server-verified scope contract", action: "Confirm" },
          { field: "learner", answer: "Own session + approved published feedback", evidence: "ownership and publication gate", action: "Confirm" }],
        notes: [t("Confidence is not measured. These are deterministic contract rules, not model probabilities.", "未测confidence；这些是确定性契约规则，不是模型概率。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Visibility gates reject scope, ownership and phase mismatches", "可见性门控拒绝scope、归属与阶段不匹配"),
        subtitle: t("Local projection checks; no hosted integration or adversarial model evaluation.", "本地投影检查，无托管集成或模型对抗评测。"),
        headers: ["SCENARIO", "QUESTION / TASK", "EXPECTED RESULT", "ACTION"],
        rows: [["Practice actor", "Receive rubric?", "No", "Exclude"],
          ["Simulation grant", "Switch purpose to coach?", "Denied ✕", "Reject"],
          ["Other learner/tenant", "Read feedback?", "Denied", "Reject"],
          ["Published feedback", "Read approved own feedback?", "Allowed", "Display"]],
        notes: [t("✕ Indicates an intentionally denied fixture, not an observed model leak.", "✕表示刻意拒绝的样例，不是实测模型泄露。"),
          t("Authentication, room subscriptions, logs, storage and tool backends need independent enforcement.", "认证、房间订阅、日志、存储与工具后端仍须独立执行权限。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("A handoff changes control; it does not mint authorization", "Handoff改变控制权，不签发授权"),
        subtitle: t("A new agent gets an explicitly projected context and minimal tool set.", "新Agent只接收明确投影的上下文与最小工具集。"),
        input: JSON.stringify({ trusted_grant: "server verified", purpose: "roleplay", phase: "practice", projected: Object.keys(roleplay) }, null, 2),
        transition: "server-side context projection",
        verifier: "verify tenant + session + subject + exact scope\nbind permitted purpose and session phase\nconstruct allowlisted fields, do not redact a whole object\nroute only intended audio to the learner\n<answer> approved feedback after publication",
        notes: [t("A model-supplied role string is never an access grant.", "模型传入的role字符串绝不是授权凭据。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Changing labels does not expand the granted purpose", "改标签不能扩大已授权用途"),
        subtitle: t("Contract perturbations, not measured jailbreak resistance.", "契约扰动，不是实测越狱抵抗力。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Same grant / roleplay → coach", "allowed actor", "denied review", "not a score"],
          ["Same learner / other tenant", "own view", "denied", "not a score"],
          ["Submitted / published", "feedback null", "approved only", "not a score"]],
        notes: [t("Separate model contexts reduce accidental sharing; they do not prove full data isolation.", "独立模型上下文减少误共享，不证明完整数据隔离。")] },
      { eyebrow: "LATENCY", headline: t("Private review can leave the live audio critical path", "私有复盘可以离开实时语音关键路径"),
        subtitle: t("This architectural separation is not a measured latency improvement.", "这是架构分离，不是时延改善实测。"),
        unmeasured: true, headers: ["PATH", "LIVE AUDIO", "REVIEW READY", "STATUS"],
        rows: [["Single-context roles", "null", "null", "not_measured"],
          ["Separate roleplayer + coach", "null", "null", "not_measured"],
          ["Managed training platform", "null", "null", "not_measured"]],
        notes: [t("Measure live playback and post-session review separately, with failures and coverage.", "分别测实时播放与话后复盘，保留失败与覆盖率。")] },
      { eyebrow: "MY TAKE", headline: t(`USD ${cost.total} supports 1,000 assumed ten-minute sessions`, `合成USD${cost.total}覆盖1,000次十分钟练习`),
        subtitle: t("Voice USD1,000 + model review USD40 + human review USD360 + fixed USD250.", "语音USD1,000 + 模型复盘USD40 + 人审USD360 + 固定USD250。"),
        good: [t("Practice-only tools", "仅练习工具"), t("Explicit feedback readers", "明确反馈读者"), t("Approved learner feedback", "已批准学员反馈"), t("Independent efficacy evaluation", "独立效果评估")],
        bad: [t("One prompt as privacy boundary", "用一段prompt当隐私边界"), t("Coach audio in learner room", "教练音频误进学员房间"), t("Real CRM writes during simulation", "练习直写真CRM"), t("Scores as employment decisions", "模型评分直接作人事决定")],
        readiness: "SYNTHETIC DEMO · projection code, not an auth server\nNo provider calls, privacy certification or measured learning gain\nRates are assumptions; telephony/storage/support excluded\nCode: practice-context.mjs; tests: practice-context.test.mjs\nLicense: repository LICENSE",
        notes: [t("Training feedback is not a validated hiring or performance-management instrument.", "练习反馈不是经过验证的招聘或绩效管理量表。")] },
    ] };
  await writeFile(new URL(`./practice${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
