import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { reviewSimulationPlane, simulationBudgetInput, simulationPlanBudget, simulationPlaneCases, simulationConcurrencyPlan } from "./simulation-plane.mjs";

const cases = simulationPlaneCases.map(item => ({ ...item, result: reviewSimulationPlane(item.input) }));
const budgets = [simulationBudgetInput, { ...simulationBudgetInput, billableAudioMinutes: null }]
  .map(input => ({ input, result: simulationPlanBudget(input) }));
const concurrency = [1, 10, 40].map(requested => {
  const input = { requested, runLimit: 15, projectLimit: 30, occupiedProjectSlots: 0, audioMinutes: 90 };
  return { input, result: simulationConcurrencyPlan(input) };
});
const hashes = {};
for (const name of ["simulation-plane.mjs", "simulation-plane-controller.mjs", "simulation-plane-page.json", "simulation-plane-architecture.json"]) {
  hashes[name] = createHash("sha256").update((await readFile(new URL(name, import.meta.url), "utf8"))
    .replaceAll("\r\n", "\n")).digest("hex");
}
for (const locale of ["zh-CN", "en"]) {
  const zh = locale === "zh-CN", t = (en, cn) => zh ? cn : en;
  const report = {
    topic: "voice-simulation-test-plane", title: t("Test plans do not establish measured voice behavior", "测试计划，不证明实测语音行为"),
    locale, provenance: "synthetic", independently_reproduced: false,
    provider_calls: 0, actual_simulations: 0, actual_pass_rate: null, first_audio_latency_ms: null,
    sourceInputSha256: hashes, cases, budgets, concurrency, verified_date: "2026-12-24",
    sources: ["https://docs.livekit.io/testing/simulations/", "https://docs.livekit.io/testing/unit-tests/",
      "https://docs.livekit.io/agents/models/realtime/"],
    cards: [
      { eyebrow: "HANDS-ON · ENTERPRISE ACCEPTANCE",
        headline: t("Fixtures, text, audio and client pilots are 4 evidence planes", "fixture、文本、音频与客户端试点是4种证据"),
        subtitle: t("Choose a test plane that can answer the actual deployment question.", "按实际部署问题选择测试平面。"),
        columns: [
          { title: t("Planes", "平面"), lines: ["Offline business assertions", "Text dialogue simulation", "Real audio simulation", "Actual client acceptance"] },
          { title: t("Planned workload", "计划工作量"), code: '{"scenarios":20,\n"samples_each":3,\n"audio_min":90,\n"actual_runs":0}' },
          { title: t("Unknown", "未测"), lines: ["Actual pass rate: null", "Caller-heard P95: null", "Tool effects: none", "Source upload: none"] },
        ], notes: [t("SYNTHETIC DEMO · No simulator CLI, model, customer call or source upload.",
          "SYNTHETIC DEMO · 未运行模拟CLI、模型、客户呼叫或源码上传。")] },
      { eyebrow: "SCENARIO: TEXT TESTS ARE GREEN",
        headline: t("Text mode disables STT, TTS, VAD and audio", "文本模式关闭STT、TTS、VAD与音频"),
        subtitle: t("A text verdict cannot demonstrate audible interruption.", "文本裁决不能证明可听打断。"),
        quote: t("The conversation passed in text. Can we advertise our full-duplex interruption and mobile P95?",
          "文本对话通过了，是否能宣传full-duplex打断与手机P95？"),
        decisions: [
          { field: "Model profile", answer: t("Checked full-duplex has no text simulation path", "核验的full-duplex不支持文本模拟"), evidence: "exact framework/API scope", action: "Confirm" },
          { field: "Interruption", answer: t("Use a persona/scenario that actually interrupts", "选择实际会打断的persona/情形"), evidence: "usim-v1 audio does not interrupt", action: "Confirm" },
          { field: "Client latency", answer: t("Measure the actual authorized client path", "测实际获授权客户端路径"), evidence: "simulation is not every network/device", action: "Send to a human" },
        ], notes: [t("No real latency, quality or readiness claim is produced by these fixtures.", "样例不产出真实时延、质量或就绪结论。")] },
      { eyebrow: "WHAT I TESTED",
        headline: t("6 planning cases preserve unsupported coverage and unsafe setup as blockers", "6个计划样例保留覆盖与配置门禁"),
        subtitle: t("Local plan review, not six actual model evaluations.", "本地计划评审，不是六次模型评测。"),
        headers: ["CASE", "PLANE", "PLANE FIT", "PLAN REVIEW"],
        rows: cases.map(item => [item.id, item.input.plane, String(item.result.planeCoversQuestion),
          item.result.blockers.length ? "Hold" : "Review only"]),
        notes: [t("✕ A reviewed configuration still executes zero tools and uploads zero source here.",
          "✕ 即使配置可评审，本研究仍不执行工具、不上传源码。")] },
      { eyebrow: "UNDER THE HOOD",
        headline: t("A simulator can run real tools unless the backend is isolated", "后端没隔离，模拟也可能执行真实工具"),
        subtitle: t("Simulation labels are not automatic side-effect protection.", "模拟标签不会自动阻止副作用。"),
        input: JSON.stringify({ deployment: "isolated-test", test_backend: "explicitly isolated",
          scenarios: "reviewed file", source_upload: "not performed" }, null, 2),
        transition: "documented setup review, not an actual cloud run",
        verifier: "Review explicit test data, tools and startup context\nDo not infer auth identity from scenario userdata\nAvoid automatic private-source generation/upload\nCheck final business state separately from LLM judge\n<answer> reviewed plan only; actual results remain null",
        notes: [t("Some framework unit tests also call actual agent/judge LLMs; offline must be verified explicitly.",
          "框架unit test也可能调用真实agent/judge LLM；离线必须明确核验。")] },
      { eyebrow: "ROBUSTNESS CHECK",
        headline: t("Changing persona can remove interruption coverage without changing the scenario", "只换persona，就可能失去同情形的打断覆盖"),
        subtitle: t("Checked usim-v1: English-only, no audio interruptions or brief acknowledgments.", "核验的usim-v1仅英语，音频不打断也不加应答声。"),
        headers: ["QUESTION / ANSWER", "GENERAL PLAN", "USIM-V1 PLAN", "CHANGE (PTS)"],
        rows: [["English", "qualify scenario", "English-only", "not a score"],
          ["Scripted interruption coverage", "available to plan", "not exercised", "coverage lost"],
          ["Plan needing interruption", cases[0].result.blockers.length ? "Hold" : "Review only",
            cases[2].result.blockers.length ? "Hold" : "Review only", "hold"],
          ["Actual pass rate", "null", "null", "not executed"]],
        notes: [t("No claim about which persona is empirically better is made.", "不宣称哪种persona实测更优。")] },
      { eyebrow: "LATENCY",
        headline: t("Requesting 40 slots does not override a declared 15-slot run cap", "请求40并发，不会越过声明的15个run槽位"),
        subtitle: t("90 hypothetical audio minutes; balanced workload only, not speech latency.", "假设90音频分钟；仅均衡工作量下界，不是语音时延。"),
        unmeasured: true, headers: ["REQUESTED", "EFFECTIVE", "IDEAL LOAD MIN", "OBSERVED P95"],
        rows: concurrency.map(item => [String(item.input.requested), String(item.result.effective),
          String(item.result.idealWorkloadLowerBoundMinutes), "not measured"]),
        notes: [t("Caller-heard and agent-output clocks are both unmeasured. Account quotas and actual wall time are unverified.",
          "用户听到与Agent出音均未测。账号实际额度、真实耗时另验。")] },
      { eyebrow: "MY TAKE",
        headline: t("USD 272 plans 60 conversations, not 60 passing tests", "USD 272规划60段对话，不是60次通过"),
        subtitle: t("All rates are hypothetical internal allocations.", "全部费率是内部假设分摊。"),
        good: [t("Question-matched test planes", "测试平面对应问题"), t("Isolated tools and test data", "隔离工具与测试数据"),
          t("Persona/language coverage review", "persona/语言覆盖审查"), t("Independent final-state checks", "最终状态独立核验")],
        bad: [t("Unit test name proves offline", "unit test名字当离线"), t("Text pass proves audio SLA", "文本通过当语音SLA"),
          t("Private source auto-upload", "私有源码自动外发"), t("Simulation label makes tools safe", "模拟标签当工具隔离")],
        readiness: "SYNTHETIC PLAN · actual model/simulation calls 0\n20 scenarios * 3 samples = 60 planned conversations\nModel allocation3 + audio9 + review60 + curation200 =272\nActual quality, P95 and full TCO: null\nSource: simulation-plane.mjs + bilingual FAQ\nLicense: repository LICENSE; Azure art retains its terms",
        notes: [t("This source-only late round is not mirrored into the frozen fourteen-topic homepage payload.",
          "该晚轮次仅归档源仓，不镜像到已冻结的十四题主页payload。")] },
    ],
  };
  await writeFile(new URL(`./simulation-plane${zh ? "" : ".en"}.report.json`, import.meta.url), JSON.stringify(report, null, 2) + "\n");
}
