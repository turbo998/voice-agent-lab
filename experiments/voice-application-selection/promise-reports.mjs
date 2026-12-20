import { writeFile } from "node:fs/promises";
import { evaluatePromise } from "./promise.mjs";
const base = { currentVersion: 2, requestVersion: 2, authorized: true, writeAction: true,
  commitObserved: true, state: "succeeded" };
const cases = [["complete", {}], ["pending", { state: "pending" }], ["failed", { state: "failed" }],
  ["unknown", { state: "unknown" }], ["unobserved", { commitObserved: false }],
  ["obsolete", { requestVersion: 1 }], ["unauthorized", { authorized: false }]].map(([id, change]) => {
  const input = { ...base, ...change };
  return { id, input, result: evaluatePromise(input), baseline: input.state === "succeeded" };
});
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "slow-tool-promise-reconciliation", title: t("Progress without false completion", "进展不等于完成"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null, cases,
    budget: { minutes: 10000, rate: 0.1, operations: 200, humanMinutes: 500,
      humanRate: 0.5, total: 1450, additionalCalls: 2000, extraWaitSeconds: 6,
      extraMinutes: 200, extraCost: 20 },
    cards: [
      { eyebrow: "HANDS-ON · ASYNC VOICE", headline: t("Progress, facts and completion are separate states", "进展、事实与完成是不同状态"),
        subtitle: t("Deterministic application contract, not provider model evaluation.", "确定性应用契约，不是供应商模型测评。"),
        columns: [{ title: t("Gates", "门控"), lines: ["Current version", "Authorization", "Business state", "Observed write commit"] },
          { title: t("Input", "输入"), code: JSON.stringify(base, null, 2) },
          { title: t("Outputs", "输出"), lines: ["Model calls: 0", "Tokens: not measured", "Audio latency: null", "Final or progress-only"] }],
        notes: [t("SYNTHETIC DEMO · Local predicate tests; no inference hardware or customer records.", "SYNTHETIC DEMO · 本地谓词测试，无推理硬件或客户数据。")] },
      { eyebrow: "SCENARIO: UNOBSERVED COMMIT", headline: t("A succeeded callback still needs business commit evidence", "成功回调仍需业务提交证据"),
        subtitle: t("The injected write has no observed commit.", "注入写操作没有已观察提交。"),
        quote: "Synthetic tool state: succeeded; commitObserved=false",
        decisions: [{ field: "progress", answer: "Checking result", evidence: "application state", action: "Confirm" },
          { field: "completion", answer: "Not permitted", evidence: "missing commit evidence", action: "Reconcile" },
          { field: "retry", answer: "No automatic irreversible retry", evidence: "uncertain prior execution", action: "Send to a human" }],
        notes: [t("No confidence or actual provider behavior was measured.", "未实测confidence或实际供应商行为。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Seven injected states expose three naive completion claims", "七种注入状态暴露三个朴素完成误报"),
        subtitle: t("Baseline checks only state=succeeded; the contract checks current business evidence.", "基线只看state=succeeded；契约检查当前业务证据。"),
        headers: ["SCENARIO", "QUESTION / TASK", "RULE ANSWER", "ACTION"],
        rows: cases.map(x => [x.id, "May say completed?", `${x.result.maySayCompleted}; baseline=${x.baseline}${x.baseline !== x.result.maySayCompleted ? " ✕" : ""}`, x.result.action]),
        notes: [t("These are synthetic controller states, not observed vendor incidents.", "这些是合成控制状态，不是供应商实际事故。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Speech cancellation does not prove transaction cancellation", "停播不证明事务已取消"),
        subtitle: t("Reconcile uncertain results before retrying writes.", "重试写入前先核对不确定结果。"),
        input: JSON.stringify({ state: "unknown", currentVersion: 2, requestVersion: 2 }, null, 2),
        transition: "business verifier",
        verifier: "reject obsolete or unauthorized evidence\npending => progress only\nfailed => report failure\nunknown / missing commit => reconcile\n<answer> report only current verified result",
        notes: [t("Production needs authenticated events, durable state and idempotency.", "生产需事件认证、持久化和幂等。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Input-order invariance is not semantic robustness", "输入顺序一致不是语义鲁棒性"),
        subtitle: t("Only deterministic cases were exercised.", "仅运行确定性案例。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Current success", "true", "true", "0 Boolean change"],
          ["Unknown result", "false", "false", "0 Boolean change"],
          ["Noisy spoken correction", "pending", "pending", "not measured"]],
        notes: [t("The first rows reflect pure predicate input ordering. Audio correction remains untested.", "前两行仅为纯谓词输入顺序；音频更正仍未测。")] },
      { eyebrow: "LATENCY", headline: t("Parallel readiness removes a synthetic 500ms dependency", "并行就绪消除合成500ms串行依赖"),
        subtitle: t("Synthetic final-answer budgets; progress audio is measured separately in a real PoC.", "合成最终答案预算；真实PoC另测安抚首音。"),
        primaryLabel: "Parallel", baselineLabel: "Serial",
        rows: [{ label: "1 queued session", primaryMs: 1820, baselineMs: 2320 },
          { label: "10 queued sessions", primaryMs: 2000, baselineMs: 2500 },
          { label: "50 queued sessions", primaryMs: 2800, baselineMs: 3300 }],
        notes: [t("Base final budget 1800/2300ms plus 20ms per queued session. Not observed P50/P95 or capacity.",
          "基础最终预算1800/2300ms，加每排队会话20ms；非实测P50/P95或容量。")] },
      { eyebrow: "MY TAKE", headline: t("Six extra seconds on 2,000 calls add 200 billed minutes", "2,000通各多等6秒，增加200计费分钟"),
        subtitle: t("Synthetic added cost USD 20 at USD 0.10/min; baseline budget USD 1,450.", "合成费率USD 0.10/min，增量USD20；基准预算USD1,450。"),
        good: [t("Bounded factual progress", "有上限的真实进展"), t("Current-version receipts", "当前版本证据"),
          t("Unknown-result reconciliation", "未知结果核对"), t("Spoken/CRM consistency", "口播与CRM一致")],
        bad: [t("Submit equals complete", "提交等于完成"), t("Infinite filler loops", "无限等待话术"),
          t("Irreversible retry after timeout", "超时后重试不可逆动作"), t("Old callbacks overwrite corrections", "旧回调覆盖更正")],
        readiness: "SYNTHETIC DEMO · pure predicate PoC\nSeven cases; naive succeeded-only baseline has three false completions\nNo provider calls or audio benchmark\nUSD 1,450 baseline + USD 20 hypothetical incremental waiting\nLicensing/consent and production adapters required\nLicense: repository LICENSE",
        notes: [t("Extra waiting is incremental beyond the planned minutes; do not double-count existing hold time.", "额外等待指基准分钟之外的增量，不能重复计算已包含等待。")] },
    ],
  };
  await writeFile(new URL(`./promise${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
