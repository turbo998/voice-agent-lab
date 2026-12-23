import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { mobileBudgetInput, mobileLifecycleCases, mobileVoicePlan, reviewMobileVoiceLifecycle } from "./mobile-lifecycle.mjs";

const cases = mobileLifecycleCases.map(item => ({ ...item, result: reviewMobileVoiceLifecycle(item.input) }));
const plans = [
  { id: "foreground-allocation", input: mobileBudgetInput },
  { id: "native-allocation", input: { ...mobileBudgetInput, appMaintenance: 500, deviceQa: 1200, supportAllocation: 300 } },
  { id: "confirmed-lower-billing", input: { ...mobileBudgetInput, cloudBilledMinutes: 10000 } },
  { id: "unconfirmed-billing", input: { ...mobileBudgetInput, usageReconciled: false } },
].map(item => ({ ...item, result: mobileVoicePlan(item.input) }));
const sourceInputSha256 = {};
for (const name of ["mobile-lifecycle.mjs", "mobile-lifecycle-controller.mjs", "mobile-lifecycle-page.json",
  "mobile-lifecycle-architecture.json"]) {
  const bytes = (await readFile(new URL(name, import.meta.url), "utf8")).replaceAll("\r\n", "\n");
  sourceInputSha256[name] = createHash("sha256").update(bytes).digest("hex");
}
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "mobile-voice-app-lifecycle", title: t("Switching apps is not ending a cloud voice session", "切换App，不等于结束云语音会话"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_device_trials: 0, first_audio_latency_ms: null,
    measured_background_continuity: null, sourceInputSha256, cases, plans, verified_date: "2026-12-23",
    sources: ["https://docs.livekit.io/transport/sdk-platforms/swift/",
      "https://developer.apple.com/documentation/xcode/configuring-background-execution-modes.md",
      "https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start",
      "https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API",
      "https://docs.retellai.com/deploy/native-web-call"],
    sdk_release_metadata: [
      { sdk: "LiveKit Swift", tag: "2.21.0", published_at: "2026-12-07T14:49:28Z" },
      { sdk: "LiveKit Android", tag: "v2.32.0", published_at: "2026-12-09T18:05:47Z" },
    ],
    cards: [
      { eyebrow: "HANDS-ON · MOBILE ENTERPRISE VOICE",
        headline: t("App visibility, media and business results are 3 different facts", "页面、媒体与业务结果，是3种不同事实"),
        subtitle: t("Select browser or native by the required complete lifecycle.", "按完整生命周期需求选网页或原生，不只看对话演示。"),
        columns: [
          { title: t("Choices", "选择"), lines: ["Browser / PWA", "iOS / Android native", "Cross-platform native", "Qualified bounded sessions"] },
          { title: t("Synthetic inputs", "合成输入"), code: '{"visibility":"hidden",\n"media":"live",\n"cloudSession":"open",\n"business":"pending"}' },
          { title: t("Evidence", "证据"), lines: ["Actual devices: 0", "Resume latency: null", "Power: unmeasured", "Provider calls: 0"] },
        ], notes: [t("SYNTHETIC DEMO · No background microphone, permission change or real cloud session.",
          "SYNTHETIC DEMO · 未开启后台麦克风、修改许可或创建真实云会话。")] },
      { eyebrow: "SCENARIO: SWITCH TO BUSINESS APP",
        headline: t("A live connection does not qualify a hidden foreground-only app", "连接仍live，也不让前台模式自动具备后台资格"),
        subtitle: t("User intent, OS lifecycle and product paths need independent review.", "用户意图、系统生命周期与产品路径分别核验。"),
        quote: t("The technician switches to the parts app. Can the assistant keep listening and place the order?",
          "工程师切到订件App后，助手能继续听并自动下单吗？"),
        decisions: [
          { field: "Capture", answer: t("Review the actual approved app/OS path", "核验实际获准App/OS路径"), evidence: "a granted flag alone is insufficient", action: "Confirm" },
          { field: "Business", answer: t("Reconcile pending operations, never replay automatically", "在途业务先核对，不自动重放"), evidence: "page return is not renewed identity", action: "Send to a human" },
          { field: "Billing", answer: t("Read final provider usage independently", "独立核对服务端最终用量"), evidence: "hidden/mute is not closure", action: "Confirm" },
        ], notes: [t("No actual device authorization or business action is performed by this planner.", "规划器不授予设备权限，也不执行业务。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("5 fixtures keep local stop, cloud closure and identity separate", "5个样例分开本地停止、云关闭与身份"),
        subtitle: t("Deterministic application review, not speech-model scoring.", "确定性应用评审，不是语音模型得分。"),
        headers: ["SCENARIO", "DECLARED CHANGE", "LOCAL REVIEW", "EXTERNAL ACTION"],
        rows: cases.map(item => [item.id, `${item.input.visibility} / ${item.input.userIntent}`,
          item.result.status, "none"]),
        notes: [t("✕ A hidden foreground-only route, unknown closure or expired identity never becomes automatic success.",
          "✕ 前台模式隐藏、关闭未知或身份过期，都不变成自动成功。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Current identity is required again when the task resumes", "业务恢复仍需当前身份，不靠页面返回续期"),
        subtitle: t("Keep the original business attempt, not a new order replay.", "保留原业务尝试，不把恢复连接变成重下单。"),
        input: JSON.stringify(cases[4].input, null, 2),
        transition: "deterministic review, no OS or model calls",
        verifier: "Visible app != renewed business identity\nLive media != completed original operation\nPending/unknown -> reconcile original result\n<answer> no capture start, business replay or cloud closure inferred",
        notes: [t("A native SDK and a permission declaration do not certify every device/OS combination.",
          "原生SDK与许可声明，不认证所有设备/OS组合。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("User stop halts the local plan while cloud closure stays unknown", "用户结束就停本地计划，云关闭仍可未知"),
        subtitle: t("Changing one UI state cannot settle the other ledgers.", "改变一个界面状态，不能结清其他账本。"),
        headers: ["QUESTION / ANSWER", "CONTINUE", "END REQUESTED", "CHANGE (PTS)"],
        rows: [["Local capture", "review only", cases[3].result.localCaptureRecommendation, "not a score"],
          ["Cloud closure confirmed", "false", String(cases[3].result.cloudClosureConfirmed), "not inferred"],
          ["Final usage confirmed", "false", String(cases[3].result.finalUsageConfirmed), "not inferred"],
          ["Business replay", "false", "false", "never automatic"]],
        notes: [t("These states are fixtures; actual device and service receipts are still required.", "这些是样例状态；真实设备和服务回执仍待验收。")] },
      { eyebrow: "LATENCY",
        headline: t("Background continuity and resume latency remain unmeasured", "后台延续与恢复时延，均未实测"),
        subtitle: t("Browser checks are not mobile hardware tests.", "浏览器静态检查，不是手机硬件验收。"),
        unmeasured: true, headers: ["CONDITION", "BROWSER/PWA", "NATIVE", "BUSINESS RESULT"],
        rows: [["App switch", "not measured", "not measured", "reconcile separately"],
          ["Screen lock / permission change", "not measured", "not measured", "not inferred"],
          ["1 / 10 / 40 sessions", "not measured", "not measured", "not inferred"]],
        notes: [t("No battery, reconnection-time or always-on guarantee is claimed.", "不承诺电池、固定恢复时间或always-on。")] },
      { eyebrow: "MY TAKE",
        headline: t("USD 1,960 is a hypothetical partial plan, not a mobile-platform winner", "USD 1,960是合成分项，不是手机平台排名"),
        subtitle: t("12,000 declared billed minutes; UI visibility never supplies that number.", "显式声明12,000计费分钟；该数字不来自页面可见性。"),
        good: [t("User-visible start/end", "用户可见开始/结束"), t("Exact OS/SDK qualification", "精确OS/SDK验收"),
          t("Separate business reconciliation", "业务结果独立核对"), t("Explicit billed minutes", "计费分钟显式输入")],
        bad: [t("Hidden means disconnected/free", "hidden当断开/免费"), t("Permission flag bypasses OS rules", "permission标志代替系统规则"),
          t("Return means authorized replay", "返回即授权重放"), t("Static UI passed means device qualified", "静态UI通过当设备合格")],
        readiness: "SYNTHETIC DEMO · all rates hypothetical\nCloud 12000 * 0.08 = 960; app allocations 1000\nSpecified 1960 USD; actual TCO null\nNo devices, microphone or provider calls\nSource: mobile-lifecycle.mjs + bilingual FAQ\nLicense: repository LICENSE; Azure art retains its terms",
        notes: [t("Unknown usage keeps the final plan null, even when some components are known.", "用量未知时，即使部分费用可列，最终计划仍为null。")] },
    ],
  };
  await writeFile(new URL(`./mobile-lifecycle${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
