import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const source = (await readFile(new URL("./regional.mjs", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const sourceHash = createHash("sha256").update(source).digest("hex");
const report = JSON.parse(await readFile(new URL("./regional.en.report.json", import.meta.url), "utf8"));
const code = source.replace(/^export /gm, "").replaceAll("</script", "<\\/script");
const defaults = JSON.stringify({ request: report.request, regions: report.regions, budget: report.budgetInput });
const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'">
<title>区域语音容灾工作台 / Regional voice resilience</title>
<script>
  (() => {
    const param = new URLSearchParams(window.location.search).get("scoutTheme");
    const theme =
      param || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
  })();
</script>
<style>
:root {
  color-scheme: light;
  --cp-bg: #f7f4ef;
  --cp-bg-elevated: #fcfbf8;
  --cp-surface: #ffffff;
  --cp-surface-soft: #f5f5f5;
  --cp-border: #dedede;
  --cp-border-strong: #919191;
  --cp-text: #242424;
  --cp-text-muted: #5c5c5c;
  --cp-text-soft: #6f6f6f;
  --cp-accent: #b11f4b;
  --cp-accent-hover: #9a1a41;
  --cp-accent-soft: rgba(177, 31, 75, 0.08);
  --cp-accent-fg: #ffffff;
  --cp-success: #16a34a;
  --cp-danger: #dc2626;
  --cp-warning: #f59e0b;
  --cp-link: #0078d4;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.12);
  --cp-overlay: rgba(255, 255, 255, 0.8);
  --cp-panel: rgba(255, 255, 255, 0.86);
  --cp-panel-strong: rgba(255, 255, 255, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.55);
  --cp-highlight: rgba(177, 31, 75, 0.12);
}
html[data-theme="dark"] {
  color-scheme: dark;
  --cp-bg: #3d3b3a;
  --cp-bg-elevated: #343231;
  --cp-surface: #292929;
  --cp-surface-soft: #2e2e2e;
  --cp-border: #474747;
  --cp-border-strong: #5f5f5f;
  --cp-text: #dedede;
  --cp-text-muted: #919191;
  --cp-text-soft: #b0b0b0;
  --cp-accent: #fd8ea1;
  --cp-accent-hover: #fb7b91;
  --cp-accent-soft: rgba(253, 142, 161, 0.14);
  --cp-accent-fg: #1a1a1a;
  --cp-success: #4ade80;
  --cp-danger: #f87171;
  --cp-warning: #fbbf24;
  --cp-link: #4da6ff;
  --cp-shadow: 0 18px 48px rgba(0, 0, 0, 0.32);
  --cp-overlay: rgba(41, 41, 41, 0.88);
  --cp-panel: rgba(41, 41, 41, 0.72);
  --cp-panel-strong: rgba(41, 41, 41, 0.96);
  --cp-sheen: rgba(255, 255, 255, 0.04);
  --cp-highlight: rgba(253, 142, 161, 0.12);
}
*{box-sizing:border-box}body{margin:0;background:var(--cp-bg);color:var(--cp-text);font:17px/1.6 "Segoe UI",Aptos,Calibri,-apple-system,BlinkMacSystemFont,sans-serif}
main{max-width:1180px;margin:auto;padding:32px 24px}header{margin-bottom:28px}h1{font-size:clamp(28px,4vw,44px);line-height:1.2;margin:12px 0}
h2{font-size:24px;margin:0 0 16px}h3{font-size:18px;margin:0 0 8px}p{margin:10px 0}a{color:var(--cp-link)}
.tag{color:var(--cp-accent);font-weight:700;letter-spacing:.08em}.muted,small{color:var(--cp-text-muted)}
.banner,section,fieldset,details{background:var(--cp-surface);border:1px solid var(--cp-border);border-radius:16px;padding:24px}
.banner{border-left:6px solid var(--cp-accent);margin:24px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}
fieldset{margin:0;min-width:0}legend{padding:0 8px;font-weight:700}label{display:block;margin:12px 0}
input[type=number],select{display:block;width:100%;margin-top:8px;padding:10px;border:1px solid var(--cp-border-strong);border-radius:10px;background:var(--cp-surface);color:var(--cp-text);font:inherit}
input[type=checkbox]{accent-color:var(--cp-accent);width:18px;height:18px;vertical-align:middle;margin-right:8px}
input:focus-visible,select:focus-visible,a:focus-visible,summary:focus-visible{outline:3px solid var(--cp-accent);outline-offset:3px}
.result{border-top:5px solid var(--cp-accent);margin-top:24px}.pill{display:inline-block;background:var(--cp-accent-soft);color:var(--cp-accent);padding:4px 12px;border-radius:10px;font-weight:700}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:20px 0}.stats div{padding:16px;background:var(--cp-surface-soft);border-radius:10px;min-width:0}
.stats strong{display:block;font-size:26px}.warning{color:var(--cp-danger)}pre{white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;background:var(--cp-surface-soft);padding:18px;border-radius:10px;font:14px/1.55 Consolas,"Courier New",monospace}
details{margin-top:24px}summary{cursor:pointer;font-weight:700}footer{margin-top:24px;overflow-wrap:anywhere}button{font:inherit}
@media(max-width:720px){main{padding:20px 12px}.grid,.stats{grid-template-columns:1fr}section,fieldset,.banner,details{padding:18px}}
</style></head><body><main>
<header><div class="tag">SYNTHETIC · OFFLINE · NO CLOUD CALLS</div>
<h1>新呼叫可改道，不代表活跃会话已迁移</h1>
<p>New-call routing is not active-session migration.</p>
<p class="muted">同一已审语音配置，只比较地域路径与恢复 / Same reviewed voice profile; regional routing and recovery only.</p></header>
<div class="banner"><strong>教学沙盒，不执行真实策略 / Teaching sandbox, no real authority.</strong>
<p>全部地域、容量和费用是假设；切换控件不接通电话、不预留会话、不修改企业地域许可。实际RTO/RPO和语音时延未测。</p>
<p>All regions, quotas and costs are assumed. Controls do not connect calls, reserve sessions or alter enterprise permission. Real RTO/RPO and speech latency are unmeasured.</p></div>
<div class="grid">
<fieldset><legend>① 地域与完整路径 / Region and complete path</legend>
<label><input id="primary-healthy" type="checkbox" checked>主区路径健康 / Primary path healthy</label>
<label><input id="backup-healthy" type="checkbox" checked>备区路径健康 / Backup path healthy</label>
<label><input id="cross-region" type="checkbox" checked>合成策略允许备区 / Synthetic policy permits backup</label>
<label><input id="profile-matches" type="checkbox" checked>备区保持同一已审配置 / Backup uses the reviewed profile</label>
<label for="model-slots">备区可用模型会话预算 / Backup model-session budget
<input id="model-slots" type="number" value="40" min="0" step="1"></label>
<p class="muted">主区媒体/Agent/模型/新建预算为100/60/50/45；备区80/60/可调/50。均为同一规划窗口假设。</p>
<small>Primary media/agent/model/new-start budgets:100/60/50/45. Backup:80/60/editable/50. Same synthetic planning window.</small>
</fieldset>
<fieldset><legend>② 会话、业务与成本 / Session, business and cost</legend>
<label for="kind">请求类型 / Request type
<select id="kind"><option value="new_call">新呼叫 / New call</option><option value="active_recovery">活跃会话恢复 / Active-session recovery</option></select></label>
<label><input id="recovery-identity" type="checkbox">可信身份/获准上下文已恢复 / Trusted identity/context prepared</label>
<label><input id="unknown-business" type="checkbox">原业务写入结果未知 / Original business-write outcome unknown</label>
<label for="minutes">月生产语音分钟 / Monthly production voice minutes
<input id="minutes" type="number" value="10000" min="0" step="1000"></label>
<p class="muted">假设语音USD0.08/分钟；主区固定200、温备200、复制状态100、演练150美元/月。未包含电话、许可、税与业务损失。</p>
<small>Assumed USD0.08/min; monthly primary200, standby200, state100, exercises150. Telephony, licensing, tax and business losses excluded.</small>
</fieldset></div>
<section class="result" aria-labelledby="result-title"><h2 id="result-title">③ 规划结果 / Planning result</h2>
<div id="error" role="alert" class="warning" hidden></div>
<div id="summary" aria-live="polite"></div>
<div class="stats"><div><small>候选区域 / Candidate</small><strong id="candidate"></strong></div>
<div><small>规划完整路径预算 / Planning slots</small><strong id="slots"></strong></div>
<div><small>合成月成本 / Assumed monthly USD</small><strong id="cost"></strong></div></div>
<p id="business"></p><p><span class="pill">not_reserved</span> <span class="pill">seamlessMigration=false</span></p>
<pre id="output"></pre></section>
<details open><summary>④ 架构师应如何解释 / Architect interpretation</summary>
<p>新呼叫：先按获准处理地域、完整路径健康、配置与容量筛选，再做偏好路由；候选不等于已原子预留。</p>
<p>New call: filter processing permission, complete-path health, profile and capacity before preference. A candidate is not an atomic reservation.</p>
<p>活跃会话：明确恢复媒体/模型上下文与身份；旧writer关闭和原业务结果对账不能被一次重连替代。</p>
<p>Active session: explicitly recover media/model context and identity. Reconnection does not replace fencing the old writer or reconciling its business result.</p>
<p>地域pinning、Agent部署、推理、数据存储与电话接入是不同控制；备区存在不代表全部处理链路已获准。</p>
<p>Region pinning, agent deployment, inference, stored data and telephony are separate controls. A backup label does not establish approval for the entire path.</p>
</details>
<footer><p><a href="./regional-cards.zh-CN.html">中文7-Card</a> · <a href="./regional-cards.html">English seven cards</a> ·
<a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/voice-regional-routing-active-session-recovery-selection-faq.md">中文FAQ</a> ·
<a href="https://github.com/turbo998/voice-agent-lab/blob/main/docs/voice-regional-routing-active-session-recovery-selection-faq.en.md">English FAQ</a></p>
<small>模型源码SHA-256 / model source SHA-256: ${sourceHash}<br>AI-assisted architecture teaching artifact. Repository LICENSE. No provider traffic or performance evidence.</small></footer>
</main><script>
${code}
const defaults = ${defaults};
const element = id => document.getElementById(id);
function update() {
  const error = element("error");
  error.hidden = true;
  try {
    const request = { ...defaults.request,
      kind: element("kind").value,
      allowedRegions: element("cross-region").checked ? ["region-a", "region-b"] : ["region-a"],
      recoveryIdentityReady: element("recovery-identity").checked,
      businessOutcome: element("unknown-business").checked ? "unknown" : "none" };
    const regions = defaults.regions.map(r => ({ ...r }));
    regions[0].healthy = element("primary-healthy").checked;
    regions[1].healthy = element("backup-healthy").checked;
    regions[1].profile = element("profile-matches").checked ? request.expectedProfile : "unreviewed-v2";
    regions[1].freeModelSessions = element("model-slots").valueAsNumber;
    const plan = regionalCallPlan(request, regions);
    const cost = regionalBudget({ ...defaults.budget, minutes: element("minutes").valueAsNumber });
    const messages = {
      plan_new_session: "仅计划新会话 / New-session plan only",
      plan_session_reestablishment: "显式重建计划，不是无缝迁移 / Explicit reestablishment, not seamless migration",
      trusted_recovery_required: "先恢复可信身份与上下文 / Trusted recovery required",
      no_permitted_candidate: "没有获准且具备容量的候选 / No permitted complete-path candidate"
    };
    element("summary").textContent = messages[plan.action];
    element("candidate").textContent = plan.candidate ?? "无 / None";
    element("slots").textContent = String(plan.planningSlots);
    element("cost").textContent = cost.total.toFixed(2);
    element("business").textContent = plan.businessWrites === "hold_and_reconcile_original_operation" ?
      "原业务未知：停止重复写入，先核对原操作 / Unknown original outcome: hold writes and reconcile." :
      "媒体候选不提供业务授权 / Media candidacy never grants business authority.";
    element("output").textContent = JSON.stringify({ plan, budget: cost, provider_calls: 0,
      measured_rto_seconds: null, measured_rpo_seconds: null }, null, 2);
  } catch (problem) {
    if (!(problem instanceof RangeError)) throw problem;
    error.textContent = "无效输入 / Invalid input: " + problem.message;
    error.hidden = false;
    for (const id of ["summary", "candidate", "slots", "cost", "business", "output"]) element(id).textContent = "";
  }
}
for (const input of document.querySelectorAll("input,select")) input.addEventListener("input", update);
update();
</script></body></html>`;
await writeFile(new URL("../../site/economics/regional-workbench.html", import.meta.url), html);
console.log(JSON.stringify({ workbench: "site/economics/regional-workbench.html", sourceHash, provider_calls: 0 }));
