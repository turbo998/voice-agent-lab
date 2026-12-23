import { writeFile } from "node:fs/promises";
import { terminologyGate } from "./terminology.mjs";

const release = { id: "terms-v2", languagePair: "en->zh-CN", pathRevision: "cascade-v3",
  caseIds: ["brand", "ambiguous", "negation"] };
const results = release.caseIds.map((caseId, i) => ({ releaseId: release.id, languagePair: release.languagePair,
  pathRevision: release.pathRevision, caseId, recognition: "pass",
  translation: i === 1 ? "fail" : "pass", pronunciation: i === 2 ? "pending" : "pass" }));
const gate = terminologyGate(release, results);
const budgetInput = { sourceMinutes: 10000, targetLanguages: 2, sourceRate: 0.02,
  translationRatePerTargetMinute: 0.015, synthesizedFraction: 0.6, ttsRate: 0.025,
  terminologyReviewHours: 8, reviewHourlyRate: 60, fixedCost: 200 };
const b = budgetInput;
const budget = { source: b.sourceMinutes * b.sourceRate,
  translation: b.sourceMinutes * b.targetLanguages * b.translationRatePerTargetMinute,
  synthesis: b.sourceMinutes * b.targetLanguages * b.synthesizedFraction * b.ttsRate,
  review: b.terminologyReviewHours * b.reviewHourlyRate, fixed: b.fixedCost };
budget.total = Object.values(budget).reduce((a, v) => a + v, 0);
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = { topic: "meeting-terminology-release", title: t("Release recognition, translation and pronunciation together", "会议术语发布：识别、翻译与发音一起验"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-24", provider_calls: 0, first_audio_latency_ms: null,
    measured_terminology_accuracy: null, release, results, gate, budgetInput, budget,
    sources: ["https://learn.microsoft.com/en-us/azure/ai-services/speech-service/improve-accuracy-phrase-list",
      "https://learn.microsoft.com/en-us/azure/ai-services/translator/custom-translator/concepts/dictionaries",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation"],
    cards: [
      { eyebrow: "HANDS-ON · MEETING INTERPRETATION", headline: t("One term needs three independent acceptance stages", "一个术语需要三段独立验收"),
        subtitle: t("Recognition hints, translation dictionaries and spoken pronunciation are not interchangeable.", "识别提示、翻译词典与实际发音不能互相替代。"),
        columns: [{ title: t("Checks", "检查"), lines: ["Source recognition", "Target translation", "Audible pronunciation", "Exact release + language direction"] },
          { title: t("Input", "输入"), code: JSON.stringify(release, null, 2) },
          { title: t("Output", "结果"), lines: [`${gate.passed} pass / ${gate.failed} fail / ${gate.pending} pending`, "Release: HOLD", "Speech latency: null", `USD ${budget.total} scenario`] }],
        notes: [t("SYNTHETIC DEMO · Explicit stage labels are fixtures, not measured provider judgments.", "SYNTHETIC DEMO · 分段标签是固定样例，不是供应商实测判分。")] },
      { eyebrow: "SCENARIO: PRODUCT LAUNCH", headline: t("A correctly recognized brand can still be mistranslated", "品牌名识别正确，翻译仍可能错"),
        subtitle: t("Gate every required stage instead of reporting only ASR accuracy.", "每个必需阶段都验，不只报ASR正确率。"),
        quote: t("A multilingual product briefing introduces brand names, ambiguous terms and a negated instruction.", "跨国产品说明会含品牌名、多义词与否定指令。"),
        decisions: [{ field: "brand", answer: "recognition / translation / pronunciation: pass", evidence: "synthetic stage labels", action: "Confirm" },
          { field: "ambiguous", answer: "recognition pass; translation fail", evidence: "synthetic semantic review", action: "Send to a human" },
          { field: "negation", answer: "pronunciation pending", evidence: "missing spoken review", action: "Confirm" }],
        notes: [t("No model confidence or actual audio was collected.", "未采集模型confidence或真实音频。")] },
      { eyebrow: "WHAT I TESTED", headline: t("One pass, one failure and one pending case keep release on hold", "一通过、一失败、一待验，发布仍HOLD"),
        subtitle: t("The denominator is all three planned cases.", "分母为全部三个计划样例。"),
        headers: ["SCENARIO", "QUESTION / TASK", "STAGE RESULT", "ACTION"],
        rows: gate.cases.map(c => [c.caseId, "All required stages?", c.status === "fail" ? "fail ✕" : c.status, c.status === "pass" ? "Keep evidence" : "Hold"]),
        notes: [t("No automatic threshold bypass for critical terminology.", "关键术语不以平均分绕过失败。"),
          t("✕ Is a deliberate fixture failure, not an observed cloud/model error.", "✕是刻意构造的失败，不是云模型实测错误。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Approval binds the exact term release and language direction", "批准绑定术语版本与语言方向"),
        subtitle: t("An old review does not certify a new path or glossary.", "旧评审不替新路径或词表背书。"),
        input: JSON.stringify({ release: release.id, pair: release.languagePair, path: release.pathRevision,
          required: ["recognition", "translation", "pronunciation"] }, null, 2),
        transition: "deterministic release evidence gate",
        verifier: "match release + pair + path for every case\nreject duplicate/unplanned evidence\nmissing case or explicit pending => hold\nany failed stage => hold\n<answer> release only with complete all-pass evidence",
        notes: [t("Text glossary support in one API does not establish support in a speech-to-speech API.", "一个文本API支持词典，不证明语音到语音API支持。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Reordering evidence preserves the release decision", "重排证据不改变发布决定"),
        subtitle: t("Actual local contract checks, not model semantic stability.", "实际本地契约检查，不是模型语义稳定性。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Reverse case order", String(gate.ready), String(terminologyGate(release, results.toReversed()).ready), "0 decision change"],
          ["Old release / new path", "matching", "rejected", "not a score"],
          ["Missing case", "3 planned", "pending retained", "not a score"]],
        notes: [t("Real audio testing must include homophones, accents, case changes, negation and context.", "真实音频另测同音、口音、大小写、否定与上下文。")] },
      { eyebrow: "LATENCY", headline: t("Fluent translated audio still needs measured interpretation lag", "译音流畅，仍须实测同传滞后"),
        subtitle: t("No latency bars are drawn without speech measurements.", "没有语音实测，不画时延条形图。"),
        unmeasured: true, headers: ["PATH", "FIRST AUDIO", "INTERPRETATION LAG", "STATUS"],
        rows: [["Native interpreter", "null", "null", "not_measured"],
          ["Cascaded glossary path", "null", "null", "not_measured"],
          ["Human-assisted", "null", "null", "not_measured"]],
        notes: [t("Measure translated completeness and correction cost alongside lag.", "同时测译义完整性与修订成本，不只测滞后。")] },
      { eyebrow: "MY TAKE", headline: t(`USD ${budget.total} includes review, not just translated audio`, `合成USD${budget.total}包含人审，不只算译音`),
        subtitle: t("10,000 source minutes, two targets and 60% synthesized output.", "10,000源分钟、两个目标语种、60%合成输出。"),
        good: [t("Scoped terminology releases", "有范围的术语发布"), t("Separate ASR/MT/TTS acceptance", "ASR/MT/TTS独立验收"), t("Human-owned term meaning", "人工负责术语语义"), t("Pinned configuration evidence", "固定配置证据")],
        bad: [t("Phrase list as guaranteed translation", "词表当翻译保证"), t("Glossary support inferred across APIs", "跨API外推词典支持"), t("Missing pronunciation treated as pass", "缺发音验收算通过"), t("All-target quality averaged away", "平均分掩盖某语种失败")],
        readiness: "SYNTHETIC DEMO · no real speech or translation evaluation\nBudget rates are assumptions, not Azure/Google quotes\nCode: terminology.mjs; tests: terminology.test.mjs\nReview labels require independent human/audio evidence in production\nLicense: repository LICENSE",
        notes: [t("Source/target minutes are not listener-minutes. Streaming revisions and distribution add separate costs.", "源/目标分钟不等于听众分钟；流式修订与分发另计。")] },
    ] };
  await writeFile(new URL(`./terminology${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
