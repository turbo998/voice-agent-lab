import { writeFile } from "node:fs/promises";
import { showroomBudget, showroomInput } from "./showroom-degradation.mjs";

const result = showroomBudget(showroomInput);
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "showroom-voice-avatar-degradation", title: t("Keep the showroom conversation working without video", "数字人视频不可用，导购对话仍应继续"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, first_audio_latency_ms: null, input: showroomInput, result,
    sources_verified: "2026-12-22",
    sources: [
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to#azure-text-to-speech-avatar",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits",
      "https://docs.liveavatar.com/",
    ],
    cards: [
      { eyebrow: "HANDS-ON · RETAIL AVATAR", headline: t("60 conversations need not require 60 avatars", "60路导购对话不等于60路数字人"),
        subtitle: t("Conversation state and presentation capacity are separate.", "业务对话状态与展示容量分开。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["Customer choice", "Video readiness", "Explicit admission", "Audio / text fallback"] },
          { title: t("Peak snapshot", "峰值快照"), code: '{\n  "conversations": 60,\n  "avatar_requests": 30,\n  "ready_slots": 12\n}' },
          { title: t("Evidence", "证据"), lines: ["Model calls: 0", "Voice / video latency: null", "Audio fallbacks: 18"] },
        ], notes: [t("SYNTHETIC DEMO · Local budgeting and presentation decisions. No vendor capacity or hardware benchmark.",
          "SYNTHETIC DEMO · 本地预算与展示决策，不是厂商容量或硬件benchmark。")] },
      { eyebrow: "SCENARIO: VIDEO FAILURE", headline: t("18 peak requests continue without an admitted avatar", "峰值18个请求在没有数字人准入时继续服务"),
        subtitle: t("A planning snapshot, not an observed production failure rate.", "预算快照，不是实测生产故障率。"),
        quote: t("The avatar is frozen. Can the customer still finish product selection?", "数字人画面卡住了，客户还能继续选购吗？"),
        decisions: [
          { field: "Presentation", answer: t("Use healthy audio, then text", "优先健康语音，再退到文字"), evidence: "local readiness fixture", action: "Confirm" },
          { field: "Business state", answer: t("Keep the same authorized basket and quote", "保留同一获授权购物篮与报价"), evidence: "independent business system", action: "Confirm" },
          { field: "No usable channel", answer: t("Expose that assistance is required", "明确提示需要其他协助"), evidence: "no success-shaped fallback", action: "Send to a human" },
        ], notes: [t("No measured confidence. Changing presentation does not authorize or replay a purchase.",
          "无实测置信度。切换展示不授权、也不重放购买。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Selective video adds USD 914 to the voice-only plan", "选择性视频比纯语音预算增加USD 914"),
        subtitle: t("All rates and engagement counts are hypothetical.", "全部费率和参与数量均为假设。"),
        headers: ["SCENARIO", "QUESTION / TASK", "MODEL ANSWER / BUDGET", "ACTION"],
        rows: [["Voice only", "10,000 conversation min", `USD ${result.voiceOnlyTotal}`, "Evaluate baseline"],
          ["Selective avatar", "800 admitted sessions + setup", `USD ${result.selectiveAvatarTotal}`, "Validate acceptance"],
          ["Always avatar", "2,500 sessions + setup", `USD ${result.alwaysAvatarTotal}`, "Separate capacity plan"],
          ["Real conversion uplift?", "Business experiment", "not measured", "Do not infer"]],
        notes: [t("Presentation readiness gates are not model confidence thresholds.", "展示可用性门控不是模型置信度阈值。"),
          t("✕ A hidden or muted avatar is not proof of stopped billing.", "✕ 隐藏或静音不证明已停止计费。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("800 admissions budget 3,400 avatar minutes", "800次准入，预算数字人分钟3,400"),
        subtitle: t("Setup is billed in this illustrative contract.", "本例合同假定建立阶段也计费。"),
        input: JSON.stringify({ admitted: 800, conversation_min: 4, setup_billed_min: 0.25, avatar_only_rate: 0.20 }, null, 2),
        transition: "deterministic meter separation",
        verifier: "Avatar min = 800 * (4 + 0.25) = 3400\nVoice min = 2500 * 4 = 10000\nIncrement = 3400 * (0.20 + 0.01) + 200\n<answer> voice budget + USD 914\nCheck bundled voice/model fees before adding",
        notes: [t("The avatar rate here excludes speech intelligence. Do not copy this addition into a bundled FULL-mode quote.",
          "本例数字人费不含语音智能，不能把此加法照搬到捆绑FULL模式报价。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Video failure changes the presentation, not business authority", "视频故障改变展示，不改变业务授权"),
        subtitle: t("Local deterministic fixtures, not a model or network test.", "本地确定性样例，不是模型或网络实测。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Granted + healthy video/audio", "avatar", "video unavailable → voice", "not a score"],
          ["Audio unavailable", "voice", "text if ready", "not a score"],
          ["All channels unavailable", "text", "assistance-required", "not a score"]],
        notes: [t("Verify playback cancellation and state continuity against the actual integration.", "真实集成仍需验证播报取消与业务续接。")] },
      { eyebrow: "LATENCY", headline: t("Audio and visual readiness require separate measurements", "语音与画面可用性须分别测量"),
        subtitle: t("No video latency or lip-sync accuracy is measured.", "未测视频时延或唇音同步准确率。"),
        unmeasured: true, headers: ["PEAK CONVERSATIONS", "AVATAR REQUESTS", "AUDIO / VIDEO LATENCY", "STATUS"],
        rows: [[10, 5, "not measured", "Test"], [30, 15, "not measured", "Test"], [60, 30, "not measured", "Test"]],
        notes: [t("Connection rate, concurrent sessions and active playback are different constraints.",
          "建立速率、并发会话与有效播放是不同约束。")] },
      { eyebrow: "MY TAKE", headline: t("Make the face optional; keep service continuity explicit", "让面孔可选，让服务连续性明确"),
        subtitle: t("Do not infer sales uplift from a technical demo.", "不从技术演示推断销售提升。"),
        good: [t("Voice/text-first service baseline", "语音/文字服务基线"), t("Explicit video admission", "明确视频准入"),
          t("Same business context across modes", "跨展示保留业务上下文"), t("Actual session-close evidence", "实际关闭会话证据")],
        bad: [t("Video gates business completion", "视频阻塞业务完成"), t("Arbitrary TTS voice on every native model", "假设原生模型支持任意TTS声音"),
          t("Hidden video treated as free", "隐藏视频当免费"), t("Synthetic conversion-rate claims", "合成转化率宣传")],
        readiness: "SYNTHETIC DEMO · provider calls 0\nVoice/video/lip-sync and conversion: unmeasured\nSource: showroom-degradation.mjs + bilingual FAQ\nProduction quotas and prices: unverified\nLicense: repository LICENSE",
        notes: [t("Source check date is 2026-12-22, not a launch claim.", "来源核验日期2026-12-22，不是发布声明。")] },
    ],
  };
  await writeFile(new URL(`./showroom-degradation${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
