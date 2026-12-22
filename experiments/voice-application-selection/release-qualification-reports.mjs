import { writeFile } from "node:fs/promises";
import { duplexComponentBudget, releaseFixtures, releaseInput, releaseQualification } from "./release-qualification.mjs";

const result = duplexComponentBudget(releaseInput);
const noStandby = duplexComponentBudget({ ...releaseInput,
  audioOnlySeconds: releaseInput.audioOnlySeconds + releaseInput.standbySeconds, standbySeconds: 0 });
const decisions = releaseFixtures.map(fixture => ({ id: fixture.id, ...releaseQualification(fixture) }));
const illustrativeNonModelAllocations = { media: 120, operations: 500, humanReview: 200, fallbackReserve: 300 };
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-model-version-release-qualification", title: t("Version pinning is not permanent production qualification", "固定版本不等于永久通过生产验收"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, first_audio_latency_ms: null, input: releaseInput, result, noStandby, fixtures: releaseFixtures, decisions,
    illustrativeNonModelAllocations,
    planningRunTotal: result.modelComponentSubtotal === null ? null
      : result.modelComponentSubtotal + Object.values(illustrativeNonModelAllocations).reduce((sum, value) => sum + value, 0),
    firstMonthProjectTco: null,
    source_verification_date: "2026-12-23",
    sources: ["https://developers.deepgram.com/docs/flux/model-versions",
      "https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/working-with-models",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-gpt-live",
      "https://aistudio.google.com/docs/models/gemini-live-duplex-1"],
    cards: [
      { eyebrow: "HANDS-ON · VOICE RELEASE", headline: t("An unchanged alias can serve a different model version", "别名不改，实际服务版本也可能变"),
        subtitle: t("Pin the complete candidate and requalify business behavior.", "固定完整候选配置，重新验收业务行为。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["Model + API + endpoint", "Language / voice / rights", "Tools + playback", "Rollback + usage"] },
          { title: t("Candidate", "候选"), code: '{\n  "candidate": "fixture-A",\n  "served_version": "fixture-version-A",\n  "provider_calls": 0\n}' },
          { title: t("Evidence", "证据"), lines: ["4 local gate fixtures", "No provider benchmark", "Latency / quality: null"] },
        ], notes: [t("SYNTHETIC DEMO · Local preflight logic. Published Gemini component prices are cited, not measured usage.",
          "SYNTHETIC DEMO · 本地预检逻辑。Gemini组件单价有官方来源，但usage并非实测。")] },
      { eyebrow: "SCENARIO: ALIAS CHANGE", headline: t("Evidence for candidate A cannot approve candidate B", "候选A的证据不能批准候选B"),
        subtitle: t("This checks evidence binding, not model accuracy.", "这里只核对证据绑定，不测模型准确率。"),
        quote: t("The endpoint still connects. Can we reuse last month's sign-off?", "端点还能连通，可以沿用上个月验收吗？"),
        decisions: [
          { field: "Served version", answer: t("Record the resolved version/build where exposed", "记录可获得的实际版本/构建"), evidence: "provider-defined runtime metadata", action: "Confirm" },
          { field: "Evidence", answer: t("Bind it to the full candidate", "绑定完整候选配置"), evidence: "local stale-evidence fixture", action: "Confirm" },
          { field: "Release", answer: t("Require independent human release approval", "仍须独立人工发布批准"), evidence: "preflight does not change production", action: "Send to a human" },
        ], notes: [t("No model confidence. A connected socket is not a qualified business service.", "没有模型置信度。能连接不等于业务服务已验收。")] },
      { eyebrow: "WHAT I TESTED", headline: t("3 of 4 local fixtures are blocked; none changes production", "4个本地样例拦下3个，均不修改生产"),
        subtitle: t("Deterministic preflight fixtures, not a model pass rate.", "确定性预检样例，不是模型通过率。"),
        headers: ["SCENARIO", "QUESTION / TASK", "MODEL ANSWER / PREFLIGHT", "ACTION"],
        rows: decisions.map(d => [d.id, "candidate-specific evidence", d.decision, d.blockers.join(", ") || "Human review"]),
        notes: [t("Every required status must be explicit; unknown is not a pass.", "所有必需状态都须明确；未知不算通过。"),
          t("✕ The negative fixtures are intentional policy cases, not measured model misses.", "✕ 反例是设计的策略样例，不是实测模型失误。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("10,000 planned minutes produce USD 870.58 in model components", "10,000预算分钟产生USD 870.58模型组件费"),
        subtitle: t("Official component rates × synthetic usage; full customer TCO is null.", "官方组件费率×合成usage；完整客户TCO仍为null。"),
        input: JSON.stringify({ audio_only_min: 6750, audio_video_min: 2250, observed_standby_min: 1000,
          uncached_input_tokens: 2000000, cached_input_tokens: 1000000, output_tokens: 500000 }, null, 2),
        transition: "documented component meter",
        verifier: "Session = 6750*0.09 + 2250*0.105 + 1000*0.02\n        = USD 863.75\nThinking = 2*1.50 + 1*0.075 + 0.5*7.50\n         = USD 6.825\n<answer> model components USD 870.575",
        notes: [t("Exact model/API and supported WebRTC standby only; do not infer standby from client mute.",
          "仅适用精确模型/API及受支持的WebRTC standby；不能从客户端静音推断。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("No standby adds USD 70 for these 1,000 minutes", "这1,000分钟不进standby，组件费增加USD 70"),
        subtitle: t("Billing sensitivity; no interaction or quality improvement is claimed.", "计费敏感性，不主张交互或质量提升。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Confirmed standby", "1,000 min", "0 min", "-1,000 min"],
          ["Model component subtotal", result.modelComponentSubtotal.toFixed(3), noStandby.modelComponentSubtotal.toFixed(3), "+USD 70"],
          ["New version quality", "not measured", "not measured", "not measured"]],
        notes: [t("Missing thinking usage makes the component subtotal null rather than free.", "缺少thinking usage时组件总价为null，不算免费。")] },
      { eyebrow: "LATENCY", headline: t("A documented capability is not a measured application SLA", "文档有能力，不等于应用SLA已实测"),
        subtitle: t("Test exact model, API, voice, language and tool path.", "验收精确模型、API、声音、语言与工具路径。"),
        unmeasured: true, headers: ["LOAD", "CANDIDATE", "CURRENT", "TIMING"],
        rows: [["1 concurrent session", "not measured", "not measured", "PoC"],
          ["10 concurrent sessions", "not measured", "not measured", "PoC"],
          ["40 concurrent sessions", "not measured", "not measured", "PoC"]],
        notes: [t("Page fingerprints are not runtime model-build evidence.", "页面指纹不是运行时模型构建证据。")] },
      { eyebrow: "MY TAKE", headline: t("Pin evidence; plan retirement and rollback separately", "绑定证据，另做退役与回滚计划"),
        subtitle: t("Version names, defaults, builds and API surfaces differ.", "版本名、默认值、构建与API表面不同。"),
        good: [t("Exact endpoint eligibility", "精确端点资格"), t("Observed model metadata", "实际模型元数据"),
          t("Business outcome acceptance", "业务结果验收"), t("Still-supported rollback target", "仍受支持的回滚目标")],
        bad: [t("Alias means latest everywhere", "别名等于全球最新"), t("Pinned means immutable forever", "pin等于永久不变"),
          t("Preview sold as production SLA", "预览当生产SLA"), t("Green preflight as deployment approval", "预检通过当发布批准")],
        readiness: "SYNTHETIC DEMO · provider calls 0\nNo deployment, model or production settings changed\nPublished Gemini rates checked 2026-12-23\nSources and exact scope in bilingual FAQ\nLicense: repository LICENSE",
        notes: [t("Full quotes, production audio and release approval remain pending.", "完整报价、生产音频与发布批准仍待取得。")] },
    ],
  };
  await writeFile(new URL(`./release-qualification${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
