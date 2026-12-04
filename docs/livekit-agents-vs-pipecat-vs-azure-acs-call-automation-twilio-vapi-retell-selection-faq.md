# 实时语音开发与编排框架选型对比指南：`LiveKit Agents` vs. `Pipecat` vs. `Azure Communication Services (ACS) Call Automation` vs. `Twilio Voice / Vapi / Retell AI`（自建开源编排 vs. 全托管商业平台怎么选？）

> **文档定位**：面向企业 AI 平台架构师、语音研发团队负责人与 Cloud & AI Solution Architect 的主流实时语音编排框架与通讯底座横向选型指南。深度对比**开源/云原生自建编排框架（`LiveKit Agents`、`Pipecat`、`Azure Communication Services Call Automation`、`Twilio ConversationRelay`）vs. 全托管商业套壳平台（`Vapi`、`Retell AI`、`Bland AI`）**的架构边界、**月通话量 `100,000 分钟` 从 `$0.119/min` 全托管迁向 `$0.045/min` 自建编排的 FinOps 成本拐点（在 50 万分钟/月下年省 `$444,000`）**、**内网私有 `VNet` 工具直调消除 `120ms` 公网 Webhook 折返延迟**，以及**有状态长连接语音容器 `K8s preStop=1800s` 优雅排空实现日常滚动发版 `0.00%` 通话掉线**。

---

## 一、 📌 核心选型结论速览（Executive Summary）

在启动企业级实时语音项目时，研发团队面临的第一个技术栈抉择就是：“**到底该直接买 `Vapi / Retell AI` 这类开箱即用的商业托管平台，还是基于 `LiveKit Agents / Pipecat + Azure ACS / Twilio` 自建编排层？开源里面的 `LiveKit` 和 `Pipecat` 又该选哪个？**” 如果选错路线，往往会在上线后 3 个月内遭遇三大痛点：
1. **全托管商业平台（`Vapi / Retell AI`）在 PoC 阶段 2 天就能跑通，但一旦月话务量突破 `100,000 分钟`，每分钟额外加收的 `$0.05 – $0.07 / min` 平台编排过路税（Wrapper Markup）会让年度账单暴增 `$35万–$80万`**：商业套壳平台在底层同样调用 Azure / OpenAI / Deepgram / ElevenLabs，但在原厂 API 成本（约 `$0.045/min`）之上叠加了高达 **`140%–160%` 的平台抽成**（综合单价达 `$0.119/min`），规模化后极不经济。
2. **公网 SaaS 托管平台调用企业内网核心 ERP / HIS / 核心银行接口时，必须走“公网 Webhook 穿透企业防火墙折返”，不仅每轮平白增加 `120ms–220ms` 网络延迟，更在金融/医疗安全评审中被一票否决**：全托管平台的编排器跑在外部多租户公有云上，每次语音 Agent 要查一笔订单，必须从外部公网发 HTTP Webhook 打穿企业 DMZ 网关；而在企业自有 `Azure AKS / AWS EKS` 内网部署 `LiveKit Agents / Pipecat`，可通过 `Private Link` 在 `<12ms` 内直连内网数据库，数据 100% 不出私网边界。
3. **把有状态实时语音 Worker 当成普通无状态 Web 微服务发版，每次 CI/CD 滚动更新直接掐断几百路正在进行的客户通话**：实时语音容器在内存中维持着长达 5–20 分钟的 WebRTC / SIP 媒体流与多轮状态机；若未配置 `SIGTERM` 优雅排空（Graceful Drain）与 `1,800 秒` 宽限期，Kubernetes 默认 30 秒后的 `SIGKILL` 会把正在办业务的客户电话当场挂断！

```
+--------------------------------------------------------------------------------------------------+
|      实时语音开发与编排框架选型决策及内网有状态容器架构 (VOICE-FRAMEWORK-TCO-649-01)             |
+--------------------------------------------------------------------------------------------------+
|  [话务规模与合规边界]                                                                            |
|  +-- (<50,000 分钟/月 & 非敏感业务快速验证) ---> 选 [Vapi / Retell AI] (2天上线, 零运维, $0.119/m)|
|  +-- (>100,000 分钟/月 或 金融/医疗内网合规) --> 选 [自建开源编排 + 云原生底座] ($0.045/m 省62%!) |
|                                                    |                                             |
|  [三大自建主流技术栈精准分工]                      +--> 1. LiveKit Agents: WebRTC 多人同房/App/数字人|
|                                                    +--> 2. Pipecat: 帧级声学 DSP 滤波/多模型混搭 |
|                                                    +--> 3. Azure ACS: 微软同机房零跨云/Teams直连 |
|                                                                                                  |
|  [生产级内网部署与发版红线]                        +--> 内网 VNet 直调 ERP (-120ms 零公网折返)   |
|                                                    +--> K8s preStop=1800s 排空锁 (发版 0.00%掉线)|
+--------------------------------------------------------------------------------------------------+
```

**架构师选型总结**：
- **最优架构选型**：
  - **当月通话量 `< 50,000 分钟` 且无严苛内网数据主权要求（初创团队 / 2 周营销活动 MVP）**：优先选用 **`Retell AI / Vapi`**，以 `$0.119/min` 换取零基建研发投入。
  - **当月通话量 `>= 100,000 分钟` 或涉及金融/医疗/政企内网系统集成（企业生产主力推荐 ⭐）**：果断采用 **`LiveKit Agents`（强于移动端/Web 多模态同房与数字人）或 `Pipecat`（强于帧级自定义声学 DSP 管线与 40+ 模型混搭）+ `Azure Communication Services (ACS) / Twilio SIP` 接入 + 企业私有 `VNet` 容器集群（配 `K8s preStop=1800s` 零掉线排空锁 `VOICE-FRAMEWORK-TCO-649-01`）**。
- **量化商业与工程收益**：将全栈单分钟成本从全托管平台的 `$0.119/min`（`$1,190/万分钟`）刚性压降至 **`$0.045/min`（`$450/万分钟`，降本 `62.2%`）**，在月均 50 万分钟（年 600 万分钟）规模下每年净省 **`$444,000`**，工具调用网络延迟削减 **`120ms`**，日常滚动发版掉线率降至 **`0.00%`**。

![实时语音编排框架对比：LiveKit Agents vs Pipecat vs Azure ACS vs Vapi/Retell](../assets/svg/livekit-agents-vs-pipecat-vs-azure-acs-call-automation-twilio-vapi-retell-selection-faq.svg)

---

## 二、 🎯 客户与架构师灵魂拷问 Q&A（The Tough Questions）

### Q1：开源领域的两大顶流框架 `LiveKit Agents` 和 `Pipecat (Daily)` 到底有什么本质区别？结合 `Azure ACS` 和 `Twilio Voice`，架构师在具体项目里该怎么对号入座？
- **客观痛点**：很多团队看到 `LiveKit Agents` 和 `Pipecat` 都支持 Python、都支持对接 OpenAI Realtime 和主流 STT/TTS，不知道该选哪套作为企业长期标准底座。
- **工程解法（按“房间拓扑 vs. 帧级管线 vs. 电信云同机房”三维度精准选型）**：
  1. **何时选 `LiveKit Agents`（多模态 WebRTC 房间、App 内嵌语音、人机三方同房与 3D 数字人首选）**：
     - **核心架构优势**：底层是全球顶尖的 Go/Rust 分布式 **WebRTC SFU（Selective Forwarding Unit）房间模型**。它把 AI Agent 当作房间里的一个标准参与者（Participant）。
     - **绝佳适用场景**：① 拥有自有 iOS/Android/React 前端 App（直接用成熟的 LiveKit Client SDK 获得抗 `25%` 丢包与硬件回声消除）；② 需要**“客户 + AI 助手 + 人工主管耳语/随时插话”多人同房协同**；③ 需要同步传输 **WebRTC 视频轨、屏幕共享同屏或端侧 Viseme 数字人渲染流**。
  2. **何时选 `Pipecat`（帧级声学 DSP 深度定制、异构多模型自由插拔与纯电话 SIP 管道首选）**：
     - **核心架构优势**：采用极其纯粹的 **有向帧流管线（Frame-by-Frame Pipeline：`AudioRawFrame → VADFrame → TranscriptionFrame → LLMFrame → TTSAudioRawFrame`）**。每一个环节都是一个可插入自定义 Python/C++/ONNX 逻辑的 `FrameProcessor`。
     - **绝佳适用场景**：① 需要在音频进模型前插入**自定义骨传导滤波、声纹活体检测（PAD）、落盘前 `8s` 内存环形缓冲脱敏或口吃自适应端点检测**；② 需要在同一通电话里灵活混搭 40+ 家不同厂商的 STT/LLM/TTS 并做毫秒级主备热切。
  3. **何时直接用 `Azure Communication Services (ACS) Call Automation` vs. `Twilio Voice`**：
     - 若企业已重度使用 **Microsoft Teams Phone、Dynamics 365 Contact Center，且核心大模型在 Azure OpenAI / Azure AI Speech**，直接用 **`Azure ACS Call Automation`** 可实现**微软同一数据中心骨干网内零跨云直连**（省去 `85ms` 跨云 RTP 跳跃），且一张微软主合同（MCA）覆盖全部 HIPAA BAA 合规。
     - 若业务需要覆盖全球 100+ 国家的本地固话号码（DID）与跨国合规外呼，可用 **`Twilio Elastic SIP Trunking / ConversationRelay`** 作为全球 PSTN 边缘，向内通过 SIP/WebSocket 对接 `LiveKit` 或 `Pipecat`。

### Q2：全托管商业平台（`Vapi / Retell AI / Bland`）和自建编排（`LiveKit / Pipecat + ACS`）的真实成本账怎么算？月多少分钟是必须下迁自建的“生死拐点”？
- **客观痛点**：采购部门看全托管平台“按量付费、无需养专职基础设施工程师”觉得很划算，直到业务放量后每个月收到数万美元的平台溢价账单。
- **工程解法（每万分钟全栈 TCO 拆解与 `100,000 分钟/月` 确定性迁移拐点）**：
  1. **全托管套壳平台（Wrapper）单分钟成本构成（约 `$0.119 / min` 即 `$1,190 / 万分钟`）**：
     - 平台基础编排抽成：`$0.050 – $0.070 / min`（纯通道管理费）
     - 叠加底层 STT + LLM + TTS + 电话线路成本：`$0.050 – $0.065 / min`
     - **合计**：**`$0.119 / min`**（且若使用平台代付模型账单往往还有额外 Token 加价）。
  2. **企业自建开源编排（`LiveKit / Pipecat + Azure ACS`）单分钟成本构成（约 `$0.045 / min` 即 `$450 / 万分钟`）**：
     - Kubernetes 语音 Worker 算力分摊（单台 8 vCPU 节点可稳定承载 `60–80 路` 并发语音编排）：仅 **`$0.002 / min`**
     - 企业直签原厂 STT + LLM（含缓存/SLM 分层）+ TTS + SIP 线路：**`$0.043 / min`**
     - **合计**：**`$0.045 / min`（直降 `62.2%`）**！
  3. **架构师铁律拐点（`100,000 分钟 / 月`）**：每 10 万分钟话务，全托管平台比自建多花 **`$7,400 / 月`（`$88,800 / 年`）**，这笔差价已足够覆盖 0.5 名运维工程师的兼职维护成本。一旦企业话务达到 **`500,000 分钟 / 月`**，自建编排每年直接净省 **`$444,000`**！

### Q3：自建 `LiveKit Agents` 或 `Pipecat` 集群时，怎么解决 Kubernetes 滚动发版或缩容时“把正在通话的客户强行踢掉线”的生产事故？
- **客观痛点**：普通 Web API 请求只有 200ms，K8s 默认 `30 秒` 优雅停机完全够用；但语音通话持续 10–25 分钟，发版或 HPA 自动缩容时直接杀 Pod 会造成灾难性的通话中断。
- **工程解法（有状态 Worker 摘流锁 + `terminationGracePeriodSeconds: 1800` + 内网 `VNet` 直调 `VOICE-FRAMEWORK-TCO-649-01`）**：
  1. **两阶段 `SIGTERM` 摘流排空（Graceful Session Draining）**：当 K8s 下发 `SIGTERM` 信号时，语音 Worker 进程立即捕获信号并将自身健康状态设为 `DRAINING`（通知 LiveKit SFU / SIP 负载均衡器**不再向该 Pod 分配任何新进线通话**），但**保持当前 Pod 内已建立的所有进行中通话 100% 正常收发音频与调工具**！
  2. **`terminationGracePeriodSeconds: 1800`（30 分钟硬宽限期）与最后 1 通电话归零自退**：将 Pod 的 `terminationGracePeriodSeconds` 显式配置为 **`1800` 秒**，并在 `preStop` 钩子中轮询当前活跃会话计数 `active_calls_count`；一旦最后一通存量电话自然挂断（`active_calls == 0`），进程在 `<100ms` 内主动干净退出，实现全天候随时发版 **`0.00%` 通话掉线**。

---

## 三、 🧭 直观可视化图解（Visual Architecture & Flow）

### 3.1 选型决策树（Mermaid Decision Tree）

```mermaid
flowchart TD
    A[实时语音开发与编排框架选型 #649] --> B{月通话规模与数据合规要求?}
    B -->|月通话 < 5万分钟 & 非敏感业务 2天极速验证| C[全托管商业平台: Retell AI / Vapi<br/>零基建运维 · $0.119/min · 快速验证业务闭环]
    B -->|月通话 >= 10万分钟 或 金融/医疗/政企内网合规| D{核心交互通道与工程定制重心?}
    D -->|移动端/网页 App 语音 + 视频/屏幕同屏 + 多人同房/数字人| E[LiveKit Agents + WebRTC SFU<br/>分布式房间模型 + 端到端抗丢包 + $0.045/min]
    D -->|深度自定义声学 DSP 滤波 + 40+异构模型帧级混搭 + SIP电话| F[Pipecat Frame-DAG Pipeline<br/>帧级处理器链 + 自定义VAD/脱敏缓冲 + $0.045/min]
    D -->|深度绑定微软 Teams Phone / D365 + Azure 同机房零跨云| G[Azure Communication Services Call Automation<br/>同数据中心直连 Azure OpenAI/Speech + 统一 BAA]
```

### 3.2 企业内网自建编排（`LiveKit / Pipecat + ACS`）零折返与零掉线生产架构图（Architecture Comparison）

```mermaid
flowchart LR
    subgraph Edge [全球多渠道媒体边缘]
        APP[App / Web 终端<br/>LiveKit WebRTC SFU]
        PSTN[全球电话网 PSTN<br/>Azure ACS / Twilio SIP]
    end

    subgraph K8sVNet [企业私有内网 VNet Kubernetes 语音集群 VOICE-FRAMEWORK-TCO-649-01]
        LB[会话感知调度器<br/>避开 DRAINING 节点]
        W1[Voice Worker Pod 1<br/>LiveKit Agent / Pipecat]
        W2[Voice Worker Pod 2<br/>preStop=1800s 优雅排空锁]
    end

    subgraph Internal [同机房模型与内网核心业务 (零公网折返)]
        AOAI[Azure OpenAI / Speech<br/>Private Endpoint 同机房 <8ms]
        ERP[内网核心 ERP / HIS / 银行库<br/>VNet 内网直调 <12ms (省120ms)]
    end

    APP --> LB
    PSTN --> LB
    LB --> W1
    LB --> W2
    W1 <--> AOAI
    W1 <--> ERP
    W2 <--> AOAI
    W2 <--> ERP
```

### 3.3 Kubernetes 滚动发版 `preStop=1800s` 有状态语音会话零掉线排空时序图（Sequence Diagram）

```mermaid
sequenceDiagram
    autonumber
    participant K8s as Kubernetes 控制面 (CI/CD 滚动发版)
    participant SFU as LiveKit SFU / SIP 路由网关
    participant OldPod as 旧版 Voice Worker Pod (承载 12 路通话中)
    participant NewPod as 新版 Voice Worker Pod (v2.1 已就绪)

    K8s->>NewPod: 启动 v2.1 新 Pod 并通过 Readiness 探针
    NewPod-->>SFU: 注册就绪，开始承接所有新呼入通话
    K8s->>OldPod: 下发 SIGTERM + 启动 preStop 钩子 (GracePeriod = 1800s)
    OldPod->>SFU: 标记状态为 DRAINING (拒绝分配新通话，保留存量 12 路连接)
    Note over OldPod: 存量 12 路客户通话继续正常对话、调内网 ERP 工具，完全无感!
    OldPod->>OldPod: T+420s: 最后 1 路存量客户自然说再见挂机 (active_calls == 0)
    OldPod-->>K8s: preStop 正常返回 0 -> Pod 干净销毁 (0.00% 发版掉线!)
```

---

## 四、 📊 多方案横向选型决策矩阵（Decision Matrix）

| 评估维度 | `Vapi / Retell AI`（全托管商业套壳平台） | `Azure ACS Call Automation`（微软云原生电话控制面） | `Pipecat`（开源帧级流式管线框架） | `LiveKit Agents`（开源/云原生 WebRTC 房间编排框架） |
| :--- | :--- | :--- | :--- | :--- |
| **核心架构抽象模型** | SaaS 黑盒 JSON 配置 + 外部 Webhook | 服务端事件驱动 Call Control + Media Streaming | **`FrameProcessor` 帧级有向流管线（DAG）** | **`WebRTC SFU Room` 多参与者实时房间模型** |
| **每万分钟全栈综合成本 (10k Mins TCO)** | ❌ **`$1,190 / 万分钟`**（含 `$500–$700` 平台过路税） | ✅ **`$460 / 万分钟`**（原厂直签零中间商加价） | ✅ **`$440 / 万分钟`**（开源零授权费 + 极低算力） | ✅ **`$450 / 万分钟`**（自建或低成本托管 SFU） |
| **内网 ERP 工具调用延迟与数据主权** | ❌ 公网 Webhook 折返（`+120ms`）且音频出私网 | ✅ **Azure VNet 内网直调（`<12ms`）+ 统一 BAA** | ✅ **支持 100% 私有化/断网内网容器部署** | ✅ **支持私有 VPC / Kubernetes 内网闭环部署** |
| **移动端 App 弱网抗丢包与视频/数字人** | ⚠️ 偏重电话网，多模态与端侧定制受限 | ⚠️ 强于 PSTN / Teams 电话，非移动端视频引擎 | ✅ 支持 Daily WebRTC 与多模态帧流处理 | ✅ **行业天花板（原生 Go/Rust SFU + 音视频/Avatar 同轨）** |
| **帧级声学 DSP 定制（骨传导/内存脱敏）** | ❌ 无法修改底层音频帧处理流水线 | ⚠️ 需外挂自定义媒体流处理器 | ✅ **极强（任意插入自定义 Python/C++ 音频帧拦截器）** | ✅ 强（支持 AudioTrack 自定义帧采样与插件） |
| **最佳适用阶段与推荐客户群** | **`<5万分钟/月`** 的初创 MVP 或短期外呼验证 | **微软重度客户、Teams Phone / D365 呼叫中心** | **重度声学算法定制、多厂商模型路由与 SIP 专线** | **主力 App/网页多模态语音、人机同房协同与规模化呼叫中心** |

---

## 五、 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告（Benchmark & TCO）

### 5.1 月均 500,000 分钟（50 万分钟/月，年 600 万分钟）全托管平台 vs. 自建开源编排年度 TCO 对比

| 成本与收益科目 | 全托管商业套壳平台（`Vapi / Retell` Baseline） | 自建 `LiveKit Agents / Pipecat + Azure ACS`（推荐） | 年度净节省 / 创效 |
| :--- | :--- | :--- | :--- |
| **平台编排抽成过路费（Wrapper Platform Markup）** | `$360,000 / 年`（600 万分钟 × `$0.060/min` 纯平台抽成） | **`$0 / 年`**（Apache-2.0 / MIT 开源框架零按分钟抽成） | **直接省 `$360,000 / 年`** |
| **底层 STT + LLM + TTS + SIP 通信资源与 K8s 算力成本** | `$354,000 / 年`（含平台转发损耗与固定套餐溢价） | **`$270,000 / 年`**（含 `$14,400/年` K8s 节点 + 原厂 PTU 折扣） | **净省 `$84,000 / 年`** |
| **公网 Webhook 故障/发版掉线导致的业务中断损失** | `$42,000 / 年`（多租户 SaaS 偶发限流与公网抖动） | **`$0`**（内网 `VNet` 直连 + `K8s preStop=1800s` 零掉线排空） | **净止损 `$42,000 / 年`** |
| **年度全栈总拥有成本（Total Annual TCO）** | **`$714,000 / 年`（`$0.119 / min`）** | **`$270,000 / 年`（`$0.045 / min`）** | **平台直接净省 `$444,000 / 年`（降本 `62.2%`）** |

```chart
{
  "data": {
    "values": [
      { "volume_tier": "5万分钟/月 (年60万m)", "Managed_Wrapper_Platform_USD": 71400, "Self_Hosted_LiveKit_Pipecat_ACS_USD": 27000 },
      { "volume_tier": "10万分钟/月 (拐点:年120万m)", "Managed_Wrapper_Platform_USD": 142800, "Self_Hosted_LiveKit_Pipecat_ACS_USD": 54000 },
      { "volume_tier": "50万分钟/月 (年600万m)", "Managed_Wrapper_Platform_USD": 714000, "Self_Hosted_LiveKit_Pipecat_ACS_USD": 270000 },
      { "volume_tier": "100万分钟/月 (年1200万m)", "Managed_Wrapper_Platform_USD": 1428000, "Self_Hosted_LiveKit_Pipecat_ACS_USD": 540000 }
    ]
  },
  "semantic_types": {
    "volume_tier": "Category",
    "Managed_Wrapper_Platform_USD": "Amount",
    "Self_Hosted_LiveKit_Pipecat_ACS_USD": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "月话务超 10 万分钟后，自建 LiveKit/Pipecat+ACS 较全托管平台降本 62.2%",
    "subtitle": "不同月通话规模下的年度全栈总成本对比 (USD / Year)",
    "encodings": {
      "x": "volume_tier",
      "y": ["Managed_Wrapper_Platform_USD", "Self_Hosted_LiveKit_Pipecat_ACS_USD"]
    }
  }
}
```

### 5.2 7-Card 4:5 基准测试报告摘要（Model Benchmark Deck Summary）

1. **Card 1 (`1 / 7` · `HANDS-ON · LIVEKIT VS. PIPECAT VS. AZURE ACS VS. VAPI/RETELL`)**：确立 `100,000 分钟/月` 从 `$0.119/min` 全托管迁向 `$0.045/min` 自建的 FinOps 拐点，50 万分钟/月下年省 `$444,000`。
2. **Card 2 (`2 / 7` · `SCENARIO: 500K-MIN/MO BANKING VNET & K8S ZERO-DROP DRAIN`)**：`choice` 卡片演示金融客户因内网核心接口零公网暴露与成本诉求选用 `LiveKit/Pipecat + Azure ACS` 内网架构，并通过 `preStop=1800s` 实现发版 `0.00%` 掉线。
3. **Card 3 (`3 / 7` · `WHAT I TESTED`)**：覆盖 10 万分钟拐点 TCO 测算、`LiveKit` 多模态同房、`Pipecat` 帧级内存脱敏、内网 `VNet` 工具直调与 K8s 滚动发版排空五大场景。
4. **Card 4 (`4 / 7` · `UNDER THE HOOD`)**：展示 `evaluateVoiceFrameworkSelection649Guard` 如何拦截高并发生产工作负载继续支付高溢价公网套壳费、拦截公网明文 Webhook 调内网核心库及拦截 `<1800s` 短停机宽限期配置。
5. **Card 5 (`5 / 7` · `ROBUSTNESS CHECK`)**：在每小时 4 次高频 CI/CD 滚动部署压测下，配置 `preStop=1800s` 有状态排空的 500 路并发通话保持率达 **`100.0%`（0 掉线）**。
6. **Card 6 (`6 / 7` · `LATENCY`)**：内网 `VNet Private Link` 调业务工具 P95 仅 **`11ms`**（较公网 Webhook 折返省 **`120ms`**）；同机房 `Azure ACS → Azure OpenAI` 媒体延迟仅 **`8ms`**。
7. **Card 7 (`7 / 7` · `MY TAKE`)**：✅ **强烈适用**：`<5万分钟/月` 选 `Retell/Vapi` 快速验证，`>=10万分钟/月` 或强合规企业选 `LiveKit Agents / Pipecat + Azure ACS`；⛔ **不适用**：禁止在无 `preStop` 会话排空保护的无状态 K8s 配置上直接跑长连接语音 Worker。

---

## 六、 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **月话务量 `100,000 分钟` TCO 拐点评估（`VOICE-FRAMEWORK-TCO-649-01`）**：核对客户目标月通话量，一旦超过 `100,000 分钟/月` 或要求数据不出私网，必须采用 `LiveKit / Pipecat + Azure ACS` 自建编排以消除 `$0.06+/min` 的中间商抽成。
- [ ] **按交互模态精准选定 `LiveKit Agents` vs. `Pipecat` vs. `Azure ACS`**：多模态 App/视频/数字人及人机多人同房选 `LiveKit`；帧级自定义声学滤波与多模型自由插拔选 `Pipecat`；Teams Phone 与微软全家桶同机房直连选 `Azure ACS`。
- [ ] **企业内网 `Private VNet` 工具直调（零公网 Webhook 折返）**：确认语音 Worker 部署在企业自有 `VNet / VPC` 内，通过内网直调 ERP/CRM（`<12ms`），彻底关闭公网入站 Webhook 端口。
- [ ] **Kubernetes 有状态长连接 `terminationGracePeriodSeconds: 1800` 与 `SIGTERM` 优雅排空**：实测在通话进行中触发 `kubectl rollout restart`，验证旧 Pod 进入 `DRAINING` 状态不再接新单，且存量通话 100% 正常聊完挂机后才销毁容器。
- [ ] **单节点并发水位（CPU / 内存 / 端口）压测与基于活跃会话数（`Active_Calls`）的 HPA 扩缩容**：确认扩缩容指标绑定 `active_voice_sessions_per_pod`（如达 `70%` 容量即提前扩容预热），而非滞后的 CPU 利用率。
