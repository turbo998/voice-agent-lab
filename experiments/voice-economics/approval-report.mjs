import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { Business } from "../../apps/retell-demo/server/business.ts";
import { MemoryStore } from "../../apps/retell-demo/server/store.ts";
import { LabError } from "../../packages/business-core/contracts.ts";

const store = new MemoryStore(), business = new Business(store), owner = "demo-operator";
const { session } = await business.createSession(owner, "demo-sg");
await business.execute("draft_support_ticket", { product_id: "cam-air",
  summary: "Synthetic request requiring an independently approved operator action." }, session.id);
const draft = Object.values((await store.read()).drafts)[0];
assert.ok(draft);
const commit = () => business.execute("commit_approved_ticket",
  { draft_id: draft.id, version: draft.version }, session.id);
async function expectedDenial(code, action) {
  try { await action(); } catch (error) {
    if (error instanceof LabError && error.code === code) return code;
    throw error;
  }
  throw new Error(`expected ${code}, but operation was not denied`);
}
const checks = [
  { case: "spoken request without operator approval", result: await expectedDenial("APPROVAL_REQUIRED", commit) },
  { case: "different operator", result: await expectedDenial("SESSION_NOT_FOUND",
    () => business.approve(draft.id, draft.version, "other-operator")) },
  { case: "wrong draft revision", result: await expectedDenial("VERSION_CONFLICT",
    () => business.approve(draft.id, draft.version + 1, owner)) },
];
await business.approve(draft.id, draft.version, owner);
await Promise.all([commit(), commit(), commit()]);
const ticketsAfterRetries = Object.keys((await store.read()).tickets).length;
assert.equal(ticketsAfterRetries, 1);
checks.push({ case: "three approved retries", result: "one synthetic ticket" });
await business.execute("draft_support_ticket", { product_id: "plug-mini",
  summary: "Second synthetic request with operator approval later withdrawn." }, session.id);
const revoked = Object.values((await store.read()).drafts).find(d => d.id !== draft.id);
assert.ok(revoked);
await business.approve(revoked.id, revoked.version, owner);
await business.approve(revoked.id, revoked.version, owner, true);
checks.push({ case: "approval withdrawn", result: await expectedDenial("APPROVAL_REQUIRED",
  () => business.execute("commit_approved_ticket", { draft_id: revoked.id, version: revoked.version }, session.id)) });

const budgetInput = { assistantMinutes: 10000, minutesPerTask: 5, sensitiveFraction: 0.15,
  approvalWaitMinutes: 0.75, voiceRate: 0.08, approvalEventRate: 0.01,
  identityPolicyAllocation: 250, integrationAllocation: 300 };
const b = budgetInput, approvals = b.assistantMinutes / b.minutesPerTask * b.sensitiveFraction;
const budget = { baseVoice: b.assistantMinutes * b.voiceRate, waitVoice: approvals * b.approvalWaitMinutes * b.voiceRate,
  approvalEvents: approvals * b.approvalEventRate, identityPolicy: b.identityPolicyAllocation, integration: b.integrationAllocation };
budget.total = Object.values(budget).reduce((a, v) => a + v, 0);
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = { topic: "voice-to-secure-screen-approval", title: t("Voice requests are not sensitive-action approvals", "员工语音助手：说出请求不等于批准敏感动作"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-24", provider_calls: 0, real_identity_provider_calls: 0,
    first_audio_latency_ms: null, measured_mfa_success: null,
    checks, ticketsAfterRetries, budgetInput, approvals, budget,
    reused_code: ["apps/retell-demo/server/business.ts", "apps/retell-demo/server/store.ts"],
    sources: ["https://learn.microsoft.com/en-us/entra/identity-platform/developer-guide-conditional-access-authentication-context",
      "https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-enduser-authentication",
      "https://docs.livekit.io/frontends/build/authentication/"],
    cards: [
      { eyebrow: "HANDS-ON · EMPLOYEE ASSISTANT", headline: t("Conversation identity, step-up and transaction approval are separate gates", "会话身份、增强认证与交易批准，是三道不同门"),
        subtitle: t("Reuse the repository's synthetic Business model; no identity service is implemented.", "复用仓库合成Business模型，不实现身份服务。"),
        columns: [{ title: t("Boundaries", "边界"), lines: ["Room access ≠ business authority", "MFA ≠ approval of this draft", "Server owns sensitive action", "Business receipt ≠ spoken yes"] },
          { title: t("Input", "输入"), code: JSON.stringify({ draft: "synthetic", version: 1, approval: "separate operator surface" }, null, 2) },
          { title: t("Evidence", "证据"), lines: [`${checks.length} local checks`, "3 retries → 1 ticket", "Real IdP calls: 0", `USD ${budget.total} scenario`] }],
        notes: [t("SYNTHETIC DEMO · MemoryStore ticket workflow only; no employee system, MFA or production identity claim.", "SYNTHETIC DEMO · 仅MemoryStore工单流程；无员工系统、MFA或生产身份验证。")] },
      { eyebrow: "SCENARIO: SENSITIVE REQUEST", headline: t("A voice assistant prepares; a verified business surface approves", "语音助手准备草稿，可信业务界面批准"),
        subtitle: t("Authenticate the person, then authorize the exact action and draft.", "先核验人，再授权具体动作与草稿。"),
        quote: t("Please prepare this request. I will review the exact details on the authenticated screen.", "请准备这个请求，我会在已认证界面核对具体内容。"),
        decisions: [{ field: "voice request", answer: "Draft only", evidence: "local APPROVAL_REQUIRED before approval", action: "Confirm" },
          { field: "step-up", answer: "Identity policy, not transaction consent", evidence: "requires actual configured IdP policy", action: "Confirm" },
          { field: "execution", answer: "Exact draft + authorized principal + current approval", evidence: "server-side business gate", action: "Send to a human" }],
        notes: [t("No model confidence, MFA reliability or real approval UX has been measured.", "未测模型confidence、MFA可靠性或真实审批UX。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Five local checks reuse existing approval and retry behavior", "五个本地检查复用既有审批与重试行为"),
        subtitle: t("A synthetic ticket demonstration, not coverage of an expense/payment connector.", "合成工单演示，不覆盖报销或付款连接器。"),
        headers: ["SCENARIO", "QUESTION / TASK", "LOCAL RESULT", "ACTION"],
        rows: checks.map(c => [c.case, "Existing Business gate", c.result,
          c.result === "one synthetic ticket" ? "Keep receipt" : "Denied ✕"]),
        notes: [t("✕ Marks expected denied fixtures, not a discovered vulnerability.", "✕为预期拒绝样例，不是发现的漏洞。"),
          t("HTTP authentication, CSRF, tenant isolation, real IdP and atomic external writes require their own verification.", "HTTP认证、CSRF、租户隔离、真实IdP与外部原子写另行验证。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("The LLM never receives a tool that grants itself approval", "LLM不获得给自己授权的工具"),
        subtitle: t("Business.execute and Business.approve are separate existing operations.", "复用既有Business.execute与Business.approve分离。"),
        input: JSON.stringify({ voice_tool: "draft_support_ticket", commit_args: ["draft_id", "version"],
          approval_surface: "authenticated operator", tokens_in_prompt: false }, null, 2),
        transition: "trusted identity + business authorization + receipt",
        verifier: "validate identity with established libraries outside the model\ncheck resource/action/policy and required step-up\nshow exact draft on trusted business UI\napprove current draft, not arbitrary future requests\n<answer> commit once; reconcile unknown external outcome",
        notes: [t("The demonstration does not implement claims validation, token issuance or unknown external-write recovery.", "演示不实现claims验证、token签发或未知外部写恢复。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Approval does not survive owner, revision or revocation changes", "批准不能跨主体、版本或撤回状态使用"),
        subtitle: t("Local application behavior only, not a cryptographic or penetration assessment.", "仅本地应用行为，不是密码学或渗透评估。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Current approved draft", "allowed", "other operator denied", "not a score"],
          ["Version 1", "reviewable", "version 2 denied", "not a score"],
          ["Approved", "current", "revoked denied", "not a score"],
          ["Retry", "one attempt", "three → one ticket", "0 extra tickets"]],
        notes: [t("A room/agent handoff cannot transfer business authority by itself.", "房间或Agent handoff本身不转移业务权限。")] },
      { eyebrow: "LATENCY", headline: t("Human approval time is not a speech-model latency regression", "人工批准等待，不是语音模型时延退化"),
        subtitle: t("Measure audible response, secure-screen readiness and business completion separately.", "可听响应、安全界面就绪与业务完成分别量测。"),
        unmeasured: true, headers: ["EVENT", "OBSERVED TIME", "CLOCK", "STATUS"],
        rows: [["Meaningful audio", "null", "client", "not_measured"],
          ["Step-up / review", "null", "trusted UI", "not_measured"],
          ["Verified business receipt", "null", "business backend", "not_measured"]],
        notes: [t("Do not subtract a user's review time to advertise an end-to-end business SLA.", "不能删掉用户审阅时间来宣传端到端业务SLA。")] },
      { eyebrow: "MY TAKE", headline: t(`USD ${budget.total} includes assumed approval wait and identity allocation`, `合成USD${budget.total}计入审批等待与身份分摊`),
        subtitle: t("10,000 assistant minutes; 300 assumed approvals and 225 wait minutes.", "10,000助手分钟；假设300次审批、225分钟等待。"),
        good: [t("Known authenticated business surface", "已知可信业务界面"), t("Action-scoped approval", "动作范围批准"), t("Minimal model context", "最小模型上下文"), t("Current policy and receipts", "当前政策与收据")],
        bad: [t("Spoken yes as MFA", "口头yes当MFA"), t("Room token as CRM permission", "房间token当CRM权限"), t("Maker credentials for all users", "所有用户共用作者高权限"), t("Token/OTP read aloud to the model", "把token/验证码读给模型")],
        readiness: "SYNTHETIC DEMO · no IdP, employee, payment or external write\nReuse existing Business + MemoryStore; no new auth protocol\nRates and wait times assumed; licenses/contracts not quoted\nRun: node --import tsx experiments/voice-economics/approval-report.mjs\nLicense: repository LICENSE",
        notes: [t("Identity assurance, authorization and transaction intent must all be independently satisfied.", "身份可信度、授权与交易意图必须分别满足。")] },
    ] };
  await writeFile(new URL(`./approval${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
