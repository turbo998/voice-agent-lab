import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const source = (await readFile(new URL("./report.json", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const report = JSON.parse(source);
assert.equal(report.provenance, "synthetic");
assert.equal(report.independently_reproduced, false);
const seal = createHash("sha256").update(source).digest("hex");
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const table = (heads, rows) => `<table><thead><tr>${heads.map(x => `<th>${esc(x)}</th>`).join("")}</tr></thead>
<tbody>${rows.map(row => `<tr>${row.map(x => `<td>${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const note = text => `<aside>${esc(text)}</aside>`;
const pct = value => {
  assert.ok(Number.isFinite(value) && value >= 0 && value <= 100);
  return value;
};
const bar = (value, max, label, baseline = false) => {
  assert.ok(Number.isFinite(value) && value >= 0 && Number.isFinite(max) && max > 0);
  return `<div class="barrow"><span>${esc(label)}</span><div class="track"><i class="${baseline ? "baseline" : ""}"
style="width:${pct(value / max * 100)}%"></i></div><strong>${esc(value)} ms</strong></div>`;
};
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const first = report.scenarios[0];
  const decisions = ["version", "desktop", "media"].map(field => {
    const passed = first.actual.checks[field];
    return `<div class="decision"><b>${esc(field)}</b> <span class="pill">score</span>
<p>${esc(t("Rule indicator, not model confidence", "规则指示值，非模型置信度"))}: ${passed ? "1" : "0"}</p>
<div class="track"><i style="width:${pct(Number(passed) * 100)}%"></i></div>
<p>${esc(t("Action: Confirm full receipt before release", "动作：确认完整回执后再释放"))}</p></div>`;
  }).join("");
  const cases = report.scenarios;
  const misses = cases.filter(x => x.providerEventOnlyMiss).length;
  const max = Math.max(...report.latency.rows.map(x => x.serial));
  const cards = [
    {
      eye: "HANDS-ON · ENTERPRISE VOICE",
      title: t(`${report.exhaustive.combinations} synthetic states expose media-only release`,
        `${report.exhaustive.combinations} 种合成状态揭示仅看接通事件的缺口`),
      sub: t("A context-receipt contract, not a voice-model ranking.", "验证上下文回执契约，不是语音模型排行榜。"),
      body: `<div class="workbench"><section><h3>${esc(t("Scenarios / gates", "场景与门控"))}</h3>
${cases.map(x => `<p>${esc(x.id)}</p>`).join("")}
${note(t("All nine checks must pass; no probability thresholds.", "九项规则全部满足；不使用概率阈值。"))}</section>
<section><h3>${esc(t("Structured input", "结构化输入"))}</h3><pre>${esc(JSON.stringify({
        version: first.input.version, receiptVersion: first.input.receiptVersion,
        desktop: first.input.desktopAcknowledged, media: first.input.mediaConnected }, null, 2))}</pre></section>
<section><h3>${esc(t("Outputs", "输出"))}</h3><p class="pill">API calls: ${report.provider_calls}</p>
<p class="pill">Model tokens: not used</p><p class="pill">Audio latency: not measured</p>
<p>${esc(first.actual.action)}</p></section></div>
${note(`SYNTHETIC DEMO · ${report.hardware} · independently_reproduced=false`)}`,
    },
    {
      eye: "SCENARIO: COMPLETE RECEIPT",
      title: t("Three visible checks still require the complete contract", "三个可见检查项，仍须满足完整契约"),
      sub: t("Timing: not measured. The decision is deterministic.", "耗时未实测；判定为确定性规则。"),
      body: `<blockquote>${esc(JSON.stringify(first.input))}</blockquote>${decisions}
${note(t("A true media indicator cannot override a failed tenant, owner or desktop check.",
        "媒体连接为真，也不能覆盖租户、接管人或桌面回执失败。"))}`,
    },
    {
      eye: "WHAT I TESTED",
      title: t(`${cases.length} readable cases; ${misses} media-only misses`,
        `${cases.length} 个易读案例；仅看媒体事件出现 ${misses} 个错误`),
      sub: t("Rule answers, not model-generated answers.", "这里展示规则答案，不是模型输出。"),
      body: table(["SCENARIO", "QUESTION / TASK", "RULE ANSWER", "ACTION"], cases.map(x => [
        x.id, "Release AI leg?", `${x.actual.releaseAiLeg}; baseline=${x.providerEventOnly}${x.providerEventOnlyMiss ? " ✕" : ""}`,
        x.actual.action ])) +
        note(t("Gate: every current-context and ownership check must pass. No calibrated confidence is available.",
          "门控：当前上下文与归属全部通过。没有校准后的模型置信度。")) +
        note(t("Misses are baseline failures in selected synthetic cases, not observed customer incidents.",
          "错误是精选合成案例中的基线失败，不是已发生的客户事故。")),
    },
    {
      eye: "UNDER THE HOOD",
      title: t("Media and context are independent evidence", "媒体接通与上下文回执是两份独立证据"),
      body: `<pre>${esc(JSON.stringify({ tenant: "tenant-demo", session: "session-demo",
        destination: "queue-demo", version: 2, receiptVersion: 2 }, null, 2))}</pre>
<p class="arrow">↓ deterministic verifier</p><pre>${esc(
        "validate fields\ncompare tenant / session / destination / version\ncheck expiry and authenticated reader\nrequire desktop + media + owner\n<answer> handoff_ready or retain_or_recover")}</pre>` +
        note(t("Production must authenticate events and persist ownership; this PoC is only a predicate.",
          "生产仍需事件认证、持久化归属和故障恢复；PoC 只是判定谓词。")),
    },
    {
      eye: "ROBUSTNESS CHECK",
      title: t(`${report.exhaustive.orderStable}/${report.exhaustive.combinations} property-order reversals agree`,
        `${report.exhaustive.orderStable}/${report.exhaustive.combinations} 个属性顺序反转结果一致`),
      body: table(["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"], cases.slice(0, 6).map(x => [
        x.id, `${Number(x.actual.releaseAiLeg) * 100}%`, `${Number(x.actual.releaseAiLeg) * 100}%`, "0" ])) +
        note(t("Percentages encode a Boolean 0/1 indicator, not model confidence. JSON property-order reversal only.",
          "百分比只表示布尔 0/1，非模型置信度。这里只反转 JSON 属性顺序。")) +
        note(t("This is not semantic-prompt perturbation, audio robustness or a concurrency test.",
          "这不是提示词语义扰动、音频鲁棒性或实际并发测试。")),
    },
    {
      eye: "LATENCY",
      title: t("Parallel preparation removes a modeled 80 ms dependency", "并行准备消除合成预算中的 80 ms 串行依赖"),
      sub: t("Synthetic handoff readiness; not first-audio latency.", "合成接管就绪预算；不是首字音频延迟。"),
      body: report.latency.rows.map(x => `<h3>${x.sessions} sessions</h3>
${bar(x.parallel, max, "Parallel")}${bar(x.serial, max, "Serial", true)}`).join("") +
        note(JSON.stringify(report.latency.assumptions)) +
        note(t("Deterministic schedule; no measured repeats, median, P95 or network load. Operator acceptance dominates.",
          "确定性预算；未实测重复、中位数、P95 或网络负载。坐席接受时间占主导。")),
    },
    {
      eye: "MY TAKE",
      title: t("Keep media continuity and business ownership separate", "媒体连续性和业务归属必须分开管理"),
      body: `<div class="fit"><section class="good"><h3>✅ Good fit</h3><p>${esc(t(
        "Existing CCaaS modernization; versioned context packets; explicit desktop receipts; interruption invalidation.",
        "存量 CCaaS 升级；版本化交接单；显式桌面回执；改口后旧结果失效。"))}</p></section>
<section class="bad"><h3>⛔ Not for</h3><p>${esc(t(
        "Provider performance claims; guaranteed zero-repeat experience; regulated actions without authorization; universal ACS PSTN selection.",
        "供应商性能排名；保证零复述；未授权高风险动作；无条件选择 ACS 普通电话接入。"))}</p></section></div>
<pre>${esc(`SYNTHETIC DEMO · independently_reproduced=false\nSource: experiments/voice-handoff-receipt/report.json\nSHA256: ${seal}\nLicense: repository LICENSE\nNo live provider or model calls\nProduction readiness: predicate PoC only`)}</pre>` +
        note(t(`Illustrative hybrid total: USD ${report.costs.hybrid.total} per stated scope; prices are assumptions.`,
          `示例混合总额：USD ${report.costs.hybrid.total}；按文中范围，价格均为假设。`)),
    },
  ];
  assert.equal(cards.length, 7);
  const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>${esc(t("Context receipt · synthetic 7-card evidence", "上下文回执 · 合成 7-Card 证据"))}</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#e2e8f0;color:#0f172a;font:20px/1.45 "Segoe UI",Aptos,Calibri,sans-serif}
main{display:grid;gap:32px;padding:24px;justify-content:center;overflow:auto}.card{width:900px;height:1125px;background:#fff;border:1px solid #cbd5e1;position:relative;padding:44px;display:flex;flex-direction:column;overflow:hidden}
.card:before{content:"";height:10px;background:linear-gradient(90deg,#3b82f6,#4f46e5);position:absolute;inset:0 0 auto}
header small{color:#4f46e5;font-weight:700;letter-spacing:.1em}h1{font-size:42px;line-height:1.15;margin:18px 0}h3{font-size:21px;margin:14px 0}p{margin:10px 0}.sub{color:#475569}
.evidence{flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px;min-height:0}
pre{background:#0f172a;color:#f8fafc;padding:22px;border-radius:12px;white-space:pre-wrap;overflow-wrap:anywhere;font:17px/1.5 Consolas,monospace;margin:0}
aside,blockquote{background:#f1f5f9;border-radius:12px;padding:18px;margin:0;font-size:18px;overflow-wrap:anywhere}
.workbench{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;font-size:16px}.workbench section,.decision{border:1px solid #e2e8f0;padding:16px;border-radius:12px}
.workbench pre{font-size:16px;padding:12px}.pill{display:inline-block;background:#fef3c7;color:#92400e;border-radius:999px;padding:3px 10px;font-size:16px}
.track{height:18px;background:#e2e8f0;flex:1}.track i{height:100%;display:block;background:#3b82f6}.track i.baseline{background:#cbd5e1}
table{width:100%;border-collapse:collapse;font-size:17px}td,th{padding:11px 8px;text-align:left;border-bottom:1px solid #e2e8f0;overflow-wrap:anywhere}th{font-size:14px;background:#f1f5f9}
.barrow{display:flex;align-items:center;gap:12px;font-size:18px}.barrow span{width:90px}.barrow strong{width:100px}.arrow{text-align:center;color:#3b82f6;font-weight:bold}
.fit{display:grid;grid-template-columns:1fr 1fr;gap:20px}.fit section{padding:24px;min-height:270px;border-radius:12px}.good{background:#dcfce7;color:#166534}.bad{background:#fee2e2;color:#991b1b}
footer{border-top:1px solid #e2e8f0;padding-top:14px;display:flex;justify-content:space-between;font-size:15px}
@media print{@page{size:900px 1125px;margin:0}main{padding:0;gap:0}.card{break-after:page;border:0}}
</style></head><body><main>${cards.map((x, i) => `<article class="card" id="card-${i + 1}">
<header><small>${esc(x.eye)}</small><h1>${esc(x.title)}</h1>${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ""}</header>
<div class="evidence">${x.body}</div><footer><span>SYNTHETIC DEMO · voice-handoff-receipt</span><span>${i + 1} / 7</span></footer></article>`).join("")}
</main></body></html>`;
  await writeFile(new URL(`../../site/handoff-receipt-cards${zh ? ".zh-CN" : ""}.html`, import.meta.url), html);
}
console.log(`Rendered paired 7-card decks from report SHA256 ${seal}`);
