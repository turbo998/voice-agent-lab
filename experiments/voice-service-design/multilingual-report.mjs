import { writeFile } from "node:fs/promises";
import { multilingualPlan, planLanguageAdmission } from "./multilingual.mjs";

const input = { reserveFraction: 0.25, runtimeRate: 0.015, qaHours: 12, hourlyRate: 80, fixedMonthly: 100,
  routes: [
    { locale: "en-US", arrivalsPerHour: 120, meanConnectedMinutes: 5, monthlyMinutes: 6000, voiceRate: 0.06 },
    { locale: "zh-CN", arrivalsPerHour: 45, meanConnectedMinutes: 6, monthlyMinutes: 2500, voiceRate: 0.065 },
    { locale: "es-ES", arrivalsPerHour: 15, meanConnectedMinutes: 8, monthlyMinutes: 1500, voiceRate: 0.07 },
  ] };
const budget = multilingualPlan(input);
const qualifiedRoute = { locale: "es-ES", recognition: "validated", reasoning: "validated",
  speech: "validated", knowledge: "validated", humanHandoff: "validated" };
const admission = { nowMs: 10000, checkedAt: 9000, maxAgeMs: 5000,
  minimumHumanSlots: 1, newConnectionAllowance: 2, mediaSlots: 3, businessSlots: 2,
  humanSlots: 1, modelCapacityVerified: true, remainingBudgetUsd: 10, sessionCeilingUsd: 2 };
const request = { requestedLocale: "es-ES", detectedLocale: "en-US",
  preferenceConfirmed: true, routes: [qualifiedRoute], admission };
const cases = [
  { id: "confirmed-preference", input: request },
  { id: "detector-only", input: { ...request, preferenceConfirmed: false } },
  { id: "knowledge-pending", input: { ...request, routes: [{ ...qualifiedRoute, knowledge: "pending" }] } },
  { id: "model-capacity-full", input: { ...request, admission: { ...admission, modelCapacityVerified: false } } },
  { id: "undefined-language", input: { ...request, requestedLocale: "fr-FR" } },
].map(item => ({ ...item, output: planLanguageAdmission(item.input) }));
const sensitivities = [6, 8, 12].map(meanConnectedMinutes => ({
  meanConnectedMinutes,
  result: multilingualPlan({ ...input, routes: input.routes.map(route =>
    route.locale === "es-ES" ? { ...route, meanConnectedMinutes } : route) }),
}));

for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "multilingual-helpdesk-route-capacity", locale,
    title: t("A multilingual helpdesk needs complete language paths, not a language counter", "多语种服务台要完整业务路径，不是语言数量"),
    provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-31", provider_calls: 0,
    measurements: { languageIdentificationAccuracy: null, audibleAnswerP50Ms: null, audibleAnswerP95Ms: null },
    input, budget, cases, sensitivities,
    sources: [
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-identification",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/azure-transcribe-streaming-speech-sdk",
      "https://developers.deepgram.com/docs/multilingual-code-switching.md",
      "https://aistudio.google.com/docs/models/gemini-live-1",
      "https://aistudio.google.com/docs/models/gemini-live-duplex-1",
    ],
    cards: [
      { eyebrow: "HANDS-ON · MULTILINGUAL HELPDESK",
        headline: t("Three language routes need 23 planned slots, not one global language promise", "三条语言业务路径，需要23个计划槽位"),
        subtitle: t("SYNTHETIC DEMO · Mean occupancy and language readiness are separate.", "SYNTHETIC DEMO · 平均负载与语言准入分别核对。"),
        columns: [
          { title: t("Required evidence", "必要证据"), lines: [t("Recognition and reasoning", "识别与推理"),
            t("Speech and local knowledge", "发声与本地知识"), t("Human fallback", "人工回退"), t("Fresh capacity", "新鲜容量快照")] },
          { title: t("Input", "输入"), code: JSON.stringify({ locales: ["en-US", "zh-CN", "es-ES"], reserve: 0.25, connected_min: 10000 }, null, 2) },
          { title: t("Plan only", "仅计划"), lines: ["Split slots: 23", "Pooled, conditional: 22", "Budget USD 1837.50", "Language accuracy: null"] },
        ],
        notes: [t("Local Node functions; all prices, arrival rates and durations are assumptions. No speech or provider calls.", "本地Node函数；单价、到达率与时长全为假设；无语音与供应商调用。")] },
      { eyebrow: "SCENARIO: SPANISH PREFERENCE",
        headline: t("An English detector hint cannot override confirmed Spanish", "英语检测提示，不能覆盖客户已确认的西语偏好"),
        subtitle: t("Detector evidence suggests; customer preference and qualified paths decide.", "检测给线索，客户偏好与已验收路径决定。"),
        quote: t("The caller requests Spanish, but the first short phrase was detected as English.", "客户要求西语，但首句短语被检测为英语。"),
        decisions: [
          { field: "preference", answer: t("Keep es-ES as the requested route", "保留es-ES请求路径"), evidence: t("Explicit confirmed preference", "明确且已确认的偏好"), action: "Confirm" },
          { field: "qualification", answer: t("Check five application capabilities", "核对五项应用能力"), evidence: t("STT support alone is insufficient", "仅STT支持不够"), action: "Confirm" },
          { field: "admission", answer: "reserve_then_create / snapshotOnly", evidence: t("Reuse the existing capacity gate; no resource is created", "复用既有容量门，不创建资源"), action: "Confirm" },
        ],
        notes: [t("These deterministic plans have no calibrated confidence and cannot authorize a production session.", "确定性计划无校准置信度，也不授权生产会话。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("Five fixtures keep preference, qualification and capacity separate", "五个样例分开核对偏好、资格和容量"),
        subtitle: t("Fixture outcomes are not speech recognition accuracy.", "样例结果不是语音识别准确率。"),
        headers: ["SCENARIO", "QUESTION / TASK", "LOCAL PLAN", "ACTION"],
        rows: cases.map(item => [item.id, "es-ES route", item.output.recommendation, "Local plan only"]),
        notes: [t("✕ A forbidden inference is that every detected language is a deployable service language.", "✕禁止推论：检测到一种语言，就代表能用该语言交付服务。"),
          t("The gate is a snapshot: an actual implementation must reserve resources atomically and recheck changing capacity.", "门控仅为快照；真实实现必须原子预留资源并复核变化的容量。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Five qualified capabilities feed one existing admission gate", "五项能力资格，接入同一个既有准入门"),
        subtitle: t("No new detector or model is implemented.", "未实现新检测器或模型。"),
        input: JSON.stringify(qualifiedRoute, null, 2),
        transition: "customer preference -> complete path -> existing planAdmission",
        verifier: "unconfirmed preference => ask, do not auto-switch\nmissing route => unsupported\nany pending capability => pending language path\nvalidated path still requires fresh model/media/business/human/budget\n<answer> snapshotOnly; reserve before creating any real resource",
        notes: [t("The application must separately maintain its approved locale mapping; a base language code is not an implicit locale alias.", "应用独立维护审定locale映射；基础语言码不是自动的locale别名。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("Longer Spanish contacts increase capacity even with unchanged monthly minutes", "月分钟不变，西语联系变长仍会提高峰值容量"),
        subtitle: t("Only the peak Spanish mean duration changes.", "仅改变高峰西语平均联系时长。"),
        headers: ["ES MEAN MIN", "ES SLOTS", "SPLIT SLOTS", "TOTAL USD"],
        rows: sensitivities.map(row => [String(row.meanConnectedMinutes),
          String(row.result.rows[2].plannedSlots), String(row.result.splitSlots), row.result.total.toFixed(2)]),
        notes: [t("Monthly minutes and peak concurrency describe different workloads. Cost stays fixed here because monthly minutes were held fixed.", "月分钟与峰值并发描述不同负载。本表固定月分钟，因此费用不变。")] },
      { eyebrow: "LATENCY",
        headline: t("Language coverage provides no measured audible-answer percentile", "语言覆盖表，不能提供可听答复分位数"),
        subtitle: t("Unmeasured values are null, not zero.", "缺测为null，不是零。"),
        unmeasured: true, headers: ["LANGUAGE PATH", "P50 ms", "P95 ms", "STATUS"],
        rows: input.routes.map(route => [route.locale, "null", "null", "not_measured"]),
        notes: [t("Test language switches, mixed-language names, accents and noise; measure understanding and output speech separately.", "测试语言切换、混语姓名、口音与噪声；理解和发声分别验收。"),
          t("A preview's multilingual capability is not a production SLA or translation feature.", "预览版的多语种能力，不等于生产SLA或翻译能力。")] },
      { eyebrow: "MY TAKE",
        headline: t("Language pooling saves nothing unless the full path is interchangeable", "完整路径不可互换，就不能兑现语言池化节省"),
        subtitle: t("One slot of rounding difference is not proven production capacity.", "一槽舍入差，不是已验证的生产容量。"),
        good: [t("Explicit customer language choice", "明确客户语言选择"),
          t("Locale-specific acceptance evidence", "按locale验收证据"),
          t("Per-language peak planning", "按语言规划峰值"),
          t("Qualified human fallback", "已验证人工回退")],
        bad: [t("Detected means supported", "检测到就算支持"),
          t("Candidate list as allowlist for every API", "所有API候选列表都当白名单"),
          t("Multilingual recognition as translation", "多语种识别当翻译"),
          t("Global spare quota as local capacity", "全局空额度当本语言容量")],
        readiness: "SYNTHETIC DEMO · independently_reproduced=false\nLocal planning only; provider calls: 0\nSpeech/language performance and supplier prices: unmeasured\nCode: multilingual.mjs; prior art: admission.mjs\nSealed JSON: multilingual.report.json; license: repository LICENSE",
        notes: [t("Verify current regions, model availability, voice coverage and preview terms before commitments.", "承诺前核对当前区域、模型准入、音色语言覆盖和预览条款。")] },
    ],
  };
  await writeFile(new URL(`multilingual${zh ? "" : ".en"}.report.json`, import.meta.url),
    JSON.stringify(report, null, 2) + "\n");
}
