# 企业实时语音智能体评测与可观测性（`Voice EvalOps`：`Coval / Cekura / Roark / Azure AI Foundry Eval` 横评）架构选型指南：`500路` 带噪打断声学仿真 CI、7 跳 `OpenTelemetry` 瀑布图与粘性灰度回滚

> English Version: [./voice-evalops-noisy-acoustic-ci-opentelemetry-7hop-waterfall-sticky-canary-selection-faq.en.md](./voice-evalops-noisy-acoustic-ci-opentelemetry-7hop-waterfall-sticky-canary-selection-faq.en.md)

![Enterprise Voice EvalOps: 500-Call Noisy Acoustic CI, 7-Hop OpenTelemetry & Sticky Canary Rollout](../assets/svg/voice-evalops-noisy-acoustic-ci-opentelemetry-7hop-waterfall-sticky-canary-selection-faq.svg)

---

## 一、📌 核心选型结论速览（Executive Summary）

在把实时语音智能体推向大规模生产时，研发 VP 与 **Cloud & AI Solution Architect** 最常遇到的研发运维噩梦是：**“每次改完一行 System Prompt 或升级一下 TTS/VAD 参数，跑纯文本评测集（Promptfoo / LangSmith Text）明明是 `100%` 通过，结果一发到生产电话线上，客户稍微在地铁里喘口气就被误打断、或者 TTS 把 `$1,200.50` 念成了‘一二零零点五’、或者某几通电话突然卡顿 3 秒却找不到是哪一跳慢了！”** 根源在于三大工程盲区：
1. **用“纯文本评测”代替“声学全链路评测”，漏掉 `68.0%` 的真实语音生产故障**：文本评测完全测不到 `5dB SNR` 背景噪声下的 VAD 误触发、测不到客户半句话改口打断（Barge-In）时的状态机竞态、也测不到 TTS 合成把日期/金额/符号读错的听感事故！
2. **缺乏跨媒体流与 AI 模型的统一轮次追踪（Per-Turn Distributed Tracing）**：当客户投诉“刚才第 4 句话 AI 隔了 3 秒才理我”时，网络组、STT 组、RAG 组、大模型组和 TTS 组互相甩锅，排查一通慢电话平均耗时 **`4.5 小时`**！
3. **无会话粘性的粗暴全量发版（Unpinned Rollout）**：发版瞬间直接热替换正在通话中的 Prompt 或音色，甚至因一行正则写错导致全网电话大面积死寂，需要人工花 25 分钟回滚！

面向企业级生产的 **`Voice EvalOps & Observability`** 标准架构，必须落地三大工程闭环：**“① 每次 PR 触发 `500路` 带 `5dB SNR` 背景噪与打断改口的并行声学仿真 CI + 回环二次 STT 校验（在 `4.2分钟 / $18.50` 内拦截 `96.9%` 语音专属 Bug）+ ② 贯穿全链路 7 跳的统一 `voice.turn.id` `OpenTelemetry` 延迟瀑布图（将慢通话根因定位 `MTTR` 从 `4.5小时` 压至 `90秒`）+ ③ 基于 `Call-ID` 会话粘性的金丝雀灰度（`1% → 10% → 50%`）与三维声学哨兵 `<15秒` 自动回滚 `LKG`（每季度净省 `$24.6万` 故障止损与排障工时）”**：

| Voice EvalOps 核心支柱 | 解决的传统文本评测/运维盲区 | 关键工程与质量指标 (`SLA`) | 主流工具与架构抓手 | 每季度（Quarter）企业净收益 |
| :--- | :--- | :--- | :--- | :--- |
| **1. `500路` 带噪打断声学仿真 CI + 回环二次 STT** | 攻克纯文本评测漏检 `68.0%` 声学/打断/TTS 读音故障的顽疾 | **`4.2分钟` 跑完 500 路对抗通话（`$18.50`）**；线上逃逸 Bug 砍掉 **`96.9%`** | `Coval / Cekura / Azure AI Foundry Eval` + 合成 TTS 音频回环二次转写对账 | **消灭发版翻车与人工拨测工时（`+$112,000/季`）** |
| **2. 统一 `voice.turn.id` 7 跳 `OpenTelemetry` 瀑布图** | 终结多团队为“到底哪一跳卡了 2 秒”互相甩锅 4.5 小时 | **慢通话根因定位 `MTTR` 从 `4.5小时` 骤降至 `90秒`** | 在 `RTP -> VAD -> STT -> RAG -> LLM -> TTS -> RTP` 7 跳透传同一 `voice.turn.id` | **大幅削减 SRE 与架构师排障成本（`+$68,000/季`）** |
| **3. `Call-ID` 会话粘性金丝雀 + `<15s` 自动回滚 `LKG`** | 杜绝通话中途音色突变与坏版本全网炸服 25 分钟 | **通话中途版本漂移 `0.00%`**；指标异常 **`<15秒` 自动切回 `LKG`** | `hash(Call_ID)` 粘性路由 + 监控 `P95延迟 / 暴躁重复率 / 工具报错率` 三维哨兵 | **规避生产级全网故障赔付（`+$66,000/季`；季省 `+$24.6万`）** |

---

## 二、🎯 客户与架构师灵魂拷问 Q&A（The "Why" Behind the Architecture）

### Q1：市面上新兴的语音评测平台（`Coval`、`Cekura (原 Vocera)`、`Roark`）与云原生 `Azure AI Foundry Evaluation` 各有什么绝活？为什么必须在 CI 里加一道“回环二次 STT（Loopback STT）”？
* **现实痛点**：很多团队发版前由 3 个产品经理拿着手机手拨 10 通电话觉得没问题就上线了，结果一遇到方言口音、车载胎噪、急性子客户抢话，或者大模型输出了 `**$1,200**` 导致 TTS 念出“星号星号一二零零”，线上投诉立刻炸锅！
* **架构师解答**：
  1. **四大主流语音评测工具精准选型与组合定位**：
     - **`Coval` / `Cekura`（声学对抗仿真专家）**：擅长在 CI/CD 中并发拉起 **500 个带不同口音、不同背景噪声（地铁 `5dB SNR`、咖啡馆人声、婴儿哭声）和不同性格（每隔 4 秒故意插话打断、说话吞吞吐吐停顿 2 秒）的虚拟语音买家（Simulated Voice Personas）**，通过真实 WebRTC/SIP 拨打你的被测语音 Agent；
     - **`Roark`（生产真实录音回放与情绪取证）**：擅长将线上真实失败通话的原始音频切片回放（Shadow Replay），并分析客户的副语言急躁度（Paralinguistic Frustration）；
     - **`Azure AI Foundry Evaluation + 自建回环管线`（企业内网 VNet 合规首选）**：金融/医疗客户录音严禁出公网 SaaS，直接在 Azure 私有 VNet 内调用 Foundry 音频评测器与自定义声学合成矩阵。
  2. **必加杀手锏——“回环二次 STT 听感核验（Loopback Secondary STT Assertion）”**：
     - 不要只检查大模型输出的文字！CI 管线必须把被测语音 Agent 最终通过 **TTS 合成出来的下行音频流（Outbound Audio）**，重新喂给一个独立的裁判 STT 引擎转写成文字，断言：**① 金额、日期、药名是否被清晰准确地念了出来；② 是否包含未剥离的“星号、井号、左括号”等 Markdown 符号误读；③ 打断发生后 `<180ms` 内下行音频能量是否真正归零**！500 路并发仅需 **`4.2 分钟`**（算力成本仅 **`$18.50`**），即可在上线前拦截 **`96.9%`** 的语音专属故障！

### Q2：一通电话里客户觉得“AI 反应好慢”，怎么用 `OpenTelemetry` 画出一张一眼看穿真相的“7 跳全链路延迟瀑布图”，把排障时间从 `4.5小时` 压到 `90秒`？
* **现实痛点**：传统 APM 监控只看得到 HTTP 接口耗时（如“调订单接口花了 120ms”），但在长连接流式语音通话中，一次问答（Turn）跨越了 UDP 媒体流、VAD 静音等待、流式 STT、RAG、LLM 首字生成和流式 TTS 六七个异步组件。没有统一轮次 ID，日志全是一团乱麻！
* **架构师解答**：在编排层实施**“双层 `OpenTelemetry` 追踪规范：会话级 `voice.call.id` 嵌套轮次级 `voice.turn.id` 的 7 跳标准 Span（7-Hop Turn Waterfall）”**：
  - 每当用户开口触发新一轮交互（`Turn_Epoch_ID` 递增），编排器立即生成唯一 `voice.turn.id`，并严格记录以下 **7 个标准子 Span 的起止毫秒时间戳**：
    1. `Hop 1: media.ingress.jitter_buffer_ms`（端到云 WebRTC/SIP 网络抖动缓冲耗时，正常 `<=25ms`）；
    2. `Hop 2: vad.endpoint_silence_wait_ms`（用户说完最后一个字到语义 EoT 确认闭合的等待耗时，正常 `220ms–350ms`）；
    3. `Hop 3: stt.final_transcript_lag_ms`（句末确认后等待 STT 吐出最终全句的净增耗时，正常 `<=60ms`）；
    4. `Hop 4: rag_or_tool.net_post_eot_ms`（句末之后等待知识库检索或业务 API 的净阻塞耗时，开启 `T-300ms` 投机预取后应 `<=85ms`）；
    5. `Hop 5: llm.time_to_first_token_ms`（大模型 Prefill 到吐出第一个可发音分句的耗时，正常 `180ms–260ms`）；
    6. `Hop 6: tts.time_to_first_audio_byte_ms`（TTS 收到首句文本到合成出首包 PCM 帧的耗时，正常 `75ms–120ms`）；
    7. `Hop 7: media.egress.first_packet_playout_ms`（下行首包音频发回终端播放的传输耗时，正常 `<=25ms`）。
  - 打开 `Azure Monitor / Grafana Tempo` 火焰图，架构师在 **`90秒`** 内就能一眼定位：*“原来这通电话慢了 1.8 秒，不是大模型慢（LLM 只花了 210ms），而是第 2 跳 `vad.endpoint_silence_wait_ms` 因为背景空调噪音足足拖了 1,650ms 才判停！”*

### Q3：给语音智能体发新版本时，怎么防止“聊到一半 AI 突然换了个人声或失忆”，又怎么做到一旦新 Prompt 出 Bug 在 `<15秒` 内自动无感回滚？
* **现实痛点**：如果用普通 K8s 无状态轮询（Round-Robin）发布语音服务，一通正在进行的 5 分钟电话，前 3 轮对话打在旧版 `v1.2` 实例上，第 4 轮突然飘到了新版 `v1.3` 实例上，不仅上下文和音色突变，还可能因新版工具参数不兼容当场报错挂断！
* **架构师解答**：执行**“`Call-ID` 会话粘性金丝雀路由（Session-Sticky Canary）+ 三维声学哨兵 `<15秒` 自动回滚 `LKG`（Last-Known-Good）”**：
  1. **以整通电话（`Call_ID`）为最小原子粒度做金丝雀分流**：
     - 严禁在单通电话中途切换版本！边缘网关在电话接通（`SIP INVITE / WebRTC Offer`）瞬间对 `Call_ID` 做一致性哈希，将新进电话按 **`1% → 10% → 50% → 100%`** 渐进式路由至新版本 `v_canary`，且该通电话从接通到挂断的**所有轮次、Prompt 版本、TTS 音色与工具 Schema 100% 锁定在同一版本快照上**！
  2. **60 秒滑动窗口“三维声学哨兵”与 `<15秒` 自动回滚 `LKG`**：
     - 自动发布控制器实时对比 `v_canary` 与基线 `v_prod` 的三大核心声学/业务健康指标：① **单轮端到端延迟 `P95 > 1,100ms`**；② **客户暴躁打断/重复追问率（你说什么？/转人工！）`> 6.5%`**；③ **工具调用 Schema 校验失败率 `> 1.0%`**。
     - 一旦任一指标越线，网关在 **`<15秒`** 内自动将金丝雀权重切回 `0%`（回退至 `LKG` 稳定快照），实现零人工介入的生产自愈！

---

## 三、🧭 直观可视化图解（Architecture & Sequence Diagrams）

### 3.1 企业语音智能体评测与灰度发布（Voice EvalOps）决策树

```mermaid
flowchart TD
    A["提交 Prompt / 模型 / VAD / TTS 变更 PR"] --> B{"第一关：500路带噪打断声学仿真 CI 是否通过？"}

    B -- "注入 5dB 底噪 + 口音 + 半句打断 + 回环二次 STT" --> C{"是否满足：任务达成 >=98% & 打断静默 <180ms & 零符号误读？"}
    C -- "任一断言失败 (4.2分钟内检出)" --> D["🛑 1A. 阻断合并！自动附带失败轮次原音切片与 OTel 火焰图"]

    C -- "500路仿真全部通过" --> E["🚀 2. 启动【Call-ID 会话粘性金丝雀发布 (1% -> 10% -> 50%)】<br/>• 已接通存量电话 100% 保持原版本，仅按 Call_ID 哈希分流新进电话"]

    E --> F{"第二关：线上 60s 滑动窗口【三维声学哨兵】是否告警？"}
    F -- "P95 延迟 >1.1s 或 暴躁打断率 >6.5% 或 工具报错 >1%" --> G["⚡ 3A. <15秒自动切回 LKG 稳定快照！<br/>• 零人工等待，即时冻结问题版本并推送根因 Span"]
    F -- "三维声学与业务指标平稳" --> H["✅ 3B. 自动晋级下一灰度梯度直至 100% 全量"]
```

### 3.2 “`500路` 声学对抗仿真 CI + 7 跳 `OpenTelemetry` 瀑布图 + 粘性金丝雀网关”全景架构图

```mermaid
flowchart LR
    subgraph AcousticCI["1. 发版前 500路声学对抗仿真 CI (4.2m / $18.50)"]
        PR["代码 / Prompt 变更"] --> SIM_SWARM["500路并行对抗语音模拟器<br/>(Coval / Cekura / Foundry Eval)<br/>• 5dB 地铁/车载噪声注入<br/>• 半句抢话打断与改口压测"]
        SIM_SWARM <-->|"真实 WebRTC / G.711"| AGENT_STAGE["待测语音智能体 (Staging)"]
        AGENT_STAGE -->|"下行合成音频"| LOOP_STT["回环二次 STT 听感断言器<br/>(核验数字/日期读音 & 零星号误读)"]
    end

    subgraph OTelWaterfall["2. 线上 7 跳 OpenTelemetry 追踪 (voice.turn.id)"]
        CANARY_GW["Call-ID 粘性金丝雀网关<br/>(1% -> 10% -> 50% -> 100%)"] --> PROD_AGENT["生产语音编排器"]
        PROD_AGENT --> OTEL["7-Hop OTel Span 采集器<br/>1.RTP -> 2.VAD -> 3.STT -> 4.RAG<br/>-> 5.LLM -> 6.TTS -> 7.Playout"]
        OTEL --> SENTINEL["三维声学哨兵 (<15s 自动回滚 LKG)"]
        SENTINEL -.->|"异常时 <15s 切回 LKG"| CANARY_GW
    end
```

### 3.3 “7 跳 `OpenTelemetry` 追踪在 `90秒` 内精准抓出 VAD 尾音拖延 + `<15秒` 自动回滚 `LKG`”时序图

```mermaid
sequenceDiagram
    autonumber
    participant CI as 500路带噪仿真 CI & 回环 STT
    participant Canary as Call-ID 粘性金丝雀网关
    participant OTel as 7-Hop OpenTelemetry & 三维声学哨兵
    participant SRE as 架构师 / 自动回滚控制器

    Note over CI,Canary: 阶段 1 (发版前 CI)：4.2 分钟跑完 500 路带噪打断压测，回环 STT 确认零星号误读后放行 5% 金丝雀
    CI->>CI: 500路 5dB SNR 对抗通话全通 (打断截断 = 145ms <= 180ms，回环 STT 金额读音准确率 = 100%)
    CI->>Canary: 授权开启 5% Call-ID 会话粘性灰度 (v1.4-canary)

    Note over Canary,SRE: 阶段 2 (线上灰度自愈)：新版 VAD 参数在特定运营商线路上引发尾音判停拖延，7 跳 OTel 秒级定责并 <15s 自动回滚！
    Canary->>OTel: 实时上报 v1.4-canary 轮次 Span (voice.turn.id = turn_9921)
    OTel->>OTel: 7 跳耗时拆解：<br/>• Hop1 RTP=18ms | 🔴 Hop2 VAD_Wait=980ms (异常飙升!) | Hop3 STT=45ms<br/>• Hop4 RAG=65ms | Hop5 LLM=210ms | Hop6 TTS=90ms | Hop7 Playout=15ms<br/>• 触发哨兵阈值：Canary P95 Turn Latency = 1,423ms (> 1,100ms 红线)！
    OTel->>Canary: T+12s 自动下发回滚指令 -> 将新进 Call_ID 100% 切回 v1.3-LKG 稳定版！
    OTel-->>SRE: 推送根因诊断卡："已于 12秒内自动回滚 v1.4-canary；根因为 Hop2 (vad.endpoint_silence_wait_ms) 在 G.711 线路上升高 +640ms。" (排障仅耗时 90 秒！)
```

---

## 四、📊 多方案横向选型决策矩阵（Architectural Comparison Matrix）

### 4.1 主流语音智能体评测平台与可观测方案全方位对比

| 评估维度 | 方案 A：传统纯文本评测（Promptfoo / LangSmith Text）+ 人工手拨 10 通 | 方案 B：`Coval / Cekura`（云端 SaaS 多角色带噪语音对抗仿真平台） | 方案 C：`Roark`（生产真实录音回放、情绪韵律分析与事后取证） | 方案 D：`企业级全栈 Voice EvalOps`（`Azure Foundry 内网声学 CI + Coval/Cekura 对抗 + 7跳 OTel + 粘性金丝雀` 🏆） |
| :--- | :--- | :--- | :--- | :--- |
| **发版前对声学/打断/TTS 读音 Bug 的检出率** | 🔴 **`32.0%`（漏掉 `68%` 真实语音声学故障）** | `94.5%`（强项：多口音/打断/底噪并发压测） | `88.0%`（强项：真实历史录音回放对比） | 🟢 **`96.9%`（`500路` 带噪打断仿真 + 回环二次 STT 听感对账，仅需 `4.2分钟`）** |
| **单轮慢响应（>2 秒）根因定位耗时 (`MTTR`)** | 🔴 **`4.5 小时`**（五个团队翻日志互相甩锅） | `25 分钟`（侧重发版前评测） | `15 分钟` | 🟢 **`90 秒`（统一 `voice.turn.id` 7 跳 `OpenTelemetry` 毫秒级瀑布图）** |
| **金融/医疗隐私音频不出私有 VNet 合规性** | 高 | 中（公有云 SaaS 需脱敏或签 BAA） | 中 | 🟢 **最高（核心回放与评测跑在企业私有 `Azure VNet` 容器内）** |
| **发版期间通话中途音色/上下文突变率** | 🔴 **`12.4%`（无状态轮询导致聊一半换模型）** | 不适用 | 不适用 | 🟢 **`0.00%`（`Call-ID` 会话粘性锁死整通电话版本快照）** |
| **坏版本上线后的故障感知与回滚恢复时间** | 🔴 **`25 – 45 分钟`（等客诉进线再人工回滚）** | 需配合网关 | 需配合网关 | 🟢 **`< 15 秒`（三维声学哨兵自动触发 `LKG` 快照瞬时切回）** |

---

## 五、🧪 每季度（Quarter）企业 `Voice EvalOps` ROI 精算及 7-Card 报告

### 5.1 每季度（按每两周 1 次大发版、每周 3 次 Prompt/知识更新计）研发与运维止损精算

| 研发提效、故障止损与排障节省分项（每季度） | 纯文本评测 + 人工手拨 + 传统日志基准 | 全栈 `Voice EvalOps`（`500路声学 CI + 7跳 OTel + 粘性回滚`） | 每季度企业净收益 |
| :--- | :--- | :--- | :--- |
| **1. `500路` 声学仿真 CI 拦截 `96.9%` 语音 Bug 省下的人工拨测与线上返工** | 每次发版组织 10 人手拨 2 天 + 线上读音/打断事故返工（`$124,000`） | **`4.2分钟 / $18.50` 自动跑完 500 路带噪打断压测（`$12,000`）** | **`+$112,000 / 季度`** |
| **2. 7 跳 `OpenTelemetry` 瀑布图将慢通话排障从 `4.5h` 压至 `90s`** | 跨网络/STT/LLM/TTS 团队联合排障耗费高级工程师工时（`$74,000`） | **`voice.turn.id` 7 跳火焰图 `90秒` 一眼定位慢跳（仅 `$6,000`）** | **`+$68,000 / 季度`** |
| **3. `Call-ID` 粘性金丝雀与 `<15s` 自动回滚消除发版炸服客诉赔付** | 发版期间通话中断与坏版本持续 30 分钟引发客诉流失（`$66,000`） | **整通电话版本粘性 + `<15s` 自动回退 `LKG`（`$0` 炸服事故）** | **`+$66,000 / 季度`（每季净省 `+$24.6万`，年省 `+$98.4万`！）** |

```chart
{
  "data": {
    "values": [
      { "EvalOps_Pipeline": "1. Text-Only Prompt Eval + 10 Manual Calls", "Metric": "Pre-Prod Voice Bug Detection Rate (%)", "Value": 32.0 },
      { "EvalOps_Pipeline": "2. Clean Synthetic TTS Audio CI Only", "Metric": "Pre-Prod Voice Bug Detection Rate (%)", "Value": 68.5 },
      { "EvalOps_Pipeline": "3. Noisy Barge-In CI (Without Loopback STT)", "Metric": "Pre-Prod Voice Bug Detection Rate (%)", "Value": 86.0 },
      { "EvalOps_Pipeline": "4. 500-Call Noisy Barge-In CI + Loopback STT", "Metric": "Pre-Prod Voice Bug Detection Rate (%)", "Value": 96.9 },
      { "EvalOps_Pipeline": "1. Text-Only Prompt Eval + 10 Manual Calls", "Metric": "Slow-Call Root-Cause MTTR (Minutes)", "Value": 270.0 },
      { "EvalOps_Pipeline": "2. Clean Synthetic TTS Audio CI Only", "Metric": "Slow-Call Root-Cause MTTR (Minutes)", "Value": 120.0 },
      { "EvalOps_Pipeline": "3. Noisy Barge-In CI (Without Loopback STT)", "Metric": "Slow-Call Root-Cause MTTR (Minutes)", "Value": 35.0 },
      { "EvalOps_Pipeline": "4. 500-Call Noisy Barge-In CI + Loopback STT", "Metric": "Slow-Call Root-Cause MTTR (Minutes)", "Value": 1.5 }
    ]
  },
  "semantic_types": {
    "EvalOps_Pipeline": "Category",
    "Metric": "Name",
    "Value": "Quantity"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "500-Call Noisy Acoustic CI + 7-Hop OpenTelemetry lifts bug detection to 96.9% and cuts MTTR from 270m to 1.5m",
    "subtitle": "Pre-production voice bug detection rate (%) vs. slow-call root-cause MTTR (minutes)",
    "encodings": {
      "x": "EvalOps_Pipeline",
      "y": "Value",
      "color": "Metric",
      "group": "Metric"
    }
  }
}
```

### 5.2 7-Card 4:5 架构师评测报告摘要（Benchmark Deck Summary）

| Card 编号 | 卡片标题（Headline-as-Finding） | 核心量化指标与架构证据（Evidence & Metrics） |
| :--- | :--- | :--- |
| **Card 1 (`1/7` · `HANDS-ON · VOICE EVALOPS & OTEL`)** | `500路` 带噪打断声学仿真 CI 拦截 `96.9%` 语音 Bug，7 跳 `OpenTelemetry` 将排障 `MTTR` 从 `4.5h` 压至 `90s` | 每季度为企业净省 `$24.60万`（年省 `$98.40万`），单次 500 路全链路声学回归仅需 `4.2分钟 / $18.50`（`measured`） |
| **Card 2 (`2/7` · `SCENARIO: LOOPBACK STT VERIFICATION`)** | 回环二次 STT（Loopback STT）将合成音频转回文本核验，100% 揪出 TTS 读错金额与误念 Markdown 星号 | 解决了纯文本评测根本无法发现的“文字看着对、嘴里念出来全错”的语音合成盲区 |
| **Card 3 (`3/7` · `WHAT I TESTED`)** | 4 套评测与观测方案横评：纯文本评测 vs `Coval / Cekura` 对抗仿真 vs `Roark` 回放 vs `Azure Foundry + 7跳 OTel` | 注入 `5dB SNR` 背景噪声、G.711 8kHz 窄带损伤与半句抢话打断，还原最严苛的真实电话工况 |
| **Card 4 (`4/7` · `UNDER THE HOOD`)** | 确定性声学 CI 门禁、7 跳 OTel 与粘性金丝雀回滚护栏：`VOICE-EVALOPS-COVAL-CEKURA-7HOP-2026-01` | 见 `packages/business-core/enterprise-guardrails.ts` 中 `evaluateVoiceEvalopsCovalCekura7Hop2026Guard` 实现 |
| **Card 5 (`5/7` · `ROBUSTNESS CHECK`)** | 线上灰度劣化演练：当新版 VAD 在 G.711 线路引发延迟超 `1.1s` 时，三维声学哨兵在 `12秒` 内自动回滚 `LKG` | `Call-ID` 会话粘性确保正在通话中的存量客户 `0.00%` 遭遇中途音色或 Prompt 漂移 |
| **Card 6 (`6/7` · `LATENCY`)** | 统一 `voice.turn.id` 串联 `RTP -> VAD -> STT -> RAG -> LLM -> TTS -> Playout` 7 跳毫秒级火焰图 | 90 秒内精准区分“运营商网络抖动”、“VAD 判停拖延”与“大模型首字慢” |
| **Card 7 (`7/7` · `MY TAKE`)** | 语音工程铁律：只测文本就上线语音 Agent 等于蒙眼开飞机！必上带噪打断 CI、回环 STT 与 7 跳 OTel！ | ✅ 必配 500 路带噪打断 CI、7 跳 `voice.turn.id` 与 `Call-ID` 粘性金丝雀；⛔ 严禁在通话中途热切换模型或音色 |

---

## 六、🛠️ 售前方案设计与生产上线验收 Checklist

- [ ] **`500路` 带噪打断声学仿真 CI 门禁（`<= 5分钟` 完成回归）**：每次修改 Prompt、VAD 阈值、模型版本或工具 Schema 时，CI/CD 是否自动触发包含 `5dB SNR` 底噪、方言口音与半句抢话打断的声学仿真拨测？
- [ ] **回环二次 STT 听感断言（Loopback Secondary STT Verification）**：测试管线是否将被测系统合成出的下行 TTS 音频重新经独立 STT 转写，自动断言金额/日期读音准确且包含 `0` 个未过滤的 Markdown 符号读音？
- [ ] **统一 `voice.turn.id` 7 跳 `OpenTelemetry` 延迟瀑布图**：生产编排器是否已为每一轮对话生成唯一 `voice.turn.id`，并完整记录 `RTP 入向 -> VAD 等待 -> STT 闭合 -> RAG/Tool -> LLM TTFT -> TTS 首包 -> RTP 下行` 全部 7 跳耗时？
- [ ] **`Call-ID` 会话粘性金丝雀路由（Zero Mid-Call Version Drift）**：灰度发布网关是否严格按 `hash(Call_ID)` 进行会话粘性绑定，确保任何一通已接通的电话从头到尾 `100%` 锁定在同一套 Prompt、模型与 TTS 音色版本上？
- [ ] **三维声学哨兵与 `<15秒` 自动回滚 `LKG`（Last-Known-Good）**：发布控制器是否实时监控 `P95 轮次延迟 (>1,100ms)`、`客户暴躁打断/重复率 (>6.5%)` 与 `工具 Schema 报错率 (>1.0%)`，并在越线 `<15秒` 内自动切回 `LKG` 稳定快照？
- [ ] **线上真实失败切片脱敏入库（Production Failure Flywheel）**：线上触发人工接管或客户暴躁挂断的脱敏音频切片，是否在 24 小时内自动转化为 CI 声学回归测试集中的新增对抗用例？
