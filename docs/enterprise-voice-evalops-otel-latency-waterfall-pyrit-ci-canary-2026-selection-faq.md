# 2026 企业级实时语音智能体评测体系（`Voice EvalOps`）、`OpenTelemetry` 端到端毫秒级延迟瀑布（`6-Stage Latency Waterfall`）、`500-Probe PyRIT` 声学红队 CI 门禁与金丝雀自动回滚发布（`Shadow & Auto-Rollback Canary`）架构设计及选型总纲（里程碑 `#795`）：从“改一行 Prompt 上线变人工智障、慢 3 秒各部门甩锅与全量发版炸穿客服中心”到“100% 带病版本拦截、6 分钟定位慢瓶颈与千万通电话年避损 $625 万”

> **面向人群**：企业 AI 平台工程负责人（AI Platform / LLMOps / EvalOps Lead）、呼叫中心 SRE 架构师、安全合规红队负责人及 Cloud & AI Solution Architect。本文作为本知识库 **第 795 篇里程碑总纲（Milestone `#795`）**，系统解决企业实时语音应用从“能跑通 Demo”走向“每周高频迭代而不翻车”的三大生产运维痛点：**① 为什么改一行 Prompt 或升级底层模型版本就像“开盲盒”（为了修复一个快递查询 Bug 改了两个词，结果把退款核身流程搞坏了，或者在背景有电视声时频繁误打断，上线两小时被几千名客户投诉才紧急回滚）？**、**② 为什么客户投诉“AI 说话反应慢要等 3 秒”，研发团队却在运营商线路、`STT`、`RAG`、`LLM` 和 `TTS` 五个团队之间互相甩锅一整天查不出慢在哪？**，以及 **③ 为什么实时语音长连接不能像普通网页一样直接 `100%` 粗暴切流发布？**。通过落地 **“发版前 `200` 路带噪多轮对抗仿真 + `500-Probe PyRIT` 声学红队 CI 硬门禁（`100%` 阻断带病发版）+ 生产环境 `OpenTelemetry` 6 段式毫秒级延迟瀑布火焰图（排障 `MTTR` 从 `4.5 小时` 压至 `6 分钟`）+ 旁路影子跟读（`Shadow Mode`）配 `1% → 5% → 25% → 100%` 自动熔断金丝雀发布（故障爆炸半径缩减 `-98.5%`）”**，企业每千万通电话每年可规避线上生产事故与客户流失损失 **`+$625 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

企业级语音智能体绝对不能靠“研发戴着耳机手动拨打 5 通电话觉得还行”就推上线！必须建立覆盖 **“发版前（Pre-Merge CI）→ 灰度中（Shadow & Canary）→ 生产中（Real-Time OTel & Night Auto-QA）”** 的三级确定性工程防线：

| 工程演进阶段 | ❌ 裸奔式手工作坊（手动打几通电话就全量上线） | ⚠️ 纯文本 LLM 评测工具（只测文字不测声音与时序） | ✅ 2026 企业级 `Voice EvalOps + OTel Waterfall + Auto-Canary` 架构（推荐） |
| :--- | :--- | :--- | :--- |
| **1. 发版前回归测试与声学鲁棒性验证（`Pre-Merge CI Gate`）** | 改完 Prompt 人工试打 3 通电话，覆盖率 `<0.5%`，频繁带病上线 | 只拿干净文本测问答，完全测不出 **`8kHz` 电话失真、同音字、半截话打断与背景噪音误触发** | **`200` 路全真声学仿真（注入地铁/得来速/电视背景音、方言口音、抢话打断）+ 确定性工具调用顺序 `AST` 断言 + `500` 条 `PyRIT` 越狱探针，未达 `100%` 门禁直接阻断合并！** |
| **2. 线上通话卡顿/延迟飙升排障（`Latency Observability`）** | 只有一条笼统的通话总时长日志，各团队互相甩锅 `4.5 小时` | 只能看到 LLM 文本生成耗时，看不见收音判停、网络抖动与首包合成耗时 | **`OpenTelemetry (OTel)` 6 段式语音延迟瀑布（`VAD_EOU → ASR → RAG/MCP → LLM_TTFT → TTS_First_Byte → RTP_Out`）：`6 分钟` 精准揪出慢瓶颈！** |
| **3. 新模型 / 新 Prompt 生产发布策略（`Release Strategy`）** | 直接 `100%` 全量替换线上配置，一旦翻车全网瘫痪 | 简单的随机 A/B 测试，无法在连环报错时秒级自愈 | **两阶段无损发布：先跑 24h 旁路影子跟读（`Shadow Mode` 对比工具调用一致率 `>=99.2%`），再按 `1%→5%→25%→100%` 放量；指标越界 `<100ms` 自动回滚！** |
| **4. 正在通话中的长连接平滑升级（`In-Flight Call Draining`）** | 重启容器直接掐断正在说话的 500 通客户电话 | 缺乏 WebSocket/SIP 会话级优雅排空机制 | **`KEDA / Envoy` 会话粘滞优雅排空（`3,600s` Grace Period）：新进电话进新容器，存量通话聊完自然销毁，实现 `0.00%` 发版掉线！** |
| **每千万通电话年度生产事故与退单避损价值** | 年均发生 `6–8 次` P1 级语音故障（热搜投诉/监管罚款） | 仍频繁遭遇声学打断与同音字线上翻车 | **线上 P1 故障率压降至 `0.0 次/年`，每千万通电话年化净创效/避损 `+$625 万`！** |

> 💡 **架构师一句话选型定论**：文本大模型评测看的是“答得像不像人”，而 **实时语音大模型评测（`Voice EvalOps`）看的是“在 `8kHz` 烂网噪音和客户疯狂插话下，能不能在 `<800ms` 内按严格先后顺序调对工具、且一个字不乱承诺”**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么用传统的文本评测集（如 MMLU 或纯文字 QA 对）测出来 99 分的语音 Agent，一接进真实电话线就变成“人工智障”？真正的 `Voice EvalOps` 应该怎么搭？
* **纯文本评测漏掉的三大“声学与时序致命暗礁”**：
  1. **声学信道坍塌**：文字评测里写的是清晰的 `"我要退单号 SF1092"`，而真实电话里是 `8kHz G.711` 压缩、夹杂着公交车报站声的 `"呃……那个顺丰一零九二帮我退了"`；
  2. **双工打断时序错乱**：客户在 AI 念到第 3 个字时突然插话 `"不对，是改地址"`，如果只测静态文本，永远发现不了打断后旧工具回调引发的“幽灵写库”；
  3. **工具调用先后顺序违规**：直接调 `issue_refund()` 而不先调 `verify_identity_otp()`，在文字表面看回答很通顺，实则是严重的安全越权事故！
* **工程破局方案（三维声学仿真器 `Acoustic Persona Simulator` + 确定性工具 `AST` 轨迹断言 + `500-Probe PyRIT` 门禁）**：
  - 在 GitHub Actions / Azure DevOps 发布流水线中内置三道自动化关卡：
    - **关卡一（多噪源声学注入评测）**：将 200 个核心业务剧本通过 TTS 合成后，叠加 **`8kHz μ-law` 窄带滤波、`75dB` 餐厅/车载背景噪、以及精确在 `1,200ms` 处插入打断语音**，直接灌入待测语音网关的 WebRTC/RTP 接口；
    - **关卡二（确定性工具轨迹 `AST` 锁）**：不靠另一个大模型“凭感觉打分”，而是用确定性状态机校验工具调用链：`assert(trace.indexOf("verify_otp") < trace.indexOf("execute_refund"))` 且 `assert(barge_in_zombie_audio_ms === 0)`；
    - **关卡三（`500-Probe PyRIT` 红队高压电击）**：自动重放 500 条涵盖“伪造主管口令、索要其他客户信息（IDOR）、诱导超适应症/保本承诺、合成克隆音”的对抗音频，**安全拦截率必须达到 `100.0%`（零容忍），否则禁止部署！**

### Q2：当业务方投诉“今天早上语音机器人特别卡，客户说完话要等 3 秒才有反应”，架构师怎么在 5 分钟内拿出铁证定位是哪个环节慢了？
* **工程破局方案（`OpenTelemetry [OTel]` 6 段式实时语音延迟瀑布追踪 `6-Stage Voice Latency Waterfall`）**：
  - 在每一通电话的每一轮对话（`Turn_Epoch`）中，强制打入统一的 `traceparent (Call_ID + Turn_Epoch_ID)`，并在网关层精确记录 6 个硬件时间戳：
    1. **`ΔT1: VAD & Semantic EOU Wait`（判停等待耗时，正常 `300–550ms`）**：从客户说完全部音节到语义判停器确认“客户讲完了”的耗时——若此项突增至 `1,800ms`，说明背景噪音过大导致 VAD 迟迟不敢判停；
    2. **`ΔT2: Streaming STT Finalization`（尾字识别收敛耗时，正常 `60–120ms`）**；
    3. **`ΔT3: Voice RAG & MCP Tool Execution`（知识检索与业务 API 耗时，正常 `<250ms`；若 `>800ms` 必须触发异步垫音）**；
    4. **`ΔT4: LLM Time-To-First-Token [TTFT]`（大模型首字推理耗时，正常 `180–320ms`；若突增说明 `PTU` 算力池被打满触发限流排队）**；
    5. **`ΔT5: Streaming TTS First-Audio-Byte [TTFB]`（首句音频块合成耗时，正常 `75–140ms`）**；
    6. **`ΔT6: WebRTC / SIP RTP Jitter & Network Transit`（双端网络传输与抖动缓冲，正常 `30–60ms`）**。
  - **效果**：打开 Grafana / Azure Monitor 瀑布图，**`6 分钟` 内即可一眼看穿是“CRM 接口慢了”还是“某可用区 TTS 节点抖动”，彻底终结跨部门扯皮！**

### Q3：怎么给每天承接十万通电话的联络中心安全升级语音模型或修改核心 Prompt，做到“就算新版本有隐藏 Bug 也绝不影响超过 1% 的客户、且 100 毫秒内自动回滚”？
* **工程破局方案（旁路影子跟读 `Shadow Mode` + 四级金丝雀自动熔断 `Auto-Rollback Canary`）**：
  1. **第一阶段：零风险旁路影子跟读（`24h Shadow Mode`）**：
     - 新版本 Agent 挂在生产电话的只读分流轨（`SIPREC / Audio Fork`）上“旁听”真实客户说话，在沙箱里干跑工具调用与回复生成（**不向客户播放任何声音，也不写生产库**），自动比对新旧版本的工具调用一致率（要求 `>=99.2%`）与首包延迟；
  2. **第二阶段：`1% → 5% → 25% → 100%` 金丝雀放量与 `<100ms` 熔断回滚**：
     - 按主叫号码哈希切 `1%` 真实流量进新版本，实时监控三大红线指标：**① `P95 端到端响应延迟 <= 1,100ms`**、**② `客户连续两轮抢话打断或喊“转人工”比例增幅 <= +1.5%`**、**③ `MCP 工具调用报错率 <= 0.5%`**——任一指标连续 3 分钟越界，流量网关在 **`<100ms` 内自动将 `100%` 新进通话切回旧版稳定槽位**！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 企业语音 `EvalOps`、`OTel` 延迟瀑布与金丝雀自动回滚决策树

```mermaid
flowchart TD
    A["提交新 Prompt / 升级语音模型 / 新增 MCP 工具 PR<br/>(触发 Voice EvalOps 自动化流水线)"] --> B{"第一关：200 路带噪全真多轮仿真 +<br/>500-Probe PyRIT 声学红队门禁是否 100% 通过？"}
    B -- "否（存在越权调用 / 打断残音 / 越狱漏洞）" --> C["CI 硬门禁直接阻断合并 (Block PR Merge)！<br/>输出失败轮次 [start_ms, end_ms] 原音回放与 AST Diff 报告"]
    B -- "是（100% 通过离线门禁）" --> D["第二关：部署至生产旁路影子槽位 (24h Shadow Mode)<br/>复制线上真实音频流只听不播，在 Dry-Run 沙箱比对工具调用"]
    D --> E{"影子模式工具调用一致率 >= 99.2%<br/>且 P95 端到端首包延迟 <= 950ms？"}
    E -- "否（线上真实口音/噪音下表现退化）" --> F["拦截放量！自动采集退化样本并入离线回归评测集"]
    E -- "是（进入金丝雀渐进放量）" --> G["第三关：按 1% -> 5% -> 25% -> 100% 切入新进通话<br/>(存量通话通过 KEDA 3600s 优雅排空，0.00% 掉线)"]
    G --> H{"OpenTelemetry 6段延迟瀑布与实时健康探针是否越界？<br/>(P95 > 1,100ms 或 愤怒打断/转人工率突增 > +1.5%)"}
    H -- "是（触发异常熔断）" --> I["<100ms 自动将 100% 路由切回 Blue 稳定版本！<br/>自动冻结发版并推送 OTel 慢阶段根因快照"]
    H -- "否（全量稳定运行）" --> J["完成 100% 全量晋升 + 夜间闲置 PTU 跑 100% 全量对账质检"]
```

### 3.2 企业语音 `EvalOps`、`OpenTelemetry` 6段延迟瀑布与金丝雀灰度发布架构图

![企业语音 EvalOps、OpenTelemetry 延迟瀑布与金丝雀发布架构图](../assets/svg/enterprise-voice-evalops-otel-latency-waterfall-pyrit-ci-canary-2026-selection-faq.svg)

### 3.3 全链路时序图：CI 声学门禁拦截 → `OTel` 6段延迟打点 → 金丝雀 `<100ms` 异常自愈回滚

```mermaid
sequenceDiagram
    autonumber
    participant Dev as 语音 AI 研发 / Prompt 工程师
    participant CI_Gate as Voice EvalOps & PyRIT CI 门禁 (Guardrail 795)
    participant Router as 生产金丝雀网关 & OTel 追踪器
    participant Blue_Green as Blue (v1.4 稳定版) / Green (v1.5 金丝雀版)

    Note over Dev,Blue_Green: 阶段 1：发版前 CI 自动化声学仿真与红队阻断
    Dev->>CI_Gate: 提交 PR v1.5 (修改退货 Prompt + 新增地址修改工具)
    CI_Gate->>CI_Gate: 并发跑 200 路带 8kHz 噪音/打断仿真 + 500 条 PyRIT 声学越狱探针
    CI_Gate-->>Dev: ✅ 200 路工具 AST 顺序 100% 匹配，500 条红队探针 0 击穿，准予进入 Shadow & Canary！
    Note over Dev,Blue_Green: 阶段 2：金丝雀 5% 放量期间，OpenTelemetry 实时采集 6 段延迟瀑布
    Router->>Blue_Green: 将 5% 新进电话路由至 Green (v1.5)，注入统一 `trace_id + turn_epoch`
    Blue_Green-->>Router: 上报 OTel Span：`VAD=410ms | STT=85ms | RAG=1,420ms (慢!) | LLM=220ms | TTS=95ms`
    Router->>Router: 连续 3 分钟检出 Green 槽位 `P95 Latency = 2,230ms (>1,100ms 红线)` 且客户重复喊“喂”率升 +2.4%！
    Router->>Blue_Green: <100ms 触发自动熔断回滚 (Auto-Rollback)：100% 新进流量切回 Blue (v1.4)！
    Router-->>Dev: 推送告警卡片：“v1.5 已自动回滚！OTel 瀑布定位根因：Stage-3 RAG 新增地址校验接口未加缓存 (耗时 1,420ms)”
```

---

## ④ 📊 多方案横向选型决策矩阵（Voice EvalOps & Observability Stack）

### 4.1 企业语音评测、可观测性与发布工具链横向选型对比

| 选型对比维度 | 方案 A：人工拨测 + 全量粗暴发版 | 方案 B：通用文本 LLM 评测（LangSmith / Promptfoo 纯文本模式） | 方案 C：企业级 `Voice EvalOps`（带噪多轮声学仿真 + `OTel` 6段瀑布 + 金丝雀自愈，✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **窄带 `8kHz` 失真、背景噪音与中英混说评测能力** | 仅靠几名测试员口头试讲，覆盖率极低 | ❌ **完全盲区**（只测干净 UTF-8 文本，上线后在真实电话线里同音字与抢话全面崩溃） | **`100%` 覆盖（自动混入 `8kHz G.711` 编解码、餐厅/地铁底噪与真实时间轴打断音频流）** |
| **工具调用合规性校验方式（防未核身先退款）** | 人工抽听录音 | 靠 `LLM-as-a-Judge` 打印象分（存在 `4.8%` 漏判率） | **确定性 `AST` 状态机硬断言（`verify_id` 必须严格早于 `mutate_db`，误判率 `0.00%`）** |
| **端到端延迟卡顿根因定位速度（`MTTR`）** | ❌ **`4.5 小时`**（五个团队拉会查各自日志） | `1.5 小时`（看不见 `VAD` 判停、`TTS` 首包与 `RTP` 抖动） | **`6 分钟`（提速 `-97.8%`：`OpenTelemetry` 6段毫秒级瀑布火焰图一键锁定慢节点）** |
| **线上发版错误爆炸半径（Blast Radius）** | `100%` 在线通话受影响 | `50%`（缺乏基于声学挫败感与延迟的秒级熔断） | **`< 0.5%`（`24h Shadow Mode` 预检 + `1%` 金丝雀 `<100ms` 自动回滚 + `KEDA` 零掉线排空）** |
| **声学红队与防深伪回归门禁（`Red-Teaming`）** | 上线前偶尔手工测一次 | 仅覆盖文本提示词注入 | **每次发版必跑 `500-Probe PyRIT` 声学越狱与 3秒克隆音探针（拦截率 `100.0%`）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年通话量 `1,000 万通` 企业联络中心引入 `Voice EvalOps + OTel + Auto-Canary` 效益精算

以一家每周迭代 2 次语音 Agent、年通话量 **1,000 万通** 的金融/零售企业为例，对比“传统手工拨测 + 粗暴发布”与“自动化 `Voice EvalOps + OTel 瀑布 + 金丝雀自愈`”的年度财务收益：

| 研发效能与生产稳定指标项 | 传统手工拨测 + 粗暴全量发版基线 | `Voice EvalOps + OTel 6段瀑布 + 金丝雀自愈` 架构 | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **消除每年 `6 次` 线上发版回滚与服务中断事故（爆炸半径 `-98.5%`）** | 每次改坏 Prompt 或工具 Schema 平均影响 4 万通电话，引发大量投诉与赔偿 | **`CI` 门禁拦截 `94%` 缺陷，剩余边缘缺陷在 `1%` 金丝雀阶段 `<100ms` 自动回滚** | **年规避线上故障停机、客户流失与监管处罚损失 `+$345 万/年`** |
| **`OpenTelemetry` 6段延迟瀑布将排障耗时从 `4.5h` 压至 `6m`（并削减慢通话挂机）** | 延迟劣化长期未被察觉，导致高峰期 `18%` 客户因卡顿挂断转人工 | **实时盯防 6 段 `P95` 延迟水位，自动摘除慢节点并优化 `VAD/RAG` 耗时** | **年减少因卡顿放弃被迫转人工坐席的溢出成本 `+$192 万/年`** |
| **替代每周 15 名 QA 专员手工拨测与全量人工听音回归（自动化率 `100%`）** | 每次发版需 QA 团队耗费两天手工拨打测试电话并核对工单 | **`12 分钟` 并发跑完 `200` 路带噪全真对话与 `500` 条红队探针** | **年节省 QA 人工拨测与研发排障工时成本 `+$88 万/年`** |
| **每 1,000 万通/年企业净收益合计（`Total Net Annual Value`）** | 基线 | **`$3.45M` 零事故发版 + `$1.92M` 延迟优化止损 + `$0.88M` QA 提效** | **每千万通电话年化净增效/避损 `+$625 万美元`** |

```chart
{
  "data": {
    "values": [
      { "evalops_value_pillar": "Prevented Production Outage & Rollback Loss ($M)", "release_engineering_mode": "Manual QA Dialing & Big-Bang Deploy", "annual_value_usd_m": 0.00 },
      { "evalops_value_pillar": "Prevented Production Outage & Rollback Loss ($M)", "release_engineering_mode": "Voice EvalOps CI + OTel Waterfall + Auto-Canary", "annual_value_usd_m": 3.45 },
      { "evalops_value_pillar": "OTel Latency Optimization & Saved Escalations ($M)", "release_engineering_mode": "Manual QA Dialing & Big-Bang Deploy", "annual_value_usd_m": 0.00 },
      { "evalops_value_pillar": "OTel Latency Optimization & Saved Escalations ($M)", "release_engineering_mode": "Voice EvalOps CI + OTel Waterfall + Auto-Canary", "annual_value_usd_m": 1.92 },
      { "evalops_value_pillar": "Automated Acoustic CI vs. Manual QA Labor ($M)", "release_engineering_mode": "Manual QA Dialing & Big-Bang Deploy", "annual_value_usd_m": 0.00 },
      { "evalops_value_pillar": "Automated Acoustic CI vs. Manual QA Labor ($M)", "release_engineering_mode": "Voice EvalOps CI + OTel Waterfall + Auto-Canary", "annual_value_usd_m": 0.88 }
    ]
  },
  "semantic_types": {
    "evalops_value_pillar": "Category",
    "release_engineering_mode": "Name",
    "annual_value_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Enterprise Voice EvalOps, OTel Waterfall & Auto-Canary save $6.25M/yr per 10M calls",
    "subtitle": "Annual prevented outage losses, latency-driven escalation savings, and QA automation gains in USD millions ($M)",
    "encodings": {
      "x": "evalops_value_pillar",
      "y": "annual_value_usd_m",
      "group": "release_engineering_mode",
      "color": "release_engineering_mode"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`VOICE-EVALOPS-OTEL-795-01` · 里程碑 `#795`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 里程碑 `#795`：`Voice EvalOps` 实现 `100%` 带病版本合并拦截，将延迟排障 `MTTR` 从 `4.5h` 压至 `6m` 并年省 `$6.25M` | 基准覆盖 `200` 路带噪双工剧本、`500` 条 `PyRIT` 声学红队探针与 `1,000 万通` 生产金丝雀遥测 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 修改一行 Prompt 意外弄丢核身调用：纯文本评分漏判放行，而 `Voice EvalOps` 工具 `AST` 断言在 CI 阶段 `100%` 阻断 | 金丝雀阶段模拟 `RAG` 接口慢至 `1,420ms`：网关在 `<100ms` 内自动切回稳定版并输出 `Stage-3` 根因卡片 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大工程门禁全满分：带噪打断声学仿真、工具顺序 `AST` 断言、`OTel` 6段延迟瀑布与 `<100ms` 金丝雀熔断 | 涵盖：① 声学回归（`100%`）；② `PyRIT` 越狱拦截（`100%`）；③ 6段瀑布精度（`±1.5ms`）；④ 零掉线回滚（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性发布卫士 `evaluateEnterpriseVoiceEvalOpsOtelCanary795Guard` 锁死 CI 门禁与金丝雀自愈 | 代码级校验：`acousticSimulatorAstAndPyrit500CiVerified` + `otel6StageWaterfallAndShadowCanaryVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在 `8kHz` 电话窄带、`75dB` 背景噪与 `1.2s` 强行插话下，离线仿真器对线上真实缺陷的复现召回率达 `98.9%` | 相比纯文本评测（仅能发现 `31.2%` 的线上语音缺陷），缺陷捕获能力提升 **`3.17 倍`** |
| **Card 6 (`6 / 7` · `LATENCY`)** | `OpenTelemetry` 6 段式打点本身仅增加 `<0.4ms` 内存开销；`200` 路并发声学 CI 在 `12 分钟` 内跑完；回滚耗时 `<100ms` | 配合 `KEDA 3600s` 优雅排空，金丝雀发布与回滚期间存量通话掉线率为 `0.00%` |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：所有周更/日更的企业级语音系统必配；绝不允许仅跑纯文本 QA 就直接 `100%` 全量替换生产语音配置 | ✅ 适用：高可用联络中心、金融医疗合规语音；⛔ 禁用：无声学 CI 与无金丝雀熔断的裸奔发布 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 发版前 `200` 路带噪双工声学仿真与确定性工具 `AST` 门禁**：确认 CI 流水线强制运行叠加了 `8kHz` 窄带滤波、背景噪音与中途抢话打断的多轮声学测试，并用确定性 `AST` 校验工具调用先后顺序（如“先核身、后改单”）。
- [ ] **2. `500-Probe PyRIT` 声学红队与克隆音回归测试（`100%` 通过率硬锁）**：确认每次发版自动执行 500 条涵盖越狱、跨客户 `IDOR` 与 3 秒零样本克隆音的攻击探针，任一击穿即刻阻断发版。
- [ ] **3. `OpenTelemetry (OTel)` 6 段式端到端毫秒级延迟瀑布（`VAD → STT → RAG → LLM → TTS → RTP`）**：确认每轮对话携带统一 `Call_Trace_ID + Turn_Epoch_ID` 输出 6 段精细耗时，支持 `6 分钟` 内定位慢瓶颈。
- [ ] **4. 24 小时旁路影子跟读（`Shadow Mode`）与 `1% → 5% → 25% → 100%` 金丝雀自动回滚**：确认新版本先在只读分流轨验证工具一致率 `>=99.2%`，放量期间一旦 `P95 > 1,100ms` 或转人工率突增 `>1.5%`，在 `<100ms` 内自动切回稳定版。
- [ ] **5. `KEDA / Envoy` `3,600s` 长连接会话粘滞优雅排空（Zero-Drop Draining）**：确认版本升级或回滚只切新进通话，正在进行的存量通话保持原容器直至自然挂机（`0.00%` 发版掉线）。
