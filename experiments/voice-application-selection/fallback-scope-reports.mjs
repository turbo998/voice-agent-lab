import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { fallbackBudgetInput, fallbackCases, fallbackReservePlan, fallbackReviewInput, reviewVoiceFallback } from "./fallback-scope.mjs";

const cases = fallbackCases.map(item => ({ ...item, result: reviewVoiceFallback(item.input) }));
const budgets = [
  fallbackBudgetInput,
  { ...fallbackBudgetInput, primaryBilledMinutes: 10000, fallbackBilledMinutes: 0, recoveryProbeRequests: 0 },
  { ...fallbackBudgetInput, fallbackMinuteRate: null },
].map(input => ({ input, result: fallbackReservePlan(input) }));
const hashes = {};
for (const name of ["fallback-scope.mjs", "fallback-scope-controller.mjs", "fallback-scope-page.json", "fallback-scope-architecture.json"]) {
  hashes[name] = createHash("sha256").update((await readFile(new URL(name, import.meta.url), "utf8"))
    .replaceAll("\r\n", "\n")).digest("hex");
}
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-fallback-scope", title: t("Model fallback is not complete service recovery", "模型fallback，不等于完整服务恢复"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_failover_trials: 0, first_audio_latency_ms: null,
    measured_availability: null, sourceInputSha256: hashes, cases, budgets, verified_date: "2026-12-24",
    sources: ["https://docs.livekit.io/agents/logic/fallback-strategies/",
      "https://docs.livekit.io/agents/models/realtime/", "https://docs.retellai.com/build/tts-fallback"],
    cards: [
      { eyebrow: "HANDS-ON · ENTERPRISE VOICE CONTINUITY",
        headline: t("TTS fallback, realtime swap and business recovery are 3 different scopes", "TTS备用、Realtime切换与业务恢复是3种范围"),
        subtitle: t("Qualify the mechanism, runtime and full enterprise route.", "核验机制、运行时与完整企业路线。"),
        columns: [
          { title: t("Mechanisms", "机制"), lines: ["LiveKit Inference TTS", "Plugin adapters", "Python realtime adapter", "Retell TTS fallback"] },
          { title: t("Fixture", "样例"), code: '{"runtime":"python",\n"mode":"turn-based",\n"business":"pending",\n"actual_swaps":0}' },
          { title: t("Unmeasured", "缺测"), lines: ["Recovery latency: null", "Availability: null", "Audio loss: untested", "Provider calls: 0"] },
        ], notes: [t("SYNTHETIC DEMO · No SDK switch, call, recovery probe or business retry executed.",
          "SYNTHETIC DEMO · 未执行SDK切换、呼叫、恢复探测或业务重试。")] },
      { eyebrow: "SCENARIO: A REALTIME MODEL FAILS",
        headline: t("The checked realtime adapter is Python-only and excludes full-duplex", "当前Realtime adapter仅Python，且不支持full-duplex"),
        subtitle: t("Do not inherit an API capability merely from a shared framework name.", "不因框架同名就继承API能力。"),
        quote: t("Can the same fallback plan serve GPT Realtime and every full-duplex API in Node.js?",
          "同一fallback方案能否在Node.js覆盖GPT Realtime与所有全双工API？"),
        decisions: [
          { field: "Runtime", answer: t("Qualify exact Python support", "核验精确Python支持"), evidence: "Node.js is not documented for this adapter", action: "Confirm" },
          { field: "Model type", answer: t("Turn-based is not full-duplex", "逐轮不等于full-duplex"), evidence: "the checked adapter excludes full-duplex", action: "Confirm" },
          { field: "Business", answer: t("Reconcile pending original operations", "核对原在途业务"), evidence: "context transfer grants no retry authority", action: "Send to a human" },
        ], notes: [t("These describe the checked adapter, not a universal prohibition on building other qualified designs.",
          "这是本轮所核adapter边界，不代表禁止另行设计合格方案。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("5 review fixtures preserve unsupported routes and unknown scope as blockers", "5个评审样例保留不支持路线与未知范围门禁"),
        subtitle: t("Application planning, not provider interoperability tests.", "应用规划，不是供应商互操作测试。"),
        headers: ["CASE", "RUNTIME / MODE", "REVIEW", "EXTERNAL ACTION"],
        rows: cases.map(item => [item.id, `${item.input.runtime} / ${item.input.realtimeMode}`, item.result.status, "none"]),
        notes: [t("✕ A technically available model does not qualify language, data scope, voice rights, tools or reserved capacity.",
          "✕ 模型可用，不代表语言、数据范围、音色权利、工具或预留容量已合格。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Partial speech can replay in one TTS path and end early in another", "部分语音在一条TTS路径可能重播，在另一条提前结束"),
        subtitle: t("LiveKit Inference and plugin adapters have different contracts.", "LiveKit Inference与插件adapter契约不同。"),
        input: JSON.stringify({ output: "audio-started", inference_tts: "whole turn may replay",
          plugin_tts: "no mid-utterance switch", pending_business: "not replayed" }, null, 2),
        transition: "documented mechanism distinction, not a live failure injection",
        verifier: "Already played audio cannot be recalled\nBackup voice/options/language need qualification\nLLM partial text/tool output has a default guard\n<answer> no seamless-audio or transaction-retry guarantee",
        notes: [t("Python/Node plugin TTS after-audio error handling also differs.", "Python/Node插件TTS的已出音错误处理也不同。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("Unknown backup processing scope blocks review even when the SDK can swap", "即使SDK能切，备用处理范围未知仍阻断评审"),
        subtitle: t("Additional enterprise gates are not automatically enforced by the SDK.", "额外企业门禁不会被SDK自动实现。"),
        headers: ["QUESTION / ANSWER", "DECLARED PASS", "UNKNOWN SCOPE", "CHANGE (PTS)"],
        rows: [["SDK mechanism", "supported fixture", "same fixture", "not a score"],
          ["Processing scope", "pass fixture", "unknown", "eligibility changes"],
          ["Enterprise review", cases[0].result.status, cases[3].result.status, "hold"],
          ["Original tool replay", "false", "false", "never automatic"]],
        notes: [t("Realtime context transfer can drop user audio during the switch; no lossless promise is made.",
          "Realtime切换期间用户音频可能丢弃；不承诺无损。")] },
      { eyebrow: "LATENCY",
        headline: t("A cooldown or recovery event is not a measured recovery SLO", "冷却参数或恢复事件，不是实测恢复SLO"),
        subtitle: t("No real availability, audio continuity or recovery time was measured.", "未测真实可用率、音频连续性或恢复时间。"),
        unmeasured: true, headers: ["FAILURE", "MODEL FALLBACK", "COMPLETE SERVICE", "BUSINESS"],
        rows: [["TTS API error", "not tested", "not tested", "reconcile separately"],
          ["Realtime model error", "not tested", "not tested", "not replayed"],
          ["1 / 10 / 40 calls", "not measured", "not measured", "not inferred"]],
        notes: [t("Ingress, identity, agent runtime, knowledge, tools and human exits remain separate availability concerns.",
          "接入、身份、Agent运行、知识、工具与人工出口仍是独立可用性责任。")] },
      { eyebrow: "MY TAKE",
        headline: t("USD 1,722 includes hypothetical recovery probes and reserve allocation", "USD 1,722包含假设探测与预留分摊"),
        subtitle: t("No-incident fixture still costs USD 1,700 under the declared reserve.", "声明预留不变时，无故障样例也为USD 1,700。"),
        good: [t("Exact supported mechanism", "精确受支持机制"), t("Prequalified backup list", "预先合格的备用清单"),
          t("Partial-output awareness", "明确部分输出"), t("Separate business/usage receipts", "业务/用量分别核对")],
        bad: [t("All Realtime APIs treated alike", "所有Realtime API混用"), t("TTS fallback called whole-service HA", "TTS备用当整服务高可用"),
          t("Probes priced free", "探测当免费"), t("Cloud retry replays business writes", "云重试重放业务写入")],
        readiness: "SYNTHETIC DEMO · all rates hypothetical\nPrimary 760 + backup 60 + probes 2 USD\nReserve 600 + operations 300 = 1722\nActual recovery/availability/full TCO: null\nSource: fallback-scope.mjs + bilingual FAQ\nLicense: repository LICENSE; Azure art retains its terms",
        notes: [t("Unknown prices/final usage keep the corresponding final plan null.", "价格或最终用量未知，相关最终计划保持null。")] },
    ],
  };
  await writeFile(new URL(`./fallback-scope${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
