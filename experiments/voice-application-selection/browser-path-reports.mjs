import { writeFile } from "node:fs/promises";
import { browserControlInput, browserControlReview, browserHostingInput, browserHostingPlan } from "./browser-path.mjs";

const infrastructure = ["provider-direct", "app-media-relay"].map(route => browserHostingPlan(browserHostingInput, route));
const controls = [
  browserControlInput,
  { ...browserControlInput, transcript: "lost" },
  { ...browserControlInput, transcript: "lost", transcriptRequired: false },
  { ...browserControlInput, trustedControl: "lost" },
].map(input => ({ input, result: browserControlReview(input) }));
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "browser-media-control-paths", title: t("Session proxy is not media proxy", "会话代理不等于媒体代理"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, first_audio_latency_ms: null, infrastructure, controls,
    source_verification_date: "2026-12-23",
    sdk_metadata_snapshot: { package: "retell-client-js-sdk", repository_pin: "3.0.2",
      pinned_index_blob: "a6f99620931d7a4be4f900c1e72ed95825178f2e",
      exports_inspected: ["RetellClient", "legacy RetellWebClient"],
      latest_release_at_check: "v3.0.5", latest_release_published_at: "2026-12-09T04:29:43Z",
      runtime_call_integration_tested: false },
    sources: ["https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio-webrtc",
      "https://docs.retellai.com/deploy/web-call", "https://docs.livekit.io/frontends/build/sessions/",
      "https://docs.livekit.io/frontends/build/authentication.md", "https://docs.pipecat.ai/client/get-started/quickstart",
      "https://github.com/RetellAI/retell-client-js-sdk/releases/tag/v3.0.5"],
    cards: [
      { eyebrow: "HANDS-ON · BROWSER VOICE", headline: t("Session proxy is not media proxy", "会话代理，不等于媒体代理"),
        subtitle: t("Assign media, control and observation to explicit owners.", "明确媒体、控制和观测分别由谁负责。"),
        columns: [
          { title: t("Choices", "选择"), lines: ["Provider-direct media", "Session broker + sideband", "Own media relay", "Managed browser SDK"] },
          { title: t("Synthetic workload", "合成工作负载"), code: '{\n  "cloud_min": 10000,\n  "planned_peak": 40,\n  "actual_calls": 0,\n  "measured_latency": null\n}' },
          { title: t("Contract check", "契约核对"), lines: ["Repo SDK: 3.0.2", "Both client exports present", "Latest at check: v3.0.5", "No automatic upgrade"] },
        ], notes: [t("SYNTHETIC DEMO · Metadata inspection is not live call compatibility or measured performance.",
          "SYNTHETIC DEMO · 元数据核对不是实际通话兼容性或性能实测。")] },
      { eyebrow: "SCENARIO: AUDIO LIVE, OBSERVER LOST", headline: t("Live audio can coexist with an unavailable transcript", "音频live，转写仍可能不可用"),
        subtitle: t("Do not paint all required paths green from one audio callback.", "不能用一个音频回调把全部必需链路标绿。"),
        quote: t("The customer still hears the agent. Does that prove our required evidence path works?", "客户还能听见Agent，是否证明必需的证据通道也正常？"),
        decisions: [
          { field: "Media", answer: t("Keep the observed live state", "保留已观测的live状态"), evidence: "do not invent audio failure", action: "Confirm" },
          { field: "Transcript", answer: t("Keep lost/unknown explicit", "丢失或未知明确显示"), evidence: "no implicit success from audio", action: "Confirm" },
          { field: "Controlled business", answer: t("Apply the declared required-channel policy", "应用已声明的必需通道策略"), evidence: "synthetic review rule, not vendor auto-behavior", action: "Send to a human" },
        ], notes: [t("Retell documents optional transcript connection loss while audio continues; no provider call was made here.",
          "Retell文档描述可选转写连接失败但音频继续；本轮未发起实际通话。")] },
      { eyebrow: "WHAT I TESTED", headline: t("4 frontend choices assign media responsibility differently", "4种前端接入，媒体责任不相同"),
        subtitle: t("A browser SDK or setup proxy does not identify the whole media path.", "浏览器SDK或建连代理，都不能代表整条媒体路径。"),
        headers: ["PATH", "MEDIA OWNER", "CONTROL", "QUALIFICATION"],
        rows: [
          ["Azure token flow", "Browser ↔ Azure", "Backend token / business", "exact Realtime API"],
          ["Azure session proxy", "Still browser ↔ Azure", "Setup + sideband", "not own audio relay"],
          ["LiveKit / Pipecat", "Room/transport + agent/bot", "Dispatch / own business", "actual deployment"],
          ["Retell Web SDK", "Managed call runtime", "SDK + business backend", "exact SDK and options"],
        ], notes: [t("This is an architecture matrix, not a measured model scorecard.", "这是架构矩阵，不是模型实测评分表。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Media, trusted control and observation form 3 separate paths", "媒体、可信控制、观测分成3条链"),
        subtitle: t("The fixture tests a declared application policy, not provider enforcement.", "样例测试应用声明的策略，不冒称供应商自动执行。"),
        input: JSON.stringify(controls[1].input, null, 2),
        transition: "deterministic application review policy",
        verifier: "Audio live: true\nRequired transcript: lost\nTrusted control: ready\nBusiness identity: verified fixture\n<answer> hold-controlled-business-review\nNo tool action, token issuance or network request",
        notes: [t("Business identity is a fixture status, not inferred from a public SDK key or client metadata.",
          "身份是样例输入状态，不从SDK公钥或客户端metadata推断。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Optional observation loss remains visible instead of becoming success", "可选观测丢失，也不能伪装成完整正常"),
        subtitle: t("Required-policy perturbation is not a model robustness score.", "改变必需策略不是模型鲁棒性得分。"),
        headers: ["QUESTION / ANSWER", "REQUIRED", "OPTIONAL", "CHANGE (PTS)"],
        rows: [["Audio", "live", "live", "no score"], ["Transcript", "lost", "lost", "never imputed"],
          ["Control review", "hold", "eligible for human review", "policy changes"],
          ["Observation warning", "visible", "visible", "not suppressed"]],
        notes: [t("Lost trusted control still blocks the example even with a healthy transcript.", "即使转写正常，可信控制丢失仍阻断本例评审。")] },
      { eyebrow: "LATENCY", headline: t("Without end-to-end measurements, no path is proven faster", "没有端到端测量，就不能证明哪条更快"),
        subtitle: t("Do not add component P95s or infer capacity from monthly minutes.", "不相加组件P95，也不从月度分钟推峰值容量。"),
        unmeasured: true, headers: ["LOAD", "DIRECT PATH", "OWN RELAY", "BUSINESS COMPLETION"],
        rows: [["1 session", "not measured", "not measured", "not measured"],
          ["10 sessions", "not measured", "not measured", "not measured"],
          ["40 planned sessions", "not measured", "not measured", "not measured"]],
        notes: [t("40 is a planning input, not a qualified relay capacity.", "40只是规划输入，不是已验收的中转容量。")] },
      { eyebrow: "MY TAKE", headline: t("USD 351.60 is only a hypothetical own-relay increment", "USD 351.60只是自有中转的假设增量"),
        subtitle: t("Declared infrastructure: 530.16 direct versus 881.76 relay; full TCO null.",
          "已声明基础设施：直连530.16、中转881.76；完整TCO为null。"),
        good: [t("Exact model/API and SDK contract", "精确模型/API与SDK契约"), t("Backend-owned business authority", "后端掌握业务授权"),
          t("Separate required-path health", "必需链路独立健康状态"), t("Measured media-owner workload", "按媒体责任核对实际工作量")],
        bad: [t("Session proxy called audio relay", "会话代理说成音频中转"), t("Live audio proves evidence complete", "音频live当证据完整"),
          t("Development token service in production", "开发token服务直接上生产"), t("Hypothetical rates called cloud prices", "假设单价冒充云价")],
        readiness: "SYNTHETIC DEMO · all infra rates hypothetical\nDirect: 530.16; own relay: 881.76 USD\nModel/platform quotes and full TCO: null\nNo live SDK/media/latency tests\nSource: browser-path.mjs + bilingual FAQ\nLicense: repository LICENSE",
        notes: [t("Use a relay for a justified media-processing need, not a presumed control requirement.",
          "仅因明确媒体处理需求选择中转，不把它当控制后端的当然前提。")] },
    ],
  };
  await writeFile(new URL(`./browser-path${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
