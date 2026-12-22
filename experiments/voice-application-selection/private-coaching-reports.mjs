import { writeFile } from "node:fs/promises";
import { coachingDeliveryInput, coachingDeliveryReview, supervisionComponentPlan, supervisionPlanInput } from "./private-coaching.mjs";

const deliveries = [
  coachingDeliveryInput,
  { ...coachingDeliveryInput, destination: "customer-audio", recipient: "current-customer", customerResponseReviewed: true },
  { ...coachingDeliveryInput, destination: "agent-only-audio" },
  { ...coachingDeliveryInput, sourceState: "paused" },
].map(input => ({ input, result: coachingDeliveryReview(input) }));
const budgets = [supervisionPlanInput, { ...supervisionPlanInput, aiActiveMinutes: 10000 },
  { ...supervisionPlanInput, takeoverUsageReconciled: false }]
  .map(input => ({ input, result: supervisionComponentPlan(input) }));
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "private-coaching-audiences", title: t("Internal advice is not customer speech", "内部建议，不等于客户可听的话"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_monitored_calls: 0, first_audio_latency_ms: null,
    deliveries, budgets, source_verification_date: "2026-12-23",
    sources: ["https://docs.retellai.com/features/live-monitoring", "https://www.retellai.com/pricing",
      "https://www.twilio.com/docs/voice/conference", "https://docs.livekit.io/frontends/build/media-data.md"],
    cards: [
      { eyebrow: "HANDS-ON · CONTACT-CENTER COPILOT", headline: t("Internal advice is not customer speech", "内部建议，不等于客户可听的话"),
        subtitle: t("Separate observation, private suggestions and customer-facing intervention.", "分开观测、私有建议与面向客户的干预。"),
        columns: [
          { title: t("Different actions", "不同动作"), lines: ["Listen / observe", "Agent desktop suggestion", "Qualified private coaching", "Reviewed customer speech", "Explicit takeover"] },
          { title: t("Synthetic review", "合成评审"), code: '{\n  "class": "internal-advice",\n  "recipient": "current-agent",\n  "destination": "desktop",\n  "actual_calls": 0\n}' },
          { title: t("Evidence", "证据"), lines: ["Actual monitored calls: 0", "Private audio: unqualified", "Productivity gain: null", "Contract TCO: null"] },
        ], notes: [t("SYNTHETIC DEMO · Authorized enterprise supervision only; no covert monitoring workflow.",
          "SYNTHETIC DEMO · 仅讨论获授权企业监督，不实施隐蔽监听。")] },
      { eyebrow: "SCENARIO: SUPERVISOR COACHING", headline: t("Text steering, voice coaching and takeover are 3 different controls", "文字引导、语音私教与接管是3种控制"),
        subtitle: t("Do not infer whisper support from a monitoring or context API.", "不从监控或上下文API推断支持语音whisper。"),
        quote: t("Can the supervisor advise the human agent without playing internal material to the customer?",
          "主管能否给人工坐席建议，而不把内部资料播放给客户？"),
        decisions: [
          { field: "Retell", answer: t("No voice whisper in checked docs; takeover is permanent", "核验文档不支持语音whisper；接管不可逆"), evidence: "text steering is not a private agent audio channel", action: "Confirm" },
          { field: "Twilio Conference", answer: t("Coaching targets one participant", "coaching针对指定参与者"), evidence: "qualify recipient binding and required notice", action: "Confirm" },
          { field: "Own copilot", answer: t("Separate private desktop delivery from customer output", "私有桌面投递与客户发声分开"), evidence: "data routing is not audio audience proof", action: "Send to a human" },
        ], notes: [t("Use organization-approved notice, call-level authority and audit; technical silence is not consent.",
          "按组织要求告知、逐通话授权与审计；技术上不提示不等于已获同意。")] },
      { eyebrow: "WHAT I TESTED", headline: t("A reviewed flag cannot turn internal advice into customer audio", "加了review标志，也不能把内部建议直接外放"),
        subtitle: t("The trusted application owns purpose, current scope and recipient binding.", "可信应用掌握用途、当前会话范围与接收者绑定。"),
        headers: ["FIXTURE", "PURPOSE / CHANNEL", "RESULT", "ACTION"],
        rows: deliveries.map((item, index) => [String(index + 1), `${item.input.messageClass} / ${item.input.destination}`,
          item.result.decision, item.result.blockers.join(", ") || "human review only"]),
        notes: [t("Flags are synthetic; no message, audio or call control was sent.", "标志为合成输入；没有发送消息、音频或呼叫控制。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Current call, epoch and audience need 3 explicit bindings", "当前通话、epoch与受众需要3项明确绑定"),
        subtitle: t("A source marked paused cannot masquerade as current realtime evidence.", "已暂停的来源不能冒充当前实时证据。"),
        input: JSON.stringify({ active_scope: "fixture-call-A", suggestion_scope: "fixture-call-A",
          epoch: "current", message_class: "internal-advice", destination: "agent-desktop" }, null, 2),
        transition: "deterministic delivery review, not vendor call control",
        verifier: "Verify trusted actor + notice policy\nMatch current conversation and epoch\nRequire live evidence for this realtime suggestion\nInternal advice -> current agent private channel only\n<answer> eligible for human review, never automatic send",
        notes: [t("Production classification/authority must not come from an LLM's self-label.", "生产用途分类与权限不能来自LLM自贴标签。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Retell takeover can stop the agent while pausing live transcription", "Retell接管会停Agent，也会暂停实时转写"),
        subtitle: t("Do not promise automatic AI resumption or continuous native monitoring evidence.", "不承诺自动恢复AI或原监测转写持续可用。"),
        headers: ["QUESTION / ANSWER", "BEFORE", "AFTER", "CHANGE (PTS)"],
        rows: [["AI agent", "active", "permanently stopped for call", "not a score"],
          ["Native live transcript", "streaming", "paused", "not live evidence"],
          ["Our realtime advice gate", "eligible with other checks", "hold if source paused", "explicit gap"],
          ["Caller telephony", "may bill", "may still bill", "not a free call"]],
        notes: [t("A separate post-takeover assistant needs its own qualified current data source.", "接管后的独立坐席助手必须另有合格实时数据来源。")] },
      { eyebrow: "LATENCY", headline: t("Advice usability, private-audio routing and takeover latency are unmeasured", "建议可用性、私有音频与接管时延均未测"),
        subtitle: t("Planner cases do not establish privacy isolation or actual product interoperability.", "规划样例不证明实际受众隔离或产品互操作。"),
        unmeasured: true, headers: ["CONDITION", "ADVICE", "PRIVATE AUDIO", "TAKEOVER"],
        rows: [["1 call", "not measured", "not tested", "not measured"],
          ["10 calls", "not measured", "not tested", "not measured"],
          ["40 calls", "not measured", "not tested", "not measured"]],
        notes: [t("Measure errors reaching the wrong audience and business outcomes, not only speed.", "验收误投受众与业务结果，不只测速度。")] },
      { eyebrow: "MY TAKE", headline: t("Free monitoring does not make human work or caller time free", "监督组件免费，不等于人力与电话时间免费"),
        subtitle: t("Declared components USD 2162; actual LLM/voice/full TCO unresolved.", "已声明分项USD 2162；实际LLM、音色与完整TCO未定。"),
        good: [t("Private suggestions stay private", "私有建议留在私有通道"), t("Explicit reviewed customer responses", "客户话术独立审查"),
          t("Call-level authority and notice", "逐通话授权与告知"), t("Separate AI/line/human ledgers", "AI、线路与人力分账")],
        bad: [t("Monitoring implies voice whisper", "能监控就当能whisper"), t("Takeover treated as reversible pause", "接管当可逆暂停"),
          t("Post-call scrubbing protects live raw text", "事后脱敏当实时原文已保护"), t("Retell free rate applied to every platform", "Retell免费组件套到所有平台")],
        readiness: "SYNTHETIC DEMO · actual calls 0\nRetell: infra 440 + original line 150 + number 2\nMonitor increment 0; assumed assist/staff/ops 1570\nSpecified 2162 USD, not complete TCO\nSource: private-coaching.mjs + bilingual FAQ\nLicense: repository LICENSE",
        notes: [t("Additional private assistance is a budget proposal, not proof it works from Retell's paused post-takeover transcript.",
          "额外私有助手只是预算提案，不证明能继续用Retell接管后暂停的转写运行。")] },
    ],
  };
  await writeFile(new URL(`./private-coaching${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
