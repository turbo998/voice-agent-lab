import { readFile, writeFile } from "node:fs/promises";
import { upgradeEvaluationBudget } from "./release-radar.mjs";

const observations = JSON.parse(await readFile(new URL("release-observations.snapshot.json", import.meta.url), "utf8"));
if (observations.provenance !== "measured_http_retrieval_only" || observations.modelPerformanceMeasured !== false) {
  throw new Error("Explicit HTTP-only observation provenance required");
}
const input = { paths: 3, locales: 3, scenarios: 8, repeats: 3,
  minutesPerRun: 4, ratePerMinute: 0.12, engineeringHours: 16, hourlyRate: 80 };
const budget = upgradeEvaluationBudget(input);
const pilot = { connectedMinutes: 10000, assumedBaseRate: 0.10 };
const pilotTotal = pilot.connectedMinutes * pilot.assumedBaseRate + budget.total;
const sensitivity = [8, 12, 16].map(scenarios => ({ scenarios,
  ...upgradeEvaluationBudget({ ...input, scenarios }) }));
const latestRelease = source => observations.sources.find(row => row.source === source)
  ?.latestReleases?.find(release => !release.prerelease) ?? null;

for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const report = { topic: "enterprise-voice-new-year-capability-radar", locale,
    title: t("Voice capability radar: qualify the complete path before adoption", "语音能力观察：采用前核验完整交付路径"),
    provenance: "synthetic", independently_reproduced: false,
    verified_on: observations.lastSampleAt.slice(0, 10), provider_calls: 0,
    observationScope: "Actual public HTTP metadata sampling, not voice model calls",
    observations, input, budget, pilot, pilotTotal, sensitivity,
    measurements: { audibleAnswerP50Ms: null, audibleAnswerP95Ms: null, taskCompletionRate: null },
    sources: [
      "https://openai.com/index/introducing-gpt-live-1-2/",
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/",
      ...observations.samples[0].sources.map(row => row.url),
    ],
    cards: [
      { eyebrow: "HANDS-ON · ENTERPRISE CAPABILITY RADAR",
        headline: t(`${observations.sampleCount} snapshots cover five endpoints, not the whole market`,
          `${observations.sampleCount}轮快照覆盖五个入口，不是全市场`),
        subtitle: t("HTTP retrieval observations plus a synthetic enterprise adoption budget.", "HTTP取证观察，加合成的企业采用预算。"),
        columns: [
          { title: t("Adoption gates", "采用门槛"), lines: [t("Actual publication date", "真实发布日期"),
            t("Model, API, adapter, cloud", "模型、API、适配器、云"),
            t("Customer PoC evidence", "客户PoC证据"), t("No popularity data", "无热度数据")] },
          { title: t("Observation scope", "观测范围"), code: JSON.stringify({ sources: observations.expectedSourceCount,
            samples: observations.sampleCount, checks: observations.actualChecks, successful: observations.successfulChecks }, null, 2) },
          { title: t("Evaluation plan", "评估计划"), lines: [`${budget.plannedRuns} planned runs`, `${budget.plannedMinutes} planned min`,
            `Budget USD ${budget.total.toFixed(2)}`, "Actual voice runs: 0", "Latency / quality: null"] },
        ],
        notes: [t("SYNTHETIC DEMO · Only HTTP metadata was observed. Local Node budget; no model, microphone, camera or telephony use.", "SYNTHETIC DEMO · 仅HTTP元数据为实际观察。本地Node预算，无模型、麦克风、相机或电话使用。")] },
      { eyebrow: "SCENARIO: NEW MODEL FOR SERVICE DESK",
        headline: t("A model announcement is only the first of five delivery gates", "模型公告，只是五个交付门槛的第一道"),
        subtitle: t("Availability and customer acceptance cannot be inferred from release visibility.", "看到发布，不等于可用或客户已验收。"),
        quote: t("A team wants December's full-duplex model in an existing enterprise helpdesk.", "团队希望把12月的全双工模型用于既有企业服务台。"),
        decisions: [
          { field: "announcement", answer: t("Keep the original publication date", "保留原始发布日期"), evidence: t("Checked tonight is not released tonight", "今晚核验不等于今晚发布"), action: "Confirm" },
          { field: "integration", answer: t("Prove model/API/adapter/cloud compatibility", "证明模型/API/适配器/云兼容"), evidence: t("Beta and stable tags stay distinct", "beta和stable标签分开"), action: "Confirm" },
          { field: "customer", answer: t("Repeat useful-answer and business-state acceptance", "重做有效答复与业务状态验收"), evidence: t("Source retrieval is not model evaluation", "取到网页不是模型评测"), action: "Send to a human" },
        ],
        notes: [t("No probability or release-readiness score was measured.", "未测概率或发布就绪分数。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("Stable release metadata and documentation pages provide different evidence", "稳定版本元数据与文档页面，证据类型不同"),
        subtitle: t("Release entries preserve their own publication timestamps.", "发布条目保留自己的发布时间。"),
        headers: ["SOURCE", "LATEST STABLE / PAGE", "DATE OR STATUS", "ACTION"],
        rows: [
          ["OpenAI Live page", "gpt-live-1.2", "Model page sampled", "Qualify endpoint"],
          ["Gemini Live page", "gemini-live-1", "Model page sampled", "Qualify language/tools"],
          ["Gemini Duplex page", "gemini-live-duplex-1", "Model page sampled", "Review beta limits"],
          ...["livekit-releases", "pipecat-releases"].map(source => {
            const release = latestRelease(source);
            return [source, release?.tag ?? "null", release?.published_at ?? "not_observed", "Read exact release"];
          }),
        ],
        notes: [t("✕ Incorrect: label the latest visible old release as a release today, or call a beta the latest stable.", "✕错误：把今日看到的旧版本叫今日新发布，或把beta当最新稳定版。"),
          t("The feed is limited to five entries at each sample. It cannot prove market-wide completeness.", "每次只读取五条发布记录，不能证明覆盖全市场。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Raw hashes detect content changes, not capability or popularity", "原始哈希只发现内容变化，不证明能力或热度"),
        subtitle: t("Failed retrievals and missing samples remain explicit.", "抓取失败与缺失样本显式保留。"),
        input: JSON.stringify({ first_sample: observations.firstSampleAt, last_sample: observations.lastSampleAt,
          expected_checks: observations.expectedChecks, actual_checks: observations.actualChecks }, null, 2),
        transition: "public endpoints -> sanitized observations -> bounded conclusions",
        verifier: "HTTP 200 != new capability\nraw hash delta != release or popularity\nnew observed tag keeps publication time + prerelease flag\nfailed fetch / missing sample remain visible\n<answer> no model performance or exhaustive news claim",
        notes: [t("Archived metadata excludes author bylines, local paths and raw error details.", "归档元数据不含作者署名、本地路径或原始错误细节。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("Repeated endpoint samples cannot establish model robustness", "重复网页快照，不能证明模型鲁棒性"),
        subtitle: t("Only retrieval and observed metadata changes are counted.", "仅统计抓取与观察到的元数据变化。"),
        headers: ["SOURCE", "SUCCESS / OBS", "RAW CHANGES", "NEW TAGS"],
        rows: observations.sources.map(row => [row.source, `${row.successfulRetrievals}/${row.observations}`,
          String(row.rawHashChanges), row.newlyObservedReleaseTags === null ? "not_applicable_or_unknown" : String(row.newlyObservedReleaseTags.length)]),
        notes: [t("A zero new-tag count means none observed in this sampled feed window, not no releases anywhere.", "新tag为0，只代表本次采样入口中未观察到，不代表任何地方都没发布。")] },
      { eyebrow: "LATENCY",
        headline: t(`${budget.plannedRuns} planned voice runs remain zero executed runs`, `${budget.plannedRuns}次计划语音实验，实际执行仍为零`),
        subtitle: t("No latency bars can be derived from HTTP freshness or an evaluation budget.", "HTTP新鲜度和评估预算不能推导时延条形图。"),
        unmeasured: true, headers: ["CUSTOMER PATH", "P50 ms", "P95 ms", "STATUS"],
        rows: [["Native duplex candidate", "null", "null", "not_run"],
          ["Existing realtime path", "null", "null", "not_run"],
          ["Controlled cascade", "null", "null", "not_run"]],
        notes: [t("Budget sensitivity: more scenarios increases planned minutes and review effort, not evidence that quality improved.", "预算敏感度：更多场景增加计划分钟和工程，不代表质量已经提高。")] },
      { eyebrow: "MY TAKE",
        headline: t("Adopt a capability only with an owner, acceptance evidence and an exit", "新能力要有owner、验收证据与退出路径"),
        subtitle: t("Watch industry progress without manufacturing a benchmark or news cycle.", "跟踪行业进展，不制造benchmark或新闻日期。"),
        good: [t("Prioritize relevant customer pain", "按客户痛点排优先级"),
          t("Separate stable and beta evidence", "分开稳定与beta证据"),
          t("Budget representative evaluations", "预算代表性验收"),
          t("Keep a tested old path", "保留已验证旧路径")],
        bad: [t("Marketing claims as local results", "宣传结论当本地实测"),
          t("Page churn as hot capability", "页面变化当热门突破"),
          t("Adapter presence as parity", "有适配器就当功能对等"),
          t("Release visibility as rollout approval", "看见发布就批准上线")],
        readiness: "SYNTHETIC DEMO · independently_reproduced=false\nObserved data: public HTTP metadata only\nActual voice/model tests: 0; quality and latency: null\nEvidence: release-observations.snapshot.json\nCode: release-radar.mjs; license: repository LICENSE",
        notes: [t("Production eligibility, contracts, current prices and customer outcomes still require independent confirmation.", "生产准入、合同、当前价格和客户效果仍须独立确认。")] },
    ],
  };
  await writeFile(new URL(`release-radar${zh ? "" : ".en"}.report.json`, import.meta.url),
    JSON.stringify(report, null, 2) + "\n");
}
