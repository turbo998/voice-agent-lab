import { writeFile } from "node:fs/promises";
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "voice-avatar-quote-consistency", title: t("Voice/avatar quote consistency", "语音数字人报价一致性"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null,
    cost: { connectedMinutes: 10000, activeShare: 0.4, speechModelRate: 0.08,
      videoRate: 0.12, platformRate: 0.01, fixed: 300,
      activeVideoTotal: 1680, connectedVideoTotal: 2400, voiceOnlyTotal: 1200,
      currency: "USD", provenance: "synthetic" },
    cards: [
      {
        eyebrow: "HANDS-ON · VOICE + AVATAR", headline: t("One snapshot must drive speech, card and checkout", "同一快照驱动口播、卡片和结算"),
        subtitle: t("Architecture acceptance, not a model ranking.", "架构验收，不是模型排行榜。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["quote_id", "region / currency", "eligibility / expiry", "turn version"] },
          { title: t("Input", "输入"), code: '{\n  "quote_id": "demo",\n  "amount_minor": 99900,\n  "currency": "CNY",\n  "turn": 2\n}' },
          { title: t("Output", "输出"), lines: ["Model calls: 0", "Tokens: not measured", "Audio latency: null", "quote: pending confirmation"] },
        ], notes: [t("SYNTHETIC DEMO · Local architecture data, no inference hardware or provider tests.",
          "SYNTHETIC DEMO · 本地架构数据，没有推理硬件或供应商实测。")],
      },
      {
        eyebrow: "SCENARIO: PRODUCT SWITCH", headline: t("A product switch invalidates all old output", "更换商品时，旧轮次所有输出失效"),
        subtitle: t("Prices are synthetic examples.", "价格均为合成示例。"),
        quote: t("Stop. Show the other product and its member offer.", "等等，换另一款，看看会员优惠。"),
        decisions: [
          { field: "speech", answer: t("Stop old price audio", "停止旧报价音频"), evidence: "application contract", action: "Confirm" },
          { field: "video / card", answer: t("Cancel obsolete output", "撤销过期视频与卡片"), evidence: "application contract", action: "Confirm" },
          { field: "checkout", answer: t("Revalidate the new quote", "重新验证新报价"), evidence: "authorization boundary", action: "Confirm" },
        ], notes: [t("No confidence or voice-quality scores were measured.", "未实测置信度或音色质量评分。")],
      },
      {
        eyebrow: "WHAT I TESTED", headline: t("Four planned cases target quote inconsistency", "四类待执行案例针对报价不一致"),
        subtitle: t("Expected outcomes only; provider results are pending.", "这里只列期望结果；供应商测试待执行。"),
        headers: ["SCENARIO", "QUESTION / TASK", "EXPECTED ANSWER", "ACTION"],
        rows: [
          ["Expired quote", "Can checkout proceed?", "Requote", "Confirm"],
          ["Changed region", "Use old currency?", "No", "Confirm"],
          ["Product switch", "Play old audio?", "No", "Stop old turn"],
          ["Unavailable stock", "Promise delivery?", "No", "Human / alternative"],
        ], notes: [t("✕ Conflicting speech/card prices are an injected failure to test, not an observed model miss.",
          "✕ 口播与卡片价格冲突是待注入失败路径，不是已观察到的模型错误。")],
      },
      {
        eyebrow: "UNDER THE HOOD", headline: t("A quote is business evidence, not generated text", "报价是业务证据，不是生成文本"),
        subtitle: t("Keep the model outside price and payment authority.", "模型不拥有定价与支付权限。"),
        input: '{\n  "quote_id": "demo",\n  "amount_minor": 99900,\n  "currency": "CNY",\n  "turn": 2\n}',
        transition: "application verifier",
        verifier: "validate quote / region / eligibility / expiry\nbind speech and card to the same snapshot\ncancel old turn on interruption\nrevalidate inventory at checkout\n<answer> require explicit user confirmation",
        notes: [t("Verify actual audio/video stop APIs; TTS does not imply avatar compatibility.",
          "验证真实音视频停止接口；TTS 不等于任意 Avatar 兼容。")],
      },
      {
        eyebrow: "ROBUSTNESS CHECK", headline: t("Missing robustness results stay pending", "未测鲁棒性结果保持 pending"),
        subtitle: t("No fabricated zero deltas.", "不把缺失值伪造成零偏移。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Store noise", "pending", "pending", "not measured"], ["Price correction", "pending", "pending", "not measured"],
          ["Reconnect", "pending", "pending", "not measured"]],
        notes: [t("Use identical terminology, accents and devices for provider comparisons.", "供应商比较使用同一词表、口音与终端。")],
      },
      {
        eyebrow: "LATENCY", headline: t("Parallel outputs save only a modeled dependency", "并行输出仅节省合成预算中的串行依赖"),
        subtitle: t("Synthetic quote read 200ms, audio 300ms, card 100ms; not first audio.", "合成预算：读报价200ms、音频300ms、卡片100ms；非实测首字。"),
        primaryLabel: "Parallel", baselineLabel: "Serial",
        rows: [{ label: "One output batch", primaryMs: 500, baselineMs: 600 },
          { label: "Two queued batches", primaryMs: 1000, baselineMs: 1200 },
          { label: "Three queued batches", primaryMs: 1500, baselineMs: 1800 }],
        notes: [t("Budget sums, not measured median/P95. Video first-frame and synchronization remain unmeasured.",
          "预算加总，不是实测中位数/P95；视频首帧与同步仍未测。")],
      },
      {
        eyebrow: "MY TAKE", headline: t("Billing scope changes the illustrative cost by USD 720", "计费口径令示例成本相差 USD 720"),
        subtitle: t("Active-output versus connected-minute billing, not vendor comparison.", "活跃输出与连接分钟计费的差异，不是供应商横评。"),
        good: [t("Shared quote snapshot", "共享报价快照"), t("Explicit turn cancellation", "显式轮次取消"),
          t("Authorized brand voice", "获授权品牌音色"), t("Text/human fallback", "文本/人工降级")],
        bad: [t("Generated discounts", "模型生成优惠"), t("Old price loops", "旧价格循环"),
          t("Assumed avatar/TTS compatibility", "假定任意TTS/Avatar兼容"), t("Unconsented cloning", "未授权克隆")],
        readiness: "SYNTHETIC DEMO · provider tests pending\n10,000 connected minutes, 40% active video\nActive-video total USD 1,680\nConnected-video total USD 2,400\nVoice-only total USD 1,200\nAll rates hypothetical; excluded costs not zero\nLicense: repository LICENSE",
        notes: [t("Use the actual contract billing units. No conversion/ROI improvement has been measured.",
          "使用真实合同计费单位；未测转化率或 ROI 提升。")],
      },
    ],
  };
  await writeFile(new URL(`./avatar${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
