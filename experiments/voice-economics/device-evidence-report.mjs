import { writeFile } from "node:fs/promises";
import { assessDeviceReport } from "./device-evidence.mjs";

const nowMs = Date.parse("2026-12-24T02:20:00+08:00"), maxAgeSeconds = 120;
const scope = { deviceId: "demo-display", configurationId: "display-fw2", approvedConfigurations: ["display-fw2"] };
const base = { deviceId: scope.deviceId, configurationId: scope.configurationId, property: "notificationsEnabled",
  source: "reported", value: true, observedAtMs: nowMs - 60000, receivedAtMs: nowMs - 1000, observationClockTrusted: true };
const fixtures = [
  { name: "recent reported", evidence: base },
  { name: "desired accepted", evidence: { ...base, source: "desired" } },
  { name: "late upload", evidence: { ...base, observedAtMs: nowMs - 3600000, receivedAtMs: nowMs } },
  { name: "no observation clock", evidence: { ...base, observedAtMs: null } },
  { name: "different firmware", evidence: { ...base, configurationId: "display-fw1" } },
];
const results = fixtures.map(f => ({ ...f, result: assessDeviceReport(scope, f.evidence, nowMs, maxAgeSeconds) }));
const budgetInput = { supportMinutes: 10000, minutesPerCase: 5, voiceRate: 0.08,
  stateQueryRatePerCase: 0.02, compatibilityRatePerCase: 0.005, unknownFraction: 0.1,
  humanMinutesPerUnknown: 3, humanRate: 0.5, fixed: 150 };
const b = budgetInput, cases = b.supportMinutes / b.minutesPerCase;
const budget = { voice: b.supportMinutes * b.voiceRate, state: cases * b.stateQueryRatePerCase,
  compatibility: cases * b.compatibilityRatePerCase,
  review: cases * b.unknownFraction * b.humanMinutesPerUnknown * b.humanRate, fixed: b.fixed };
budget.total = Object.values(budget).reduce((a, v) => a + v, 0);
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const r = { topic: "smart-device-reported-evidence", title: t("A cloud request is not a confirmed device state", "智能硬件语音客服：云端请求不等于设备已完成"),
    locale, provenance: "synthetic", independently_reproduced: false,
    verified_on: "2026-12-24", provider_calls: 0, device_calls: 0,
    first_audio_latency_ms: null, measured_device_freshness: null,
    nowMs, maxAgeSeconds, scope, results, budgetInput, budget,
    sources: ["https://learn.microsoft.com/en-us/azure/iot-hub/iot-hub-devguide-device-twins",
      "https://learn.microsoft.com/en-us/azure/iot-hub/manage-device-twins",
      "https://learn.microsoft.com/en-us/azure/iot-hub/monitor-device-connection-state",
      "https://docs.aws.amazon.com/iot/latest/developerguide/iot-device-shadows.html"],
    cards: [
      { eyebrow: "HANDS-ON · SMART DEVICE SUPPORT", headline: t("Desired, reported and observed now are different facts", "期望、上报与此刻真实状态，是不同事实"),
        subtitle: t("A read-only voice support contract for a harmless notification preference.", "只读语音客服契约，示例仅通知偏好。"),
        columns: [{ title: t("Checks", "检查"), lines: ["Authorized device", "Exact model/firmware profile", "Reported versus desired", "Observation versus receipt clock"] },
          { title: t("Input", "输入"), code: JSON.stringify({ device: "demo-display", configuration: "display-fw2", property: "notificationsEnabled", max_age_s: 120 }, null, 2) },
          { title: t("Evidence", "证据"), lines: ["5 local fixtures", "1 recent reported snapshot", "Device/provider calls: 0", `USD ${budget.total} scenario`] }],
        notes: [t("SYNTHETIC DEMO · 120 seconds is an assumed policy, not an IoT or speech SLA.", "SYNTHETIC DEMO · 120秒仅为假设策略，不是IoT或语音SLA。")] },
      { eyebrow: "SCENARIO: NOTIFICATION PREFERENCE", headline: t("A recent report may be quoted with its observation time", "近期上报只能带观察时间引用"),
        subtitle: t("Never turn a last-known snapshot into a guarantee of physical now.", "不把最后已知快照说成此刻物理保证。"),
        quote: t("Has the notification preference actually changed on my display?", "我的显示终端通知偏好实际改了吗？"),
        decisions: [{ field: "desired", answer: "Requested, not reported", evidence: "backend requested state", action: "Confirm" },
          { field: "recent reported", answer: "Quote last reported value and observation time", evidence: "scoped configuration + age check", action: "Confirm" },
          { field: "stale / unknown", answer: "Cannot verify current state", evidence: "explicit missing/stale reason", action: "Send to a human" }],
        notes: [t("No model confidence, actual device result or physical action was measured.", "未测模型confidence、实际设备结果，不执行物理动作。")] },
      { eyebrow: "WHAT I TESTED", headline: t("Only one of five fixtures qualifies as a recent reported snapshot", "五个样例只有一个具备近期上报证据"),
        subtitle: t("These are contract categories, not device-availability statistics.", "契约分类，不是设备可用性统计。"),
        headers: ["SCENARIO", "QUESTION / TASK", "RESULT", "ACTION"],
        rows: results.map(x => [x.name, "Can quote recent reported value?", x.result.status,
          x.result.status === "recent_report" ? "Quote with caveat" : "Do not claim now ✕"]),
        notes: [t("✕ Marks a forbidden current-state claim, not an observed cloud failure.", "✕为禁止的此刻状态承诺，不是实测云故障。"),
          t("The local code trusts upstream device authorization and report provenance; it does not authenticate hardware.", "本地代码依赖上游设备授权与来源核验，不认证硬件。")] },
      { eyebrow: "UNDER THE HOOD", headline: t("A fresh upload cannot make an old observation fresh", "新上传不能把旧观察变新"),
        subtitle: t("Property update metadata is not automatically a sensor observation timestamp.", "属性更新元数据不自动等于观察时间。"),
        input: JSON.stringify({ source: "reported", observed_age_s: 3600, receipt_age_s: 0,
          freshness_policy_s: maxAgeSeconds, configuration: scope.configurationId }, null, 2),
        transition: "deterministic reported-evidence assessment",
        verifier: "bind authorized device and requested property\nverify current model/firmware capability profile\ndesired => requested_not_reported\nmissing/untrusted/stale observation => unverified\n<answer> recent_report is a last-known snapshot only",
        notes: [t("Azure desired/reported version counters and AWS shadow versions have different scopes; never compare them as one universal acknowledgment.", "Azure desired/reported计数与AWS shadow版本作用域不同，不能当通用回执互比。")] },
      { eyebrow: "ROBUSTNESS CHECK", headline: t("Later receipt and different firmware do not inherit approval", "较新接收时间与不同固件不继承可信结论"),
        subtitle: t("Perturbed fixtures, not a hardware or cloud benchmark.", "扰动样例，不是硬件或云benchmark。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Observation age", "60s → recent", "3,600s → unverified", "not a score"],
          ["Cloud receipt age", "1s", "0s with old observation", "still unverified"],
          ["Firmware", "fw2 supported", "fw1 unverified", "not a score"]],
        notes: [t("Clock trust and freshness thresholds must be designed for the actual product.", "时钟可信度与新鲜度阈值须按真实产品设计。")] },
      { eyebrow: "LATENCY", headline: t("Fast speech cannot prove fresh device evidence", "语音再快，也不能证明设备证据新鲜"),
        subtitle: t("Measure evidence age and audible answer separately.", "证据年龄与可听答复分别量测。"),
        unmeasured: true, headers: ["PATH", "FIRST AUDIO", "STATE OBSERVATION", "STATUS"],
        rows: [["Native speech + state tool", "null", "null", "not_measured"],
          ["Cascaded evidence readback", "null", "null", "not_measured"],
          ["Managed support agent", "null", "null", "not_measured"]],
        notes: [t("A cloud read returning 200 is not a device command acknowledgment.", "云读取200不等于设备命令回执。")] },
      { eyebrow: "MY TAKE", headline: t(`USD ${budget.total} includes assumed unknown-state human review`, `合成USD${budget.total}包含未知状态人工核对`),
        subtitle: t("10,000 support minutes; 2,000 cases; 10% unknown-state review assumed.", "10,000客服分钟、2,000案件；假设10%未知需核对。"),
        good: [t("Read-only first", "优先只读"), t("Scoped device and firmware", "绑定设备与固件"), t("Time-qualified reported facts", "带时间限定的上报事实"), t("Honest unknown-state escalation", "未知如实转人工")],
        bad: [t("Desired equals completed", "期望等于完成"), t("Connected means current truth", "connected等于当前真相"), t("Receipt clock as observation", "接收时钟当观察时钟"), t("Unscoped physical control", "无范围物理控制")],
        readiness: "SYNTHETIC DEMO · no device/cloud calls or commands\nRead-only notification preference, not safety-critical control\nRates and freshness policy assumed; production clocks unverified\nCode: device-evidence.mjs; tests: device-evidence.test.mjs\nLicense: repository LICENSE",
        notes: [t("Do not diagnose safety-critical equipment or recommend physical repair from this evidence model.", "不由此证据模型诊断安全关键设备或提供物理维修指导。")] },
    ] };
  await writeFile(new URL(`./device-evidence${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
