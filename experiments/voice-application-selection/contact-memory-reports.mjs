import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { contactMemoryBudgetInput, contactMemoryCases, contactMemoryPlan, reviewContactMemory } from "./contact-memory.mjs";

const cases = contactMemoryCases.map(item => ({ ...item, result: reviewContactMemory(item.input) }));
const budgets = [contactMemoryBudgetInput,
  { ...contactMemoryBudgetInput, billableSaveRuns: 0, backfillConversations: 0, customFieldMerges: 0 },
  { ...contactMemoryBudgetInput, backfillConversations: null }].map(input => ({ input, result: contactMemoryPlan(input) }));
const hashes = {};
for (const name of ["contact-memory.mjs", "contact-memory-controller.mjs", "contact-memory-page.json", "contact-memory-architecture.json"]) {
  hashes[name] = createHash("sha256").update((await readFile(new URL(name, import.meta.url), "utf8"))
    .replaceAll("\r\n", "\n")).digest("hex");
}
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-contact-memory-crm-authority", title: t("Memory continuity is not business authority", "续聊记忆，不等于业务权威"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_customer_records: 0, first_audio_latency_ms: null,
    real_personalization_gain: null, sourceInputSha256: hashes, cases, budgets, verified_date: "2026-12-24",
    sources: ["https://docs.retellai.com/features/contact-memory", "https://docs.retellai.com/features/contacts",
      "https://docs.retellai.com/integrations/crm-overview"],
    cards: [
      { eyebrow: "HANDS-ON · RETURNING-CUSTOMER SERVICE",
        headline: t("Memory, contact fields and business facts are 3 different layers", "记忆、联系字段与业务事实是3层数据"),
        subtitle: t("Reduce repeated intake without inventing identity or completed actions.", "减少重复询问，不虚构身份或已完成动作。"),
        columns: [
          { title: t("Choices", "选择"), lines: ["Managed contact brief", "App-owned context", "Current CRM / ERP facts", "Independent authority"] },
          { title: t("Synthetic units", "合成单位"), code: '{"save_runs":1400,\n"backfill_chats":600,\n"field_merges":800,\n"real_contacts":0}' },
          { title: t("Evidence", "证据"), lines: ["Actual records: 0", "Retention test: none", "Personalization gain: null", "Provider calls: 0"] },
        ], notes: [t("SYNTHETIC DEMO · No customer lookup, saved memory, phone call or CRM synchronization.",
          "SYNTHETIC DEMO · 未查客户、保存记忆、拨号或同步CRM。")] },
      { eyebrow: "SCENARIO: THE CUSTOMER RETURNS",
        headline: t("A phone-keyed match does not establish trusted business identity", "号码键匹配，不建立可信业务身份"),
        subtitle: t("A familiar brief is not permission to disclose account facts.", "熟悉的摘要，不是披露账户事实的许可。"),
        quote: t("The brief says the customer requested a refund. Is the refund complete and may we skip authorization?",
          "摘要写着客户申请退款，是否已退款且可跳过授权？"),
        decisions: [
          { field: "Continuity", answer: t("Use approved scoped context only after qualification", "只在资格核验后用范围内已批准上下文"), evidence: "additional enterprise gate, not a platform guarantee", action: "Confirm" },
          { field: "Account fact", answer: t("Read the current authorized business result", "读取当前获授权业务结果"), evidence: "memory is not a transaction receipt", action: "Send to a human" },
          { field: "Authorization", answer: t("Never granted by memory", "记忆从不授予权限"), evidence: "phone match is not authentication", action: "Confirm" },
        ], notes: [t("If product timing cannot enforce the gate before restricted reads, constrain content or disable that path.",
          "产品时序若无法在受限读取前落实门禁，应限制内容或关闭该路径。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("6 fixtures separate reading, saving and clearing", "6个样例分开读取、保存和清空"),
        subtitle: t("No real retention or identity enforcement is claimed.", "不冒称真实保留或身份控制已验证。"),
        headers: ["CASE", "REQUESTED USE", "REVIEW", "SAVE PREREQUISITES"],
        rows: cases.map(item => [item.id, item.input.requestedUse, item.result.status,
          String(item.result.providerProfileSavePrerequisitesMet)]),
        notes: [t("✕ Web/ZDR cannot inherit the illustrated phone automatic-save path.", "✕ 网页/ZDR不继承样例中的电话自动保存路径。"),
          t("Cleared memory does not demonstrate deletion of other stores.", "记忆已清空不证明其他存储已删除。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("A read switch and a save switch control different operations", "读取与保存，是两个不同开关"),
        subtitle: t("Updating a workspace memory prompt does not rewrite every old record immediately.", "改工作区记忆提示词，不会立即重写所有旧记录。"),
        input: JSON.stringify({ reading_enabled: true, saving_enabled: false, stored_memory: "approved-current",
          account_fact: "requires business lookup" }, null, 2),
        transition: "documented lifecycle distinction, no actual platform API",
        verifier: "Saving off -> no future automatic save, not deletion\nClearing -> empty current brief, not saving off\nPrompt edit -> future update scope, not instant rewrite\n<answer> explicit lifecycle / correction / business receipts",
        notes: [t("Built-in memory and custom-field merge mappings are separate operations.", "内置记忆与自定义字段merge映射是独立操作。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("Clearing the brief can coexist with eligible future saves", "清空摘要后，未来保存条件仍可能满足"),
        subtitle: t("Do not report one lifecycle action as every-store erasure.", "不能用一个生命周期动作宣称所有存储已擦除。"),
        headers: ["QUESTION / ANSWER", "APPROVED BRIEF", "CLEARED BRIEF", "CHANGE (PTS)"],
        rows: [["Stored context use", cases[0].result.status, cases[3].result.status, "not a score"],
          ["Future save review", "true fixture", String(cases[3].result.enterpriseSaveReviewReady), "settings independent"],
          ["Other stores deletion confirmed", "false", "false", "not inferred"],
          ["Actual write", "false", "false", "no external action"]],
        notes: [t("Fresh corrections belong to the current task; they do not automatically update authoritative CRM facts.",
          "当前更正先用于当前任务，不自动改写权威CRM事实。")] },
      { eyebrow: "LATENCY",
        headline: t("Cross-call recall and personalization benefit remain unmeasured", "跨通话读取与个性化收益，均未实测"),
        subtitle: t("Read/save timing and actual caller experience need separate acceptance.", "读取、写入时序与真实来电体验分别验收。"),
        unmeasured: true, headers: ["CONDITION", "MEMORY READ", "CURRENT CRM", "VOICE EXPERIENCE"],
        rows: [["Returning phone caller", "not measured", "not measured", "not measured"],
          ["Web / mobile integration", "not qualified", "not measured", "not measured"],
          ["1 / 10 / 40 sessions", "not measured", "not measured", "not measured"]],
        notes: [t("A concise saved brief is not a latency or task-completion guarantee.", "摘要简短，不保证时延或任务完成。")] },
      { eyebrow: "MY TAKE",
        headline: t("USD 14 is only the declared memory-write component", "USD 14只是已声明记忆写入组件"),
        subtitle: t("Hypothetical governance/integration adds USD 600; enumerated plan USD 614.", "再加假设治理/集成USD 600，列明分项USD 614。"),
        good: [t("Purpose-scoped continuity", "目的范围内续聊"), t("Trusted identity separate", "可信身份独立"),
          t("Explicit read/save/clear lifecycle", "读写清空生命周期明确"), t("Per-operation billing units", "按实际操作单位计量")],
        bad: [t("Caller match is authentication", "来电匹配当认证"), t("Brief says requested means completed", "摘要申请当执行完成"),
          t("Saving off means erased", "关保存当已擦除"), t("Backfill priced per contact", "按联系人算回填")],
        readiness: "SYNTHETIC DEMO · actual customer records 0\nSave 7 + backfill 3 + custom merges 4 = 14 USD\nHypothetical governance/integration 600; plan 614\nActual full TCO, retention and outcomes: null\nSource: contact-memory.mjs + bilingual FAQ\nLicense: repository LICENSE; Azure art retains its terms",
        notes: [t("Unknown run counts keep the corresponding total null; no read/minute rate is invented.",
          "运行次数未知时相关总额保持null；不编造读取或分钟费率。")] },
    ],
  };
  await writeFile(new URL(`./contact-memory${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
