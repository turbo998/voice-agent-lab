import { writeFile } from "node:fs/promises";
import { migrationEconomics, migrationEconomicsInput } from "./migration-assets.mjs";

const cases = [
  { id: "10000-min", input: { ...migrationEconomicsInput, monthlyMinutes: 10000 } },
  { id: "20000-min", input: { ...migrationEconomicsInput, monthlyMinutes: 20000 } },
  { id: "100000-min", input: migrationEconomicsInput },
  { id: "target-price-unquoted", input: { ...migrationEconomicsInput, newMinuteRate: null } },
].map(item => ({ ...item, result: migrationEconomics(item.input) }));
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const money = value => value === null ? "null" : `USD ${value.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  const report = {
    topic: "voice-platform-exit-assets", title: t("Exported configuration is not a portable running agent", "导出配置，不等于可迁移的运行Agent"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_migrations: 0, first_audio_latency_ms: null, cases,
    source_verification_date: "2026-12-23", retell_documented_spec_revision: "2026-12-21-6967f3e",
    sources: ["https://docs.retellai.com/api-references/get-agent",
      "https://docs.retellai.com/api-references/get-retell-llm", "https://docs.retellai.com/agent/version",
      "https://docs.vapi.ai/api-reference/assistants/get",
      "https://elevenlabs.io/docs/help-center/product/voices/voice-cloning/can-i-export-my-voice-clones.md"],
    cards: [
      { eyebrow: "HANDS-ON · VOICE PLATFORM EXIT", headline: t("Exported configuration is not a portable running agent", "导出配置，不等于可运行的目标Agent"),
        subtitle: t("Inventory rights, referenced assets and target behavior before calculating savings.", "先查权利、引用资产与目标行为，再算省钱。"),
        columns: [
          { title: t("Asset boundaries", "资产边界"), lines: ["Prompts / policy", "Versioned configuration", "Knowledge sources / index", "Voice access / model", "Business interfaces"] },
          { title: t("Synthetic plan", "合成计划"), code: '{\n  "monthly_min": 100000,\n  "old_rate": 0.10,\n  "new_rate": 0.07,\n  "transition": 9000\n}' },
          { title: t("Evidence", "证据"), lines: ["Actual exports: 0", "Actual migrations: 0", "Voice equivalence: null", "Contract TCO: null"] },
        ], notes: [t("SYNTHETIC DEMO · No account export, voice cloning, key transfer or traffic cutover.",
          "SYNTHETIC DEMO · 未导出账户、克隆音色、迁移密钥或切流。")] },
      { eyebrow: "SCENARIO: VOICE ASSET EXIT", headline: t("Calling a voice through another frontend does not exit its provider", "换个前端调音色，不等于退出音色服务商"),
        subtitle: t("API reuse and standalone model portability are different permissions.", "API复用和独立模型迁移，是两种不同能力与权利。"),
        quote: t("We downloaded the agent JSON and an audio example. Do we now own a runnable voice model?",
          "已经下载Agent JSON和一段语音，是否就有可独立运行的音色模型？"),
        decisions: [
          { field: "Configuration", answer: t("Resolve the full versioned dependency graph", "核对完整的版本依赖图"), evidence: "agent JSON alone may reference another response engine", action: "Confirm" },
          { field: "Voice", answer: t("Check actual account rights and export availability", "核对账户实际权利与导出能力"), evidence: "ElevenLabs public FAQ: no standalone clone export", action: "Send to a human" },
          { field: "Target", answer: t("Rebuild and independently qualify business behavior", "重建并独立验收目标业务行为"), evidence: "no one-click equivalence claim", action: "Send to a human" },
        ], notes: [t("An orchestration vendor's voice ID does not establish access to that voice in your separate provider account.",
          "编排平台的voice ID，不证明你的独立音色账户拥有该音色权限。")] },
      { eyebrow: "WHAT I TESTED", headline: t("5 asset categories require separate migration evidence", "5类资产逐项核对，不承诺一键迁移"),
        subtitle: t("This is an asset-boundary matrix, not a model benchmark.", "这是资产边界矩阵，不是模型benchmark。"),
        headers: ["ASSET", "SOURCE MATERIAL", "TARGET REQUIREMENT", "ACTION"],
        rows: [
          ["Prompts / policy", "authorized text", "voice/backend roles + behavior", "requalify"],
          ["Configuration", "numeric versions + references", "map product-specific objects", "not copy IDs"],
          ["Knowledge", "approved original sources", "reindex / permissions / retrieval", "test tasks"],
          ["Voice clone", "account/API access", "rights + actual export support", "✕ standalone export not promised"],
          ["Business interface", "contract + result evidence", "authorized endpoints / semantics", "test side effects"],
        ], notes: [t("Existing recordings, consent, billing and in-flight work are separate inventories.", "历史录音、同意、账单与在途业务另列清单。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Voice persona and backend procedures can be 2 prompt assets", "声音角色与后台业务，可能是2份提示词资产"),
        subtitle: t("The checked Retell duplex contract separates voice_prompt and general_prompt.", "本轮Retell duplex契约区分voice_prompt与general_prompt。"),
        input: '{\n  "agent_version": "resolved numeric version",\n  "response_engine": "matching version",\n  "voice_prompt": "persona and style",\n  "general_prompt": "backend procedures and facts"\n}',
        transition: "documented asset inventory, not executed API export",
        verifier: "Read matching agent + response-engine versions\nRecord knowledge / voice / business references\nKeep approved content and private credentials separate\nRebuild target objects and test business tasks\n<answer> configuration readability is not interoperability",
        notes: [t("Other products have their own schema; do not rename fields and assume equivalence.", "其他产品使用各自schema，不能改字段名就认定等价。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("A cheaper minute can still add USD 700 per month at 10,000 minutes", "分钟价更低，1万分钟/月仍多花USD 700"),
        subtitle: t("Every rate is hypothetical; volume and operations change the conclusion.", "全部费率是假设；用量与运维改变结论。"),
        headers: ["QUESTION / ANSWER", "100,000 MIN", "10,000 MIN", "CHANGE (PTS)"],
        rows: [["Old / new monthly plan", "11000 / 9000", "2000 / 2700", "not a score"],
          ["Declared monthly savings", "USD 2000", "USD -700", "costlier at low volume"],
          ["Simple conditional payback", "4.5 months", "null", "no positive savings"]],
        notes: [t("Neither scenario establishes acceptable target quality, rights or full contractual savings.", "两种情形都不证明目标质量、权利或完整合同收益。")] },
      { eyebrow: "LATENCY", headline: t("No migration, brand-voice equivalence or latency was measured", "目标迁移、音色一致性与时延均未测"),
        subtitle: t("A readable configuration and positive budget are not deployment evidence.", "配置可读、预算为正，都不是上线证据。"),
        unmeasured: true, headers: ["CONDITION", "VOICE", "BUSINESS", "LATENCY"],
        rows: [["Original scenario", "not measured", "not measured", "not measured"],
          ["Rebuilt target", "not measured", "not measured", "not measured"],
          ["Parallel acceptance", "not run", "not run", "not measured"]],
        notes: [t("Peak capacity and rollback eligibility need separate target testing.", "峰值容量与回退资格仍需独立目标测试。")] },
      { eyebrow: "MY TAKE", headline: t("USD 9,000 transition planning precedes any conditional payback", "先列USD 9,000迁移分项，再谈条件回收"),
        subtitle: cases.map(item => `${item.id}: ${money(item.result.newMonthlyPlan)}`).join(" · "),
        good: [t("Own approved original content/contracts", "持有获准原始内容与接口契约"), t("Versioned referenced assets", "引用资产有精确版本"),
          t("Separate voice/API rights", "音色与API权利单独核对"), t("Volume-sensitive transition budget", "按用量评估迁移分摊")],
        bad: [t("Agent JSON equals runnable system", "Agent JSON当可运行系统"), t("Audio sample equals voice weights", "语音样本当音色权重"),
          t("Lower unit price guarantees savings", "分钟价低就保证省钱"), t("Unquoted target price becomes zero", "目标未报价当免费")],
        readiness: "SYNTHETIC DEMO · all rates hypothetical\nInventory 1500 + tools 2500 + voice/KB 2000\nAcceptance 1500 + parallel run 1500 = 9000\nActual migration, rights and contract TCO: unverified\nSource: migration-assets.mjs + bilingual FAQ\nLicense: repository LICENSE",
        notes: [t("4.5 months is simple payback of declared assumptions only, not a forecast or release approval.",
          "4.5月只是已声明假设的简单回收期，不是预测或发布批准。")] },
    ],
  };
  await writeFile(new URL(`./migration-assets${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
