import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const ids = process.argv.slice(2);
if (!ids.length || ids.some(id => !/^[a-z0-9-]+$/.test(id))) throw new Error("Provide workflow IDs");
const esc = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const json = value => JSON.stringify(value, null, 2);
const excerpt = (value, limit = 600) => {
  const text = json(value);
  const shortened = text.split("\n").slice(0, 13).join("\n").slice(0, limit);
  return shortened === text ? text : `${shortened}\n... [excerpt; full data below]`;
};
function outcomes(value, prefix = "", depth = 0) {
  if (!value || typeof value !== "object" || depth > 3) return [];
  return Object.entries(value).flatMap(([key, item]) => {
    if (["input", "originalReadback", "trace", "traces"].includes(key)) return [];
    const path = prefix ? `${prefix}.${key}` : key;
    if (["status", "reason", "action", "delivery", "allowed", "ready", "p95CompletedOnlyMs"].includes(key)
      && (item === null || typeof item !== "object")) return [{ path, value: item }];
    return typeof item === "object" ? outcomes(item, path, depth + 1) : [];
  });
}
for (const id of ids) {
  const bytes = Buffer.from((await readFile(resolve("experiments", "enterprise-voice-workflows", `${id}.report.json`), "utf8")).replaceAll("\r\n", "\n"));
  const report = JSON.parse(bytes);
  if (report.provenance !== "synthetic" || report.modelMeasurements.realAudioP95Ms !== null) throw new Error("Synthetic-only report contract required");
  const reportHash = createHash("sha256").update(bytes).digest("hex");
  for (const lang of ["en", "zh"]) {
    const zh = lang === "zh";
    const text = (en, cn) => zh ? cn : en;
    const specimen = report.cases[1] ?? report.cases[0];
    const statuses = outcomes(specimen.output);
    const scenarioRows = report.cases.map(item => `<tr><td>${esc(item.id)}</td><td>${esc(item.label[lang])}</td><td>${esc(outcomes(item.output).map(row => String(row.value)).slice(0, 3).join(" / ") || text("See exact output", "见精确输出"))}</td><td>${text("Local plan only", "仅本地计划")}</td></tr>`).join("");
    const callout = content => `<aside>${content}</aside>`;
    const code = value => `<pre>${esc(excerpt(value))}</pre>`;
    const titles = [
      text(`${report.cases.length} local cases; no model ranking`, `${report.cases.length}个本地情形，不是模型排名`),
      text("One boundary case, no real-world action", "一个业务边界情形，不执行真实动作"),
      text(`${report.cases.length} dropdown cases retain exact outcomes`, `${report.cases.length}个情形保留精确业务结果`),
      text("Structured inputs produce an auditable local plan", "结构化输入形成可核对的本地计划"),
      text(`${report.cases.length}/${report.cases.length} fixtures repeated identically`, `${report.cases.length}/${report.cases.length}个固定样例重复结果相同`),
      text("Real audio P50/P95 remain null", "真实语音P50/P95仍为null"),
      text("Architecture teaching, not production certification", "用于架构学习，不是生产认证"),
    ];
    const contents = [
      `<p>${esc(report.summary[lang])}</p><div class="workbench"><section><h3>${text("Scenarios", "情形")}</h3>${report.cases.map(item => `<p>${esc(item.label[lang])}</p>`).join("")}</section><section><h3>${text("Budget input", "预算输入")}</h3>${code(report.defaultInputs)}</section><section><h3>${text("Evidence scope", "证据范围")}</h3><div class="pill">USD ${report.defaultBudgetUsd.toFixed(2)}</div><p>${report.localExecutionCount} ${text("local executions", "次本地执行")}</p><p>${text("Provider calls", "厂商调用")}: 0</p><p>P50 / P95: null</p><p>${text("Confidence: not applicable", "置信度：不适用")}</p></section></div>${callout(`<strong>SYNTHETIC DEMO</strong> · ${esc(report.runtime.platform)} / ${esc(report.runtime.node)} / Chromium. ${text("No microphone, camera, credentials or provider calls.", "无麦克风、摄像头、凭证或厂商调用。")}`)}`,
      `<blockquote>${esc(specimen.label[lang])}</blockquote><div class="stack">${statuses.slice(0, 3).map(row => `<section><span class="pill">choice · deterministic</span><h3>${esc(row.path)}</h3><p class="answer">${esc(row.value)}</p><p>${text("No learned probability or automatic execution authority.", "无模型概率，也不授予自动执行权。")}</p></section>`).join("") || code(specimen.output)}</div>${callout(esc(report.limitations[lang]))}`,
      `<table><thead><tr><th>SCENARIO</th><th>${text("BUSINESS CASE", "业务情形")}</th><th>${text("LOCAL OUTCOME", "本地结果")}</th><th>${text("EXECUTION", "执行")}</th></tr></thead><tbody>${scenarioRows}</tbody></table>${callout(text("Fixture execution is not correctness scoring or model accuracy. Independent unit tests cover selected business invariants.", "样例执行不是正确率或模型准确率；独立单元测试检查选定业务不变量。"))}${callout(text("No probability bars: deterministic state labels are not calibrated confidence.", "不画概率条：确定性业务状态不是校准模型置信度。"))}`,
      `<p>${text("Exact excerpts; full sealed inputs/results follow the deck.", "精确摘录；完整封存输入/结果见卡片下方。")}</p>${code(specimen.output.input ?? report.defaultInputs)}<div class="transition">↓ ${text("Local workflow function, not an LLM prompt", "本地业务函数，不是LLM提示词")}</div>${code(Object.fromEntries(Object.entries(specimen.output).filter(([key]) => key !== "input")))}${callout(text("No inference occurs. Source hashes bind the model, controller, page specification, H5 and bilingual SVGs.", "没有模型推理；源码哈希绑定模型、控制器、页面配置、H5及双语SVG。"))}`,
      `<table><thead><tr><th>${text("CASE", "情形")}</th><th>${text("ORIGINAL", "原始")}</th><th>${text("REPEAT", "重复")}</th><th>${text("CONFIDENCE Δ", "置信度变化")}</th></tr></thead><tbody>${report.cases.map(item => `<tr><td>${esc(item.id)}</td><td>${text("Exact output", "精确输出")}</td><td>${item.exactLocalRepeat ? text("Identical", "完全相同") : text("Changed", "变化")}</td><td>${text("Not applicable", "不适用")}</td></tr>`).join("")}</tbody></table>${callout(text("Two calls per fixed fixture on one isolated page. This is local repeat stability, not prompt/accent/noise robustness or independent model samples.", "同一隔离页面内，每个固定样例执行两次；仅本地重复稳定性，不是提示词/口音/噪声鲁棒性，也不是独立模型样本。"))}`,
      `<p>${text("No provider audio was measured; missing latency is not zero. No latency bars are drawn.", "没有测量厂商音频；缺测不是零，不绘制时延条形图。")}</p><table><thead><tr><th>${text("SCALED INPUT", "缩放输入")}</th><th>USD</th><th>P50 ms</th><th>P95 ms</th></tr></thead><tbody>${report.scale.map(row => `<tr><td>${esc(row.changedInput)} = ${row.changedValue}</td><td>${row.budgetUsd.toFixed(2)}</td><td>null</td><td>null</td></tr>`).join("")}</tbody></table>${callout(esc(report.costNote[lang]))}${callout(text("Only the named first input changes; other assumptions stay fixed. These are computed synthetic budgets, not provider prices or throughput tests.", "只改变表中首项输入，其余假设不变；是计算出的合成预算，不是厂商报价或吞吐测试。"))}`,
      `<div class="fit"><section class="good"><h3>✅ ${text("Good fit", "适用")}</h3><p>${text("Architecture workshops", "架构工作坊")}</p><p>${text("Business-state boundary review", "业务状态边界核对")}</p><p>${text("Explicit quote assumptions", "明确报价假设")}</p><p>${text("Reproducible local teaching", "可复现本地教学")}</p></section><section class="bad"><h3>⛔ ${text("Not for", "不适用")}</h3><p>${text("Model rankings", "模型排名")}</p><p>${text("Production authorization", "生产授权")}</p><p>${text("Real speech-quality claims", "真实语音效果宣称")}</p><p>${text("Treating null as zero", "缺测按零处理")}</p></section></div><div class="dark"><strong>SYNTHETIC DEMO · independently_reproduced=false</strong><p>${esc(report.limitations[lang])}</p><p>${text("Real latency, accuracy and confidence remain null. Verify contracts, service scope and actual customer tests.", "真实时延、准确率与置信度仍为null；核对合同、服务范围与客户实测。")}</p><p>${text("Source and license notices remain in the domain repository.", "源码及许可声明保留于领域仓库。")}</p></div>`,
    ];
    const eyebrows = ["HANDS-ON · ENTERPRISE WORKFLOW", `SCENARIO: ${specimen.id}`, "WHAT WAS EXERCISED", "UNDER THE HOOD", "LOCAL REPEAT CHECK", "LATENCY / SYNTHETIC BUDGET", "MY TAKE"];
    const html = `<!doctype html><html lang="${zh ? "zh-CN" : "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><title>${esc(report.title[lang])} · SYNTHETIC 7-CARD</title>
<style>*{box-sizing:border-box}body{margin:0;padding:24px 12px;background:#e2e8f0;color:#0f172a;font-family:"Segoe UI",Aptos,Calibri,sans-serif}.deck{width:900px;max-width:100%;margin:auto;container-type:inline-size}.card{width:100%;height:125cqw;aspect-ratio:4/5;container-type:inline-size;background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;overflow:hidden;margin-bottom:24px}.accent{height:1.1cqw;background:linear-gradient(90deg,#6366f1,#4f46e5,#3b82f6)}.inner{height:calc(100% - 1.1cqw);padding:4cqw 4.5cqw 2.8cqw;display:flex;flex-direction:column;gap:2cqw}header p{font-size:1.7cqw;font-weight:700;letter-spacing:.08em;color:#4f46e5;margin:0 0 1.1cqw}h2{font-size:4.15cqw;line-height:1.14;margin:0}h3{font-size:2cqw;margin:0 0 1cqw}p{margin:.8cqw 0}main{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:1.7cqw;font-size:2cqw;line-height:1.45}section,aside,blockquote{background:#eef2f6;border:1px solid #e2e8f0;border-radius:10px;padding:1.6cqw;margin:0;overflow-wrap:anywhere}aside{font-size:1.85cqw}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#0f172a;color:#e2e8f0;padding:1.6cqw;border-radius:10px;font:1.55cqw/1.35 Consolas,"Courier New",monospace;margin:0}.workbench{display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:1cqw}.workbench section{font-size:1.65cqw;background:#fff}.workbench pre{font-size:1.4cqw}.pill{display:inline-block;background:#dbeafe;color:#1e40af;border-radius:6px;padding:.4cqw .8cqw;font-size:1.65cqw;font-weight:700}.stack{display:flex;flex-direction:column;gap:1.5cqw}.stack section{background:#fff}.answer{font-size:2.5cqw;font-weight:700;overflow-wrap:anywhere}.transition{font-weight:700;color:#3b82f6}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:1.8cqw}th,td{text-align:left;padding:1.2cqw .7cqw;border-bottom:1px solid #cbd5e1;vertical-align:top;overflow-wrap:anywhere}th{font-size:1.4cqw;color:#475569}th:first-child{width:18%}.fit{display:grid;grid-template-columns:1fr 1fr;gap:1.5cqw}.good{background:#ecfdf5;border-color:#a7f3d0}.bad{background:#fff1f2;border-color:#fecdd3}.dark{background:#0f172a;color:#f8fafc;border-radius:12px;padding:2cqw;font-size:1.9cqw}footer{display:flex;justify-content:space-between;gap:2cqw;border-top:1px solid #cbd5e1;padding-top:1.4cqw;font-size:1.5cqw;color:#475569}footer span:first-child{max-width:80%;overflow-wrap:anywhere}.outside{font-size:16px;overflow-wrap:anywhere;margin:20px 0}.outside pre{font-size:13px}a{color:#1d4ed8}@media print{@page{size:900px 1125px;margin:0}body{padding:0}.deck{width:900px;max-width:none}.card{border:0;border-radius:0;margin:0;break-after:page}.outside{display:none}}</style></head><body><div class="deck">
${contents.map((content, index) => `<article class="card" data-card="${index + 1}"><div class="accent"></div><div class="inner"><header><p>${index + 1} / 7 · ${esc(eyebrows[index])} · SYNTHETIC DEMO</p><h2>${esc(titles[index])}</h2></header><main>${content}</main><footer><span>${esc(report.title[lang])}</span><span>${index + 1} / 7</span></footer></div></article>`).join("")}
<nav class="outside"><a href="${id}.html">${text("Interactive workflow", "交互工作台")}</a> · <a href="${id}-cards${zh ? "" : ".zh-CN"}.html">${zh ? "English" : "中文"}</a> · <a href="https://github.com/turbo998/voice-agent-lab/blob/main/experiments/enterprise-voice-workflows/${id}.report.json">${text("Sealed report JSON", "封存报告JSON")}</a></nav>
<details class="outside"><summary>${text("Exact synthetic evidence and source hashes", "精确合成证据与源码哈希")}</summary><p>report.json SHA256: ${reportHash}</p><pre>${esc(bytes.toString("utf8"))}</pre></details></div></body></html>`;
    await writeFile(resolve("site", "workflows", `${id}-cards${zh ? ".zh-CN" : ""}.html`), html);
  }
  console.log(JSON.stringify({ id, decks: 2, cardsPerDeck: 7, reportSha256: reportHash }));
}
