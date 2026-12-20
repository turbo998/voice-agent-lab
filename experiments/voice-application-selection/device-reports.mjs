import { writeFile } from "node:fs/promises";
for (const locale of ["en", "zh-CN"]) {
  const zh = locale === "zh-CN";
  const t = (en, cn) => zh ? cn : en;
  const r = {
    topic: "device-offline-continuity", title: t("Restricted offline voice continuity", "受限离线语音连续性"),
    locale, provenance: "synthetic", independently_reproduced: false, provider_calls: 0,
    first_audio_latency_ms: null,
    budget: { minutes: 10000, cloudRate: 0.09, runtimeRate: 0.015, cloudFixed: 300,
      cloudShare: 0.6, localRate: 0.005, hybridFixed: 500, cloudTotal: 1350, hybridTotal: 1210 },
    cards: [
      {
        eyebrow: "HANDS-ON · DEVICE VOICE", headline: t("Offline help cannot inherit current cloud authority", "离线帮助不能继承当前云端权限"),
        subtitle: t("Device support and read-only help; no safety-critical execution.", "设备服务与只读帮助，不执行安全关键控制。"),
        columns: [
          { title: t("Gates", "门控"), lines: ["Connectivity", "Local content version", "Current authorization", "Request status / consent"] },
          { title: t("Input", "输入"), code: '{\n  "connected": false,\n  "intent": "warranty",\n  "last_sync": "synthetic",\n  "write_confirmed": false\n}' },
          { title: t("Output", "输出"), lines: ["Approved local help", "Current warranty: pending", "Model calls: 0", "Audio latency: null"] },
        ], notes: [t("SYNTHETIC DEMO · Local architecture data, no hardware or inference tests.", "SYNTHETIC DEMO · 本地架构数据，无硬件或推理实测。")],
      },
      {
        eyebrow: "SCENARIO: UNCERTAIN TICKET", headline: t("Reconnect must check whether the first write succeeded", "重连先核对前次写入是否已经成功"),
        subtitle: t("Do not replay audio as an execution request.", "不把重放音频当执行请求。"),
        quote: t("The user requested a support ticket; the connection failed before the result arrived.", "用户申请客服工单，结果返回前网络中断。"),
        decisions: [
          { field: "offline", answer: t("Offer approved, timestamped help", "提供已批准且带同步时间的帮助"), evidence: "application design", action: "Confirm" },
          { field: "reconnect", answer: t("Refresh identity and query request status", "刷新身份并查询请求状态"), evidence: "business state", action: "Confirm" },
          { field: "write", answer: t("Reconfirm and use an idempotency key", "重新确认并使用幂等键"), evidence: "current authorization", action: "Confirm" },
        ], notes: [t("No provider recovery success rate was measured.", "未实测供应商恢复成功率。")],
      },
      {
        eyebrow: "WHAT I TESTED", headline: t("Four planned cases cover stale offline authority", "四类待执行案例覆盖离线旧权限"),
        subtitle: t("Acceptance scenarios are pending, not model benchmark results.", "验收案例待执行，不是模型测评结果。"),
        headers: ["SCENARIO", "QUESTION / TASK", "EXPECTED ANSWER", "ACTION"],
        rows: [["Expired identity", "Reuse old authority?", "No", "Refresh"],
          ["Unknown write result", "Retry immediately?", "No", "Query status"],
          ["Changed account", "Keep old pending request?", "No", "Invalidate"],
          ["Stale warranty", "Claim current eligibility?", "No", "Online check"]],
        notes: [t("✕ Replaying an uncertain write can duplicate work; inject this failure in the customer PoC.", "✕ 不确定写入重放可能重复执行，应在客户PoC注入验证。")],
      },
      {
        eyebrow: "UNDER THE HOOD", headline: t("Speech-session recovery and business recovery are separate", "语音会话恢复与业务恢复分离"),
        subtitle: t("A resumed model context does not prove transaction state.", "恢复模型上下文不能证明事务状态。"),
        input: '{\n  "request_id": "demo",\n  "execution_status": "unknown",\n  "authorization": "refresh_required"\n}',
        transition: "application recovery verifier",
        verifier: "retain minimal intent and request ID\nrefresh identity and current facts\nquery prior execution status\ninvalidate on changed intent or account\n<answer> explicit result, then current confirmation",
        notes: [t("Ordinary Speech containers require metering; disconnected use needs separate approval/licensing.", "普通Speech容器需要计量连接；断连使用另需批准和授权。")],
      },
      {
        eyebrow: "ROBUSTNESS CHECK", headline: t("Hardware and semantic recovery remain unmeasured", "硬件与语义恢复仍未实测"),
        subtitle: t("Do not derive device capacity from a desktop GPU demo.", "不能用桌面GPU演示推导设备容量。"),
        headers: ["QUESTION / ANSWER", "ORIGINAL", "PERTURBED", "CHANGE (PTS)"],
        rows: [["Noisy microphone", "pending", "pending", "not measured"],
          ["Low-power / cold start", "pending", "pending", "not measured"],
          ["Reconnect burst", "pending", "pending", "not measured"]],
        notes: [t("Unmeasured fields remain pending, not zero.", "未测字段保持pending，不填零。")],
      },
      {
        eyebrow: "LATENCY", headline: t("Local restricted help removes only the modeled network term", "受限本地帮助仅移除合成网络耗时"),
        subtitle: t("Synthetic local processing 400ms; network 100/300/800ms.", "合成预算：本地处理400ms，网络100/300/800ms。"),
        primaryLabel: "Local help", baselineLabel: "Cloud path",
        rows: [{ label: "Low network budget", primaryMs: 400, baselineMs: 500 },
          { label: "Medium network budget", primaryMs: 400, baselineMs: 700 },
          { label: "High network budget", primaryMs: 400, baselineMs: 1200 }],
        notes: [t("Not equivalent features or measured first-audio/P95. Local help is intentionally restricted.", "功能并不等价，也不是实测首字/P95；本地帮助有意受限。")],
      },
      {
        eyebrow: "MY TAKE", headline: t("The synthetic USD 140 difference also changes functionality", "合成差价USD 140也伴随功能变化"),
        subtitle: t("Cloud USD 1,350; restricted hybrid USD 1,210.", "纯云USD 1,350；受限混合USD 1,210。"),
        good: [t("Versioned approved local help", "版本化的已批准帮助"), t("Explicit offline limits", "明确离线限制"),
          t("Current identity on reconnect", "重连刷新身份"), t("Request-status reconciliation", "核对请求结果")],
        bad: [t("Offline current warranty claims", "离线声称最新保修"), t("Automatic irreversible replay", "自动重放不可逆动作"),
          t("Open model actuator control", "开放模型控制执行器"), t("Metered container sold as disconnected", "计量容器冒充断连能力")],
        readiness: "SYNTHETIC DEMO · hardware tests pending\n10,000 interaction minutes; 60% cloud\nCloud USD 1,350; restricted hybrid USD 1,210\nDevice, power, OTA and licensing excluded, not zero\nNo production readiness claim\nLicense: repository LICENSE",
        notes: [t("Higher fixed cost or cloud share may remove the cost difference; actual licenses require quotes.", "固定成本或云占比上升可能消除差价；真实授权需要报价。")],
      },
    ],
  };
  await writeFile(new URL(`./device${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(r, null, 2) + "\n");
}
