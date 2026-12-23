import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { reviewStagingBoundary, reviewTestSlots, stagingBudget, stagingBudgetInput, stagingCases } from "./staging-boundary.mjs";

const cases = stagingCases.map(item => ({ ...item, result: reviewStagingBoundary(item.input) }));
const budgets = [stagingBudgetInput, { ...stagingBudgetInput, audioMinutes: null }]
  .map(input => ({ input, result: stagingBudget(input) }));
const concurrency = [1, 10, 40].map(requested => {
  const input = { limit: 20, productionReserved: 18, otherTestsActive: 0, requested };
  return { input, result: reviewTestSlots(input) };
});
const hashes = {};
for (const name of ["staging-boundary.mjs", "staging-boundary-controller.mjs", "staging-boundary-page.json", "staging-boundary-architecture.json"]) {
  hashes[name] = createHash("sha256").update((await readFile(new URL(name, import.meta.url), "utf8")).replaceAll("\r\n", "\n")).digest("hex");
}
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-staging-boundary", title: t("Staging names do not establish isolation", "staging名称，不建立隔离证明"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_deployments: 0, actual_secrets_read: 0, actual_isolation_proof: null, first_audio_latency_ms: null,
    sourceInputSha256: hashes, cases, budgets, concurrency, verified_date: "2026-12-24",
    sources: ["https://docs.livekit.io/deploy/agents/deployments.md", "https://docs.livekit.io/deploy/agents/managing-deployments.md",
      "https://docs.livekit.io/deploy/admin/quotas-and-limits.md", "https://docs.livekit.io/reference/api/projects/keys/"],
    cards: [
      { eyebrow: "HANDS-ON · ENTERPRISE UAT",
        headline: t("1 staging name does not isolate routing, credentials and lifecycle", "1个staging名称，不隔离路由、凭据与生命周期"),
        subtitle: t("Choose a trust boundary before choosing a convenient deployment command.", "先选信任边界，再选方便的部署方式。"),
        columns: [
          { title: t("Options", "路径"), lines: ["Same-agent deployment", "Separate test project", "Self-hosted test"] },
          { title: t("Review contract", "评审输入"), code: '{"route":"verified",\n"data":"synthetic",\n"secrets":"reviewed",\n"operations":0}' },
          { title: t("Unknown", "未测"), lines: ["Actual isolation: null", "Session survival: null", "First audio: null", "Cloud changes: 0"] },
        ], notes: [t("SYNTHETIC DEMO · No deployment, source upload, key listing or credential access.",
          "SYNTHETIC DEMO · 不部署、不上传、不列密钥、不读取凭据。")] },
      { eyebrow: "SCENARIO: STAGING IS READY",
        headline: t("Named deployments currently share an agent's secrets", "同Agent命名部署，当前共享secret集合"),
        subtitle: t("Traffic separation is not a hard credential boundary.", "流量分开，不等于凭据硬隔离。"),
        quote: t("Can UAT safely use a staging deployment merely because production traffic goes elsewhere?",
          "生产流量走另一边，是否就能放心把UAT放在staging？"),
        decisions: [
          { field: "Credentials", answer: t("Review the actual shared trust boundary", "核验真实共享信任边界"), evidence: "a key prefix does not deny other keys", action: "Confirm" },
          { field: "Routing", answer: t("Verify the namespace-capable SDK", "核验支持部署命名空间的SDK"), evidence: "older workers can register as production", action: "Confirm" },
          { field: "Live calls", answer: t("Non-production redeploy disconnects them", "非生产重部署会断开活跃通话"), evidence: "production drain is not inherited", action: "Send to a human" },
        ], notes: [t("These facts are documented capabilities, not a penetration test or actual tenant inspection.",
          "这是公开能力边界，不是渗透测试或实际租户检查。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("7 local plans keep routing and missing evidence as review gates", "7个本地计划，保留路由与缺失证据门禁"),
        subtitle: t("A true fixture flag is not independent operational proof.", "fixture中的true，不是独立运行证明。"),
        headers: ["CASE", "OPTION", "BLOCKERS", "ACTION"],
        rows: cases.map(item => [item.id, item.input.mode, String(item.result.blockers.length),
          item.result.blockers.length ? "Hold" : "Human review"]),
        notes: [t("No actual cloud operation or secret access occurs, including in the reviewable case.",
          "包括可评审样例在内，所有案例都不操作云或读取密钥。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("Missing deployment metrics are not zero errors", "没有部署指标，不是0错误"),
        subtitle: t("Built-in Agent Insights currently emits production metrics only.", "当前内置Agent Insights只由production发指标。"),
        input: JSON.stringify({ target: "explicit test scope", backend: "synthetic", telemetry: "review per environment", operations: 0 }, null, 2),
        transition: "local checklist, not a deployment controller",
        verifier: "Verify project / agent / deployment routing\nReview operator and credential scopes\nIsolate tool backends and test data\nQualify warm / sleep / redeploy / drain behavior\nCapture explicit per-environment evidence\n<answer> human review only; actual proof null",
        notes: [t("Separate projects and self-hosting still need real IAM, data, model-key and lifecycle verification.",
          "独立项目、自托管仍需真实核验IAM、数据、模型密钥与生命周期。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("Changing a shared-trust requirement to hard isolation must hold the plan", "共享信任改成硬隔离要求，计划必须暂停"),
        subtitle: t("The deployment name did not change; the acceptance requirement did.", "名称未变，验收要求已变。"),
        headers: ["REQUIREMENT", "ORIGINAL PLAN", "PERTURBED PLAN", "CHANGE (PTS)"],
        rows: [["Secret boundary", "shared trust review", "hard isolation: hold", "not a score"],
          ["Session survival", "interruptible", "must survive: hold", "not a score"],
          ["Idle behavior", "sleep acceptable", "always warm: hold", "not a score"],
          ["Actual isolation", "null", "null", "not executed"]],
        notes: [t("No empirical isolation strength ranking is inferred.", "不据此虚构实际隔离强度排名。")] },
      { eyebrow: "LATENCY",
        headline: t("A declared 20-slot pool minus 18 reserved leaves 2 test slots", "声明20个槽位、预留18个后，只余2个测试槽位"),
        subtitle: t("Hypothetical session pool, not discovered quota or measured latency.", "假设会话资源池，不是探测额度或实测时延。"),
        unmeasured: true, headers: ["TEST REQUEST", "AVAILABLE", "PLAN", "OBSERVED P95"],
        rows: concurrency.map(item => [String(item.input.requested), String(item.result.available),
          item.result.status === "review-test-load" ? "Review" : "Hold", "not measured"]),
        notes: [t("Deployment count, model concurrency and RPM/TPM are different limits. No capacity is reserved here.",
          "部署数量、模型并发与RPM/TPM是不同限制。本研究不预留容量。")] },
      { eyebrow: "MY TAKE",
        headline: t("USD 320.96 is a specified test subtotal, not an isolated environment", "USD 320.96是测试小计，不是隔离环境"),
        subtitle: t("All rates are hypothetical; plan fees remain unpriced.", "费率全是假设，套餐费用仍未报价。"),
        good: [t("Shared-trust synthetic tests", "共享信任合成测试"), t("Separately verified project controls", "逐项核验独立项目"), t("Explicit lifecycle acceptance", "显式生命周期验收"), t("Environment-specific telemetry", "环境维度遥测")],
        bad: [t("Prefix means credential isolation", "前缀当凭据隔离"), t("Paid staging stays warm", "付费staging当常暖"), t("Non-prod inherits drain", "非生产继承drain"), t("Missing metrics mean no errors", "无指标当无错误")],
        readiness: "SYNTHETIC PLAN · cloud changes / key reads / model calls:0\nTest audio200min *0.10 + awake12h *0.08 + upkeep300\nSpecified subtotal320.96; plan fees and full TCO:null\nActual isolation / P95 / session survival:null\nLicense: repository LICENSE; Azure art retains its terms",
        notes: [t("Late source-only round; frozen fourteen-topic homepage payload is unchanged.",
          "晚轮次仅归档源仓；冻结十四题主页payload不变。")] },
    ],
  };
  await writeFile(new URL(`staging-boundary${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
