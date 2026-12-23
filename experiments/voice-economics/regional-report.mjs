import { writeFile } from "node:fs/promises";
import { regionalBudget, regionalCallPlan } from "./regional.mjs";

const request = { kind: "new_call", allowedRegions: ["region-a", "region-b"],
  expectedProfile: "support-v1", businessOutcome: "none", recoveryIdentityReady: false };
const regions = [
  { id: "region-a", priority: 1, healthy: true, profile: "support-v1",
    freeMediaSessions: 100, freeAgentSessions: 60, freeModelSessions: 50, newStartsAvailable: 45 },
  { id: "region-b", priority: 2, healthy: true, profile: "support-v1",
    freeMediaSessions: 80, freeAgentSessions: 60, freeModelSessions: 40, newStartsAvailable: 50 },
];
const outage = regions.map((r, i) => ({ ...r, healthy: i !== 0 }));
const cases = [
  { name: "normal new call", request, regions },
  { name: "primary region down", request, regions: outage },
  { name: "primary-only policy", request: { ...request, allowedRegions: ["region-a"] }, regions: outage },
  { name: "active session, identity pending", request: { ...request, kind: "active_recovery", businessOutcome: "unknown" }, regions: outage },
  { name: "active session, recovery prepared", request: { ...request, kind: "active_recovery", businessOutcome: "unknown", recoveryIdentityReady: true }, regions: outage },
].map(c => ({ ...c, result: regionalCallPlan(c.request, c.regions) }));
const budgetInput = { minutes: 10000, rate: 0.08, primaryFixed: 200, standbyFixed: 200, replicatedState: 100, exercises: 150 };
const budget = regionalBudget(budgetInput);
const alternatives = [
  { name: "single region", input: { ...budgetInput, standbyFixed: 0, replicatedState: 0, exercises: 100 } },
  { name: "warm standby", input: budgetInput },
  { name: "active-active", input: { ...budgetInput, replicatedState: 150, exercises: 200 } },
].map(a => ({ ...a, budget: regionalBudget(a.input) }));
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = { topic: "regional-voice-session-recovery", title: t("Routing new calls is not moving active voice sessions", "区域语音容灾：新呼叫可改道，不代表活跃会话已迁移"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-24", provider_calls: 0, actual_reservations: 0,
    first_audio_latency_ms: null, measured_rto_seconds: null, measured_rpo_seconds: null,
    request, regions, cases, budgetInput, budget, alternatives,
    sources: ["https://docs.livekit.io/deploy/admin/regions/region-pinning/",
      "https://docs.livekit.io/deploy/admin/regions/agent-deployment/",
      "https://docs.pipecat.ai/pipecat-cloud/guides/regions",
      "https://learn.microsoft.com/en-us/azure/ai-services/speech-service/resiliency-and-recovery-plan",
      "https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio-websockets"],
    cards: [
      { eyebrow: "HANDS-ON · REGIONAL RESILIENCE", headline: t("New-call routing and active-session recovery need separate runbooks", "新呼叫路由与活跃会话恢复，需要两份运行手册"),
        subtitle: t("Same reviewed model profile; this study does not switch model or voice components.", "保持同一已审配置，本题不切换模型或语音组件。"),
        columns: [{ title: t("Gates", "门控"), lines: ["Permitted processing region", "Whole-path health and capacity", "Trusted identity/context recovery", "Original business outcome reconciliation"] },
          { title: t("Input", "输入"), code: JSON.stringify({ primary: "down", backup: "region-b", model_slots: 40, mode: "new_call" }, null, 2) },
          { title: t("Output", "结果"), lines: ["Backup planning budget: 40", "Actual connected calls: 0", "RTO / RPO: null", `USD ${budget.total} scenario`] }],
        notes: [t("SYNTHETIC DEMO · Candidate planning only, no atomic reservation, traffic, outage or provider tests.", "SYNTHETIC DEMO · 仅候选规划，无原子预留、真实流量、故障或供应商测试。")] },
      { eyebrow: "SCENARIO: PRIMARY OUTAGE", headline: t("An available backup is still ineligible if processing policy forbids it", "备区可用，处理地域策略不允许也不能接"),
        subtitle: t("Regional permission is a hard constraint, not a latency preference.", "地域许可是硬约束，不是时延偏好。"),
        quote: t("A contact center loses its primary region while new calls and unfinished business operations coexist.", "联络中心主区故障，新来电与未完成业务操作同时存在。"),
        decisions: [{ field: "new call", answer: "region-b candidate; 40 planning slots", evidence: "synthetic min of media/agent/model/start budgets", action: "Confirm" },
          { field: "primary-only policy", answer: "no permitted candidate", evidence: "cannot bypass processing policy", action: "Send to a human" },
          { field: "existing active call", answer: "explicit reestablishment plan, not migration", evidence: "identity/context/business gates remain", action: "Confirm" }],
        notes: [t("No confidence or customer-visible recovery time was measured.", "未测confidence或客户可见恢复时间。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Five fixtures keep admission, recovery and business writes distinct", "五个样例分开候选准入、会话恢复与业务写入"),
        subtitle: t("Local deterministic planning, not platform failover certification.", "本地确定性规划，不是平台容灾认证。"),
        headers: ["SCENARIO", "QUESTION / TASK", "OUTPUT", "ACTION"],
        rows: cases.map(c => [c.name, c.request.kind, c.result.candidate ?? "none", c.result.action]),
        notes: [t("✕ A forbidden inference is 'gateway failover means no lost active audio or duplicate business action'.", "✕禁止推论：网关改道就代表活跃音频无损且业务不重复。"),
          t("Every candidate remains not_reserved until a real admission mechanism commits capacity.", "实际准入机制提交容量前，候选始终not_reserved。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("Preserve the original operation ledger across a new media session", "媒体可重建，原业务操作台账不能重开"),
        subtitle: t("A new connection is not permission to replay an unknown write.", "新连接不是重放未知写入的许可。"),
        input: JSON.stringify({ kind: "active_recovery", businessOutcome: "unknown",
          recoveryIdentityReady: true, allowedRegions: ["region-a", "region-b"] }, null, 2),
        transition: "regional policy and recovery planner",
        verifier: "filter permitted region + reviewed profile + health\ncheck media/agent/model/start budgets separately\nreestablish trusted media/model context explicitly\nfence old writer and reconcile original operation\n<answer> no seamless-migration or business-replay claim",
        notes: [t("The planner does not implement leases, checkpoints, live SDK recovery or external write reconciliation.", "规划器不实现租约、checkpoint、SDK恢复或外部写对账。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Removing backup quota or permission correctly removes the candidate", "撤去备区额度或许可，候选随之消失"),
        subtitle: t("Policy/capacity perturbation, not an outage experiment.", "策略/容量扰动，不是真实故障实验。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Region allowed", "A+B", "A only; A down", "candidate → none"],
          ["Backup model slots", "40", "0", "candidate → none"],
          ["Input region order", "A,B", "B,A", "0 candidate change"],
          ["Business write unknown", "pending reconciliation", "new media session", "still held"]],
        notes: [t("A region label alone does not establish media, inference, storage and business-data residency.", "单一region标签不证明媒体、推理、存储和业务数据全部驻留。")] },
      { eyebrow: "LATENCY", headline: t("Real recovery and data-loss objectives remain unmeasured", "真实恢复与数据丢失目标尚未量测"),
        subtitle: t("No fabricated RTO, RPO or interrupted-audio bars.", "不编造RTO、RPO或中断音频条形图。"),
        unmeasured: true, headers: ["PATH", "NEW-CALL RTO", "ACTIVE RECOVERY", "RPO"],
        rows: [["Single region", "null", "null", "null"],
          ["Warm standby", "null", "null", "null"],
          ["Active-active", "null", "null", "null"]],
        notes: [t("Exercise failure detection, routing, quota, identity, context and business receipts under actual conditions.", "按真实条件演练检测、路由、额度、身份、上下文与业务收据。")] },
      { eyebrow: "MY TAKE", headline: t("Standby capacity costs money before it proves recovery", "备用容量先产生成本，演练后才有恢复证据"),
        subtitle: t("Synthetic monthly budgets: USD1,100 single, USD1,450 warm, USD1,550 active-active.", "合成月预算：单区USD1,100、温备USD1,450、双活USD1,550。"),
        good: [t("Permitted-region runbooks", "获准地域运行手册"), t("Prequalified complete paths", "预验完整备区路径"), t("Explicit active-call recovery", "显式活跃会话恢复"), t("Original business ledger", "原业务台账")],
        bad: [t("Pinning means automatic failover", "pinning等于自动容灾"), t("DNS switch means active migration", "DNS切换等于活跃迁移"), t("Backup models imply quota", "备模型等于有额度"), t("Replay unknown writes", "重放未知写入")],
        readiness: "SYNTHETIC DEMO · no traffic, regional failure or SLA measurements\nAll regions/quotas/costs are fixtures, not actual tenant capacity\nCode: regional.mjs; tests: regional.test.mjs\nOffline workbench has no cloud calls or real policy authority\nLicense: repository LICENSE",
        notes: [t("This is regional routing/recovery, not the separate component/model fallback decision.", "本题为地域路由/恢复，不替代组件或模型fallback选型。")] },
    ] };
  await writeFile(new URL(`./regional${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
