import { writeFile } from "node:fs/promises";
import { captionAccessInput, captionAccessReview, captionBudgetInput, captionChannelBudget } from "./caption-access.mjs";

const textUsage = { ...captionBudgetInput, captionMinutes: 8000, textTurns: 2000, textOperationsAllocation: 50 };
const budgets = [captionBudgetInput, textUsage, { ...textUsage, voiceMinutes: 8000 },
  { ...textUsage, voiceMinutes: 8000, voiceUsageFinal: false }]
  .map(input => ({ input, result: captionChannelBudget(input) }));
const reviewInputs = [captionAccessInput,
  { ...captionAccessInput, requestedMode: "text", microphone: "denied", textPath: "depends-on-media" },
  { ...captionAccessInput, requestedMode: "text", microphone: "denied", playback: "blocked" },
  { ...captionAccessInput, captionCapability: "turn-final" }];
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-captions-text-access", title: t("Caption output is not independent text interaction", "字幕输出，不等于独立文本业务入口"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_users_tested: 0, first_audio_latency_ms: null,
    budgets, reviews: reviewInputs.map(input => ({ input, result: captionAccessReview(input) })),
    source_verification_date: "2026-12-23",
    sources: ["https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html",
      "https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html",
      "https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-realtime-transcription",
      "https://docs.retellai.com/deploy/web-call"],
    cards: [
      { eyebrow: "HANDS-ON · INCLUSIVE VOICE SERVICE", headline: t("Caption output is not independent text interaction", "字幕输出，不等于独立文本业务入口"),
        subtitle: t("User-selected modes need independent input, output and business continuity.", "用户选择的模式，需要独立输入、输出与业务连续性。"),
        columns: [
          { title: t("Different capabilities", "不同能力"), lines: ["Audio conversation", "Read-only captions", "Typed interaction", "Independent text workflow"] },
          { title: t("Synthetic review", "合成评审"), code: '{\n  "microphone": "denied",\n  "playback": "blocked",\n  "text_path": "independent",\n  "user_trials": 0\n}' },
          { title: t("Evidence", "证据"), lines: ["Caption accuracy: null", "Assistive trials: 0", "WCAG conformance: null", "No health inference"] },
        ], notes: [t("SYNTHETIC DEMO · No microphones, accessibility-user study or provider calls.", "SYNTHETIC DEMO · 未启动麦克风、用户研究或供应商调用。")] },
      { eyebrow: "SCENARIO: MICROPHONE DENIED", headline: t("Text service must start even when the audio path cannot", "音频无法启动时，文本路径也要独立验收"),
        subtitle: t("A transcript pane cannot accept the user's next request.", "只读转写栏不能代替用户下一条输入。"),
        quote: t("I do not want to use my microphone. Can I complete the same support task by typing?",
          "我不想使用麦克风，能否通过键盘完成同一项客服任务？"),
        decisions: [
          { field: "Transcript pane", answer: t("Output only; not a text input contract", "仅是输出，不是文本输入契约"), evidence: "do not invent unsupported SDK methods", action: "Confirm" },
          { field: "Independent text", answer: t("Check keyboard and backend business scope", "核验键盘流程与后台业务范围"), evidence: "microphone/autoplay cannot be a hidden prerequisite", action: "Confirm" },
          { field: "Mode choice", answer: t("Offer alternatives without silent switching", "提供替代选择，不静默切换"), evidence: "no inference of age, diagnosis or disability", action: "Confirm" },
        ], notes: [t("Readiness flags are fixtures, not a real accessibility audit.", "就绪标志是样例输入，不是实际无障碍审计。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Turn-final text and interim captions are different capabilities", "逐句结果与边说边出，不是同一能力"),
        subtitle: t("Qualify the exact model and API surface, not a generic streaming label.", "核验精确模型和API入口，不只看“流式”标签。"),
        headers: ["PATH", "TEXT OUTPUT", "TYPED INPUT", "BOUNDARY"],
        rows: [["Voice Live mai-transcribe-2", "after audio turn submission", "not a chat model", "exact transcription surface"],
          ["Voice Live streaming candidates", "specified interim text", "not automatically chat", "preview/region vary"],
          ["Retell live transcript", "can revise", "separate capability", "not exact speaking boundaries"],
          ["Independent text service", "qualified app response", "explicitly supported", "keyboard/business acceptance"]],
        notes: [t("Partial text alone does not establish synchronized captions, speaker identity or conformance.",
          "存在中间文本，不证明字幕同步、身份或合规。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Display text, user confirmation and business outcomes form 3 streams", "显示文本、用户确认、业务结果分成3条流"),
        subtitle: t("Automatic transcript updates cannot silently authorize account changes.", "自动转写更新不能静默授权账户修改。"),
        input: JSON.stringify({ requested_mode: "voice-with-captions", required_text: "interim",
          available_text: "turn-final", independent_text: "fixture-ready" }, null, 2),
        transition: "deterministic modality review, not a conformance checker",
        verifier: "Turn-final output cannot satisfy interim requirement\nOffer independent text choice if qualified\nPreserve current business context and authorization\nKeep captions separate from confirmed task/result\n<answer> no automatic modality switch or transaction",
        notes: [t("No automatic speech-based health or disability profiling.", "不根据声音自动推断健康状况或残障。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Choosing text does not automatically zero the voice ledger", "只点文本，不会把语音账本自动归零"),
        subtitle: t("All rates are hypothetical; use the actual reconciled billing scope.", "全部费率是假设，须使用实际核对的计费范围。"),
        headers: ["QUESTION / ANSWER", "VOICE RETAINED", "LOWER USAGE CONFIRMED", "CHANGE (PTS)"],
        rows: [["Declared voice minutes", "10000", "8000", "not inferred from UI"],
          ["Text turns", "2000", "2000", "not minutes"],
          ["Specified plan", "USD 1334", "USD 1134", "hypothetical"],
          ["Unconfirmed voice usage", "final plan null", "only settled scope usable", "never zero"]],
        notes: [t("Stop local capture, playback and server sessions as separate controls.", "本地采集、播放与服务端会话分别控制。")] },
      { eyebrow: "LATENCY", headline: t("Caption latency, accuracy and assistive-technology usability are unmeasured", "字幕延迟、准确率与辅助技术体验均未测"),
        subtitle: t("Automated routing tests do not establish accessibility conformance.", "自动路由测试不能证明无障碍合格。"),
        unmeasured: true, headers: ["CONDITION", "FIRST CAPTION", "FINAL TEXT", "TASK USABILITY"],
        rows: [["Quiet input", "not measured", "not measured", "not studied"],
          ["Corrections / numbers", "not measured", "not measured", "not studied"],
          ["Keyboard / screen reader", "not applicable timing claim", "not studied", "not studied"]],
        notes: [t("WCAG criterion scope depends on the actual content/interaction; no blanket legal certification.",
          "WCAG条款范围取决于实际内容/交互，不作笼统法律认证。")] },
      { eyebrow: "MY TAKE", headline: t("USD 1,134 is a synthetic plan, not an accessibility-qualified quote", "USD 1,134是合成计划，不是无障碍合格报价"),
        subtitle: t("Provider caption contracts and whole-task accessibility still need acceptance.", "供应商字幕契约与完整任务可用性仍需验收。"),
        good: [t("User-controlled modes", "用户控制模式"), t("Independent keyboard text workflow", "独立键盘文本流程"),
          t("Clear partial/final/status changes", "中间、最终与状态变化明确"), t("Qualified billing and data boundaries", "计费与数据边界独立核验")],
        bad: [t("Captions equal typed interaction", "字幕当文本办理"), t("Streaming API guarantees interim text", "流式接口当必有中间字幕"),
          t("Unit tests certify WCAG", "单元测试当WCAG认证"), t("Automatic disability profiling", "自动推断残障并打标签")],
        readiness: "SYNTHETIC DEMO · all rates hypothetical\nVoice+captions 1300; text with retained voice 1334\nConfirmed reduced voice fixture 1134 USD\nUsers/assistive trials/provider calls: 0\nSource: caption-access.mjs + bilingual FAQ\nLicense: repository LICENSE",
        notes: [t("Independent text still requires appropriate business authority and explicit user confirmation.",
          "独立文本仍需适当业务权限与用户明确确认。")] },
    ],
  };
  await writeFile(new URL(`./caption-access${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
