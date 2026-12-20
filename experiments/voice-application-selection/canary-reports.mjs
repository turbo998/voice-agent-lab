import { writeFile } from "node:fs/promises";
import { evaluateCanary, zeroFailureUpperBound } from "./canary.mjs";
const base = { validTrials: 300, failures: 0, runnerErrors: 0, criticalCasesPassed: true,
  fallbackReserved: true, targetFailureRate: 0.01, confidence: 0.95 };
const samples = [50, 100, 300].map(n => ({ n, bound: zeroFailureUpperBound(n, 0.95) }));
const cases = [["few-trials", { validTrials: 100 }], ["ideal-fixture", {}],
  ["runner-error", { runnerErrors: 1 }], ["critical-missing", { criticalCasesPassed: false }],
  ["fallback-missing", { fallbackReserved: false }], ["no-trials", { validTrials: 0 }]].map(([id, change]) => ({
    id, input: { ...base, ...change }, result: evaluateCanary({ ...base, ...change }),
  }));
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "voice-canary-evidence-capacity", title: t("Voice rollout evidence", "语音灰度证据"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null, samples, cases,
    budget: { userMinutes: 10000, candidateShare: 0.05, stableRate: 0.095, candidateRate: 0.125,
      shadowMinutes: 1000, shadowRate: 0.08, reviewMinutes: 100, reviewRate: 0.5, fixed: 300, total: 1395 },
    cards: [
      { eyebrow: "HANDS-ON · VOICE ROLLOUT", headline: t("Zero failures are not zero risk", "零失败不是零风险"),
        subtitle: t("Synthetic evidence math, not a production model benchmark.", "合成证据数学，不是生产模型测评。"),
        columns: [{ title: t("Required evidence", "必要证据"), lines: ["Valid evaluation runs", "Critical cases", "Business state/speech", "Reserved fallback"] },
          { title: t("Input", "输入"), code: JSON.stringify({ validTrials: 100, failures: 0, confidence: 0.95 }, null, 2) },
          { title: t("Outputs", "输出"), lines: ["Model calls: 0", "Audio latency: null", `100 trials: ${(samples[1].bound * 100).toFixed(2)}% upper bound`, "Human review, not auto-release"] }],
        notes: [t("SYNTHETIC DEMO · Local iid Bernoulli example; no inference hardware.", "SYNTHETIC DEMO · 本地iid Bernoulli例子，无推理硬件。")] },
      { eyebrow: "SCENARIO: ZERO OF ONE HUNDRED", headline: t("100 zero-failure trials still permit a 2.95% upper bound", "100次零失败仍有2.95%概率上界"),
        subtitle: t("One-sided 95% under ideal iid assumptions.", "理想iid假设下单侧95%。"),
        quote: "Synthetic counts: validTrials=100, failures=0; real provider trials=0",
        decisions: [{ field: "statistical bound", answer: `${(samples[1].bound * 100).toFixed(2)}%`, evidence: "synthetic sample math, not model confidence", action: "Collect evidence" },
          { field: "target", answer: "1% illustrative target", evidence: "policy assumption", action: "Confirm" },
          { field: "release", answer: "No automatic release", evidence: "human/critical/capacity checks", action: "Send to a human" }],
        notes: [t("No real failure probability or production readiness is established.", "不证明真实失败概率或生产就绪。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Six synthetic gates separate evidence from release authority", "六种合成门控分离证据与发布权限"),
        subtitle: t("Deterministic calculator tests, not live deployment.", "确定性计算器测试，不是真实部署。"),
        headers: ["SCENARIO", "QUESTION / TASK", "RULE ANSWER", "ACTION"],
        rows: cases.map(x => [x.id, "Ready for automatic release?", "Never", x.result.action]),
        notes: [t("✕ Runner errors, missing critical cases or fallback cannot be hidden by a good average.", "✕ 运行器错误、关键案例或回退缺失不能被高均分掩盖。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Sample bounds cannot replace critical-case and capacity gates", "样本上界不能替代关键案例与容量门控"),
        subtitle: t("No valid trials or nonzero failures keep this zero-failure bound null.", "无有效试验或有失败，该零失败上界保持null。"),
        input: JSON.stringify(base, null, 2),
        transition: "evidence verifier",
        verifier: "(1-p)^N = 1-confidence\np_upper = 1-(1-confidence)^(1/N)\ncheck runner, critical cases and fallback\nnonzero failures => zero-failure bound not applicable\n<answer> collect/remediate or manual review",
        notes: [t("Real calls violate ideal independence through drift, correlation and selection bias.", "真实通话可能因漂移、相关性与选择偏差不满足理想独立性。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Aggregate counts can hide a small language subgroup", "总样本量可能掩盖小语种子组"),
        subtitle: t("Synthetic zero-failure subgroup math, not observed language quality.", "合成零失败子组数学，不是实测语种质量。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [10, 50, 100].map(n => ["300 aggregate → " + n + " subgroup",
          (zeroFailureUpperBound(300, 0.95) * 100).toFixed(2) + "%",
          (zeroFailureUpperBound(n, 0.95) * 100).toFixed(2) + "%",
          ((zeroFailureUpperBound(n, 0.95) - zeroFailureUpperBound(300, 0.95)) * 100).toFixed(2)]),
        notes: [t("Stratify actual customer languages and high-risk tasks instead of diluting them with easy examples.", "按真实客户语种与高风险任务分层，不用简单案例稀释。")] },
      { eyebrow: "LATENCY", headline: t("Five QA workers change only a synthetic replay schedule", "五个QA worker只改变合成重放调度"),
        subtitle: t("2,000ms per independent replay; not audible response latency.", "每独立重放2,000ms；非可听响应延迟。"),
        primaryLabel: "Five workers", baselineLabel: "Serial",
        rows: [1, 10, 50].map(n => ({ label: `${n} replay jobs`, primaryMs: Math.ceil(n / 5) * 2000, baselineMs: n * 2000 })),
        notes: [t("Synthetic wall-time budget, no measured median/P95. Parallelism must respect actual provider quotas.", "合成wall-time预算，未测中位数/P95；并行需服从实际配额。")] },
      { eyebrow: "MY TAKE", headline: t("Shadow and review add USD 130 to the illustrative budget", "影子与审阅给示例预算增加USD 130"),
        subtitle: t("Full synthetic 10,000-user-minute total: USD 1,395.", "10,000用户分钟的合成总额USD 1,395。"),
        good: [t("Independent holdouts", "独立保留集"), t("Task/state/speech evidence", "任务/状态/口播证据"),
          t("Hard admission and fallback", "硬准入与回退"), t("Versioned human release review", "版本化人工发布评审")],
        bad: [t("Zero samples mean zero risk", "零样本当零风险"), t("Hide runner failures", "隐藏运行失败"),
          t("Traffic percent equals capacity", "流量比例当容量"), t("Abrupt active-call termination", "突然终止在途通话")],
        readiness: "SYNTHETIC DEMO · no real provider trials\n9,500 stable + 500 candidate user minutes\n1,000 extra shadow minutes; 100 review minutes\nHypothetical full budget USD 1,395\nStatistical math is not compliance or release approval\nLicense: repository LICENSE",
        notes: [t("Record invalid runs and critical failures separately; real prices and task evidence remain pending.", "运行失效与关键失败分别记录；真实价格与任务证据仍待验证。")] },
    ],
  };
  await writeFile(new URL(`./canary${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
