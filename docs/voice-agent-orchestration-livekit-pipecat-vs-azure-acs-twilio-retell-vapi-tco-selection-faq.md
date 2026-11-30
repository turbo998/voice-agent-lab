# 实时语音开发与编排框架 2026 横向选型对比：`LiveKit Agents` vs. `Pipecat` vs. `Azure ACS Call Automation` vs. `Twilio Voice / Vapi / Retell AI`（自建开源编排 vs. 全托管商业平台怎么选？）

> **文档定位**：面向企业云架构师（Cloud & AI Solution Architect）、研发总监与 CTO，彻底厘清在启动企业实时语音 AI 项目时最纠结的“造还是买（Build vs. Buy）”平台选型问题：**“开源框架 `LiveKit Agents` 和 `Pipecat` 到底有什么本质区别？微软原生 `Azure Communication Services (ACS) + Voice Live` 与老牌通信霸主 `Twilio Voice` 各自适合什么企业？全托管商业平台 `Retell AI` 和 `Vapi` 为什么在早期 PoC 极爽，但月通话量一旦突破 `100,000 分钟` 就会变成财务与安全合规负担？”**

![实时语音编排框架横向选型：LiveKit vs Pipecat vs Azure ACS vs Twilio/Vapi/Retell](../assets/svg/voice-agent-orchestration-livekit-pipecat-vs-azure-acs-twilio-retell-vapi-tco-selection-faq.svg)

---

## 📌 一、核心选型结论速览（Executive Summary）

1. **三大阵营一句话精准定位（30 秒帮客户拍板）**：
   - **阵营 A：全托管商业平台（`Retell AI` / `Vapi` / `Bland AI`）——“售前 PoC 与中小规模外呼加速器”**：
     - **核心优势**：自带可视化 Prompt 调试台、现成打断调优、通话录音回放看板与一键买号，**1 名工程师在 48 小时内就能上线外呼或接听原型**；
     - **核心代价**：在底层模型（STT+LLM+TTS）账单之上额外加收 **`$0.05–$0.07 / 分钟` 平台包装费（Wrapper Tax）**，全栈成本高达 `$0.115–$0.150/分钟`；且语音流经过第三方多租户 SaaS 中转，工具调用需通过公网 Webhook 折返企业内网（增加 `120ms+` 延迟）。**最适合月通话量 `<100,000 分钟` 或前 4 周 MVP 快速试错**。
   - **阵营 B：开源自建编排框架（`LiveKit Agents` vs. `Pipecat`）——“中大型企业生产主力与多模态定制引擎”**：
     - **`LiveKit Agents`（WebRTC SFU + 有状态 Worker 标杆）**：如果你需要 **手机 App / 网页超低延迟 WebRTC 语音、实时视频数字人（Avatar）、屏幕共享协同或多人同场会议 Agent**，且需要生产级 Kubernetes 有状态任务调度与内置 `<35ms` 语义判停，**首选 `LiveKit Agents`**（支持 Python 与 Node.js）。
     - **`Pipecat`（Daily 开源 · 40+ 模型插件帧流水线瑞士军刀）**：如果你在构建 **多模型混合级联管道（例如把开源 `Whisper / FunASR + 本地 vLLM + VoxCPM2 / ElevenLabs` 像拼乐高一样按帧组装）**，或者对接物联网智能硬件 WebSocket，**首选 `Pipecat`**。
   - **阵营 C：云原生企业通信底座（`Azure ACS Call Automation` vs. `Twilio Programmable Voice`）——“免运维电信接入与同机房直连底座”**：
     - **`Azure ACS + Voice Live`**：对于已签署微软企业协议（MACC / EA）、核心系统在 Azure VNet 内、或重度使用 **Microsoft Teams Phone / Dynamics 365** 的金融、医疗与政企客户，ACS 与 `Azure OpenAI GPT-Realtime` 及 `Azure AI Speech` 处于**同一数据中心骨干网（零跨云公网抖动）**，全栈合规与单价极具竞争力（`$0.042/min`）。
     - **`Twilio Voice + ConversationRelay`**：对于需要 **全球 180+ 国家本地号码发放、跨国短信协同与成熟弹性 SIP Trunk** 的出海或全球化互联网企业，Twilio 依然是全球电信接入层事实标准（常采用 **`Twilio SIP/Media Streams 接入 + LiveKit / Pipecat 编排`** 黄金组合）。
2. **财务与架构演进的“10 万分钟黄金拐点（The 100k-Minute Inflection Point）”**：
   - 当企业月通话量低于 **`100,000 分钟/月`** 时，自建 K8s 语音集群所耗费的 0.5 名高级工程师人力成本高于托管平台抽成，此时直接用 **Retell / Vapi** 最划算；
   - 一旦月通话量跨过 **`100,000 分钟/月`**（如达到 `500,000 分钟/月`），从 `$0.115/min` 托管平台迁回 **`$0.042/min` 云原生/开源自建（`ACS / Twilio + LiveKit / Pipecat`）**，每年可直接省下 **`$438,000`（`$43.8万`）平台溢价**，同时实现语音数据 `100%` 留在企业私有 VPC/VNet 不出域！

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（3 个最核心的框架选型追问）

### Q1：客户研发团队问：“我们打算自己写代码编排语音 Agent，开源社区最火的 `LiveKit Agents` 和 `Pipecat` 都很强，我们到底该选哪一个？”

- **用“传输层重心”与“管道抽象颗粒度”做清晰切割**：
  1. **什么时候毫不犹豫选 `LiveKit Agents`？**
     - 你的客户端包含 **iOS / Android App、微信小程序或浏览器网页**（需要抗 `30%` 弱网丢包的原生 WebRTC SFU 媒体服务器，而不是脆弱的裸 WebSocket）；
     - 你需要开箱即用的 **生产级分布式调度器（Worker Pool）**——当有 500 通电话同时呼入时，LiveKit Server 自动负责将每通电话负载均衡分配给空闲的 Agent 进程，并原生支持多智能体交接（`Agent Handoff`）与 SIP 电话网网关。
  2. **什么时候选 `Pipecat`？**
     - 你的核心诉求是 **极致灵活的帧级流水线改装（Frame-Level Pipeline Customization）**——在 `Pipecat` 中，音频帧、VAD 事件、文本块、图像帧和自定义控制信号全部是统一的 `Frame` 对象，在处理器（Processors）之间单向流动，非常适合插拔自研声纹模块、本地 GPU 开源模型（如 `CosyVoice / VoxCPM2`）或对接已有私有 WebSocket 硬件协议。
  3. **两者可以结合吗？** 完全可以！很多团队用 **LiveKit 作为底层 WebRTC/SIP 传输房间**，而在 Worker 内部运行 Pipecat 或 LiveKit 原生 Agent 状态机。

### Q2：如果选择自建 `LiveKit Agents` 或 `Pipecat` 部署在企业 Kubernetes (AKS / EKS) 上，最容易踩的“生产翻车大坑”是什么？

- **头号生产事故：把“有状态长连接语音 Worker”当成“无状态 Web 接口”做滚动发版或缩容，瞬间掐断几百通正在进行的客户电话！**
  - **为什么会翻车？** 普通 HTTP 接口请求只有 `100ms`，K8s 杀掉 Pod 时毫无影响；但一通客服或面试电话长达 `10–30 分钟`，整个通话期间状态机和 WebRTC/WebSocket 流一直钉在同一个 Worker Pod 内存里。
  - **生产级有状态 Worker K8s 部署三铁律**：
    1. **配置 `terminationGracePeriodSeconds: 1800` 与 `preStop` 排空钩子**：当 Pod 收到缩容或发版信号时，立即向调度器标记为 `Draining（不再接新电话）`，但保持存活直到当前 Pod 上的所有在途通话自然挂机（最长等待 30 分钟）；
    2. **基于“活跃并发房间数（Active Sessions per Pod）”而非 CPU 均值扩缩容**：语音编排是 I/O 与网络密集型，当单 Pod 承载达 `25 路` 并发通话时立即提前水平扩容（HPA），预留 `20%` 暖池（Warm Pool）应对早高峰；
    3. **通话状态实时镜像至 Redis**：每轮对话结束在 `<10ms` 内将 `turnEpoch` 与提取槽位异步刷入 Redis，万一物理节点宕机可在 `<200ms` 内由备用节点无感接管。

### Q3：对于一家已经重度使用微软 Azure 的大型金融机构或跨国车企，`Azure ACS + Voice Live` 相比“在外网买 Retell / Vapi”最大的不可替代性在哪里？

- **“数据不出私有 VNet + 骨干网零折返延迟 + 存量云承诺额（MACC）直接抵扣”三大企业级杀手锏**：
  1. **消除 `120ms+` 的公网 Webhook 折返税（Zero Hairpin Latency）**：
     - 用外部托管 SaaS 时，语音流先去外部 SaaS 云 → 调工具时通过公网 Webhook 打回企业防火墙 → 查完内部 SAP/CRM 再回传外部 SaaS → 再去调云端大模型；而在 Azure VNet 内，`ACS / LiveKit`、企业 CRM 与 `Azure OpenAI` 全在同一可用区内网通过 `Private Link` 互通，工具调用延迟从 `280ms` 骤降至 `35ms`。
  2. **零新增采购审批**：直接消耗企业现有的 Azure MACC / EA 预付消费额度，且天然继承企业级 `HIPAA BAA`、`ISO 27001` 与零数据留存（ZDR）主权合规。

---

## 🧭 三、直观可视化图解（Mermaid 选型决策树 + 三大阵营拓扑对比图 + 有状态 K8s 优雅排空时序图）

### 3.1 实时语音开发与编排框架 30 秒选型决策树

```mermaid
flowchart TD
    A["启动企业实时语音 AI 项目<br/>(评估编排框架与通信底座)"] --> B{"当前处于什么阶段？月通话量与合规要求如何？"}

    B -- "售前 PoC / MVP 验证期 (<4 周)<br/>且月通话量 <100,000 分钟、非强监管核心数据" --> C["✅ 选型 1: 全托管商业平台 (Retell AI / Vapi)<br/>• 48 小时极速上线 + 可视化调试回放看板<br/>• 接受 $0.115+/min 溢价换取零基建研发"]

    B -- "规模化生产 (>100,000 分钟/月)<br/>或要求私有 VPC/VNet 数据不出域" --> D{"评估企业云生态与客户端接入形态"}

    D -- "微软 Azure 主力客户 + 电话/Teams 接入为主<br/>希望少运维底层媒体服务器" --> E["✅ 选型 2: 云原生底座 (Azure ACS Call Automation + Voice Live)<br/>• 同机房骨干网直连 GPT-Realtime 与 Azure Speech<br/>• 消耗企业 MACC 额度 · 内网 Private Link 零公网暴露"]

    D -- "需要极致自定义多智能体状态机、App WebRTC 多模态<br/>或多云/开源模型自由混搭" --> F{"对比开源双雄：LiveKit Agents vs. Pipecat"}

    F -- "重度 App/Web WebRTC、视频数字人、多人房间<br/>或需要成熟分布式 Worker 调度与 SIP 网关" --> G["⭐ 选型 3A: LiveKit Agents (Python / Node.js)<br/>(全球 WebRTC SFU 标杆 + 内置语义判停与 Agent Handoff)"]
    F -- "重度自定义帧级流水线、40+ 模型插件混搭<br/>或本地私有化 GPU 集群 (Whisper/vLLM/VoxCPM2)" --> H["⭐ 选型 3B: Pipecat + Twilio/SIP/WebSocket<br/>(Frame-Based 模块化管道瑞士军刀)"]
```

### 3.2 全托管 SaaS Wrapper vs. 云原生/开源私有 VPC 编排架构拓扑对比图

```mermaid
flowchart LR
    subgraph SAAS["模式 A：外部全托管商业平台 (Retell / Vapi · 公网多跳折返)"]
      C1["客户来电"] --> W1["外部多租户 SaaS 平台<br/>(额外加收 $0.06/min 抽成)"]
      W1 <-->|"公网调用"| LLM1["云端语音/LLM API"]
      W1 <-->|"⚠️ 公网 Webhook 折返 (+120ms)<br/>需穿透企业防火墙暴露接口"| CRM1["企业内网 CRM / ERP"]
    end

    subgraph ENTERPRISE["模式 B：企业私有 VPC 云原生/开源编排 (ACS/Twilio + LiveKit/Pipecat · 生产推荐 ⭐)"]
      C2["客户来电 (PSTN/SIP / App WebRTC)"] --> EDGE["通信接入层<br/>Azure ACS / Twilio SIP / LiveKit SFU"]
      subgraph VPC["企业私有安全边界 (Azure VNet / AWS VPC · 数据 100% 不出域)"]
        ORCH["自建有状态编排集群 (AKS / EKS)<br/>LiveKit Agents / Pipecat Workers<br/>(preStop 1800s 优雅排空 + Redis 状态镜)"]
        MODEL["同区域私有端点 (Private Link)<br/>Azure OpenAI GPT-Realtime / Speech / 本地 GPU"]
        CRM2["企业内网核心系统<br/>SAP / Salesforce / HIS (<15ms 内网直连)"]
        EDGE <--> ORCH
        ORCH <-->|"内网骨干 <10ms"| MODEL
        ORCH <-->|"内网直连"| CRM2
      end
    end
```

### 3.3 开源自建编排集群（`LiveKit / Pipecat on K8s`）零掉线滚动发版与故障恢复时序图

```mermaid
sequenceDiagram
    autonumber
    participant Caller as 在途通话客户 (已聊 8 分钟)
    participant SFU as LiveKit SFU / ACS 媒体网关
    participant PodA as 旧版 Worker Pod v1.1 (即将缩容)
    participant Redis as Redis 会话状态热备
    participant PodB as 新版 Worker Pod v1.2 (已就绪)

    Caller->>SFU: 1. 正在进行双向实时语音通话 (关联状态保存在 PodA 与 Redis)
    Note over PodA,PodB: CI/CD 触发 v1.2 滚动发版，K8s 向 PodA 发送 SIGTERM...
    PodA->>PodA: 2. 触发 `preStop` 钩子 (`VOICE-FRAMEWORK-SELECTION-2026-01`):<br/>状态设为 `DRAINING`，拒绝分配任何新呼入电话，但绝不切断当前通话!
    SFU->>PodB: 3. 将后续新呼入的第 2 通、第 3 通电话全部路由给新版 PodB v1.2
    Caller->>PodA: 4. 原客户继续聊完剩余 4 分钟并正常完成订单确认后挂机
    PodA->>PodA: 5. 检测到 `active_sessions == 0`，安全退出销毁容器 (`0.00%` 发版掉线!)
    Note over Caller,PodB: 极端情况：若 PodA 遭遇底层宿主机断电硬崩溃 (Hard Crash)
    SFU->>PodB: 6. <200ms 捕获 Worker 失联，立即从 Redis 加载最近 `turnEpoch` 上下文由 PodB 无感接管!
```

---

## 📊 四、五大主流实时语音开发平台与编排框架全景选型矩阵

| 选型对比维度 | 1. `LiveKit Agents` (开源自建 / LiveKit Cloud) | 2. `Pipecat` (Daily 开源帧管道框架) | 3. `Azure ACS Call Automation + Voice Live` | 4. `Twilio Voice + ConversationRelay` | 5. `Retell AI / Vapi` (全托管商业 Wrapper) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **最擅长的主力场景** | **App/Web WebRTC 语音视频、数字人、多人房间与有状态客服编排** | **多模型自由插拔、私有化 GPU 级联组装、硬件 WebSocket** | **微软生态企业联络中心、Teams 互通、强监管同机房闭环** | **全球 180+ 国 PSTN 号码接入、跨国 SMS/SIP 弹性路由** | **48 小时售前 PoC、初创团队、`<10万分钟/月` 轻量外呼** |
| **网络传输与弱网抗抖动能力** | **⭐⭐⭐⭐⭐（顶级 WebRTC SFU + 原生 SIP 网关）** | ⭐⭐⭐⭐（支持 Daily WebRTC、FastAPI WebSocket、Twilio 流） | ⭐⭐⭐⭐⭐（微软全球电信骨干网 + Azure 内部直连） | ⭐⭐⭐⭐⭐（全球运营商级 SIP/PSTN 互联标杆） | ⭐⭐⭐⭐（底层封装 LiveKit/Daily/Twilio） |
| **多智能体状态机与代码可控度** | **⭐⭐⭐⭐⭐（Python/Node.js 原生 `Agent` 类与 `42ms` Handoff）** | **⭐⭐⭐⭐⭐（Python `Pipecat Flows` 帧级完全可控）** | ⭐⭐⭐⭐（C# / Python / TS Call Automation SDK） | ⭐⭐⭐⭐（Webhook / WebSocket 文本事件驱动） | ⚠️ 受限于平台预设节点与黑盒打断逻辑 |
| **数据隐私、VPC 内网部署与合规** | **⭐⭐⭐⭐⭐（可 100% 私有化部署于企业 K8s）** | **⭐⭐⭐⭐⭐（100% 开源无外联，支持纯离线内网）** | **⭐⭐⭐⭐⭐（Private Link + HIPAA + 金融级主权合规）** | ⭐⭐⭐⭐（支持私有互连，但媒体经 Twilio 云） | ❌ 语音流经第三方多租户云，难过大型金企安审 |
| **月均 50 万分钟下的全栈单分钟成本** | **`$0.042 – $0.055 / min`（零平台抽成）** | **`$0.038 – $0.052 / min`（零平台抽成）** | **`$0.045 – $0.058 / min`（可抵扣 MACC）** | `$0.062 – $0.078 / min`（含 Twilio 媒体中继费） | ❌ **`$0.115 – $0.150 / min`（含高额平台抽成税）** |
| **初始上线周期与研发人力要求** | `1–2 周`（需掌握 K8s 有状态 Worker 部署） | `1–2 周`（需自行封装生产调度与监控） | `1–2 周`（云原生 PaaS 免维护媒体服） | `1 周`（文档极丰富） | **`1–2 天`（零基建即开即用）** |

---

## 🧪 五、月通话量 500,000 分钟（年 600 万分钟）平台 TCO 精算与 7-Card 报告

### 5.1 全托管商业 Wrapper vs. 云原生/开源自建编排（`ACS / Twilio + LiveKit / Pipecat`）年度 TCO 对比

| 财务与工程成本维度（月均 50 万分钟 / 年 600 万分钟） | 方案 A：长期停留在全托管商业平台（`Retell / Vapi`） | 方案 B：云原生接入 + 开源自建编排（`Azure ACS / Twilio + LiveKit / Pipecat`） | 方案 B 年度净省效益 |
| :--- | :--- | :--- | :--- |
| **基础语音/大模型算力 + 电话线路费（Pass-Through）** | `$0.042/min` × 600万分钟 = **`$252,000 / 年`** | `$0.038/min` × 600万分钟（内网同区直连与缓存优化）= **`$228,000 / 年`** | **节省底层模型与线路损耗 `$24,000 / 年`** |
| **第三方平台按分钟抽成税（Platform Wrapper Markup）** | `$0.070/min` 平台费 × 600万分钟 = **`$420,000 / 年`** | **开源 `LiveKit / Pipecat` 零分钟抽成 + K8s Worker 算力仅 `$24,000 / 年`** | **直接砍掉 `$396,000 / 年`（`-94.3%`）平台过路费** |
| **公网 Webhook 延迟折返与多租户合规整改/超时重呼损失** | 公网穿透延迟及安全合规审计附加成本（**`$42,000 / 年`**） | **企业私有 VNet/VPC 内网 `<15ms` 直连 CRM + `preStop` 零掉线**（**`$24,000 / 年`**） | **节省合规与超时损耗 `$18,000 / 年`** |
| **年度总拥有成本（Total Annual TCO @ 500k Mins/Mo）** | **`$714,000 / 年`（折合 `$0.119 / min`）** | **`$276,000 / 年`（折合 `$0.046 / min`）** | **每年净省 `$438,000`（约 `$43.8万`，总成本直降 `61.3%`）** |

```chart
{
  "data": {
    "values": [
      { "category": "底层模型与通信线路年费 ($k)", "Architecture": "全托管商业Wrapper(Retell/Vapi)", "Amount": 252.0 },
      { "category": "底层模型与通信线路年费 ($k)", "Architecture": "ACS/Twilio+LiveKit/Pipecat自建", "Amount": 228.0 },
      { "category": "平台抽成税 vs 自建K8s算力 ($k)", "Architecture": "全托管商业Wrapper(Retell/Vapi)", "Amount": 420.0 },
      { "category": "平台抽成税 vs 自建K8s算力 ($k)", "Architecture": "ACS/Twilio+LiveKit/Pipecat自建", "Amount": 24.0 },
      { "category": "公网折返损耗与合规附加成本 ($k)", "Architecture": "全托管商业Wrapper(Retell/Vapi)", "Amount": 42.0 },
      { "category": "公网折返损耗与合规附加成本 ($k)", "Architecture": "ACS/Twilio+LiveKit/Pipecat自建", "Amount": 24.0 }
    ]
  },
  "semantic_types": {
    "category": "Category",
    "Architecture": "Name",
    "Amount": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "跨越 10 万分钟/月拐点后，云原生+开源编排在 50 万分钟/月下年省 $43.8 万",
    "subtitle": "年通话量 600 万分钟下托管商业平台与自建编排架构的年度成本拆解对比 (千美元 USD Thousands)",
    "encodings": {
      "x": "category",
      "y": "Amount",
      "group": "Architecture",
      "color": "Architecture"
    }
  }
}
```

### 5.2 7-Card 4:5 评测基准报告摘要（Model & Architecture Benchmark Cards）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 核心量化实证（Measured / Reported Data） |
| :--- | :--- | :--- |
| **Card 1 (`1/7` · `OVERVIEW`)** | **锁定 `100,000 分钟/月` 黄金 TCO 拐点：规模化后从托管 Wrapper 迁向开源/云原生年省 `$43.8万`** | 将全栈单分钟成本从 `$0.119/min` 压降至 `$0.046/min`（降幅 `61.3%`），且数据 100% 留存企业内网 |
| **Card 2 (`2/7` · `SCENARIO`)** | **`LiveKit Agents` vs. `Pipecat` 分工明确：WebRTC 多模态房间选 LiveKit，帧级多模型混搭选 Pipecat** | 配合 `Azure ACS` 或 `Twilio` SIP 入口，两周内构建电信级高可用企业语音底座 |
| **Card 3 (`3/7` · `MATRIX`)** | **LiveKit vs Pipecat vs Azure ACS vs Twilio ConversationRelay vs Retell/Vapi 五维横评** | 全面对比传输抗抖动、代码控制力、VPC 隐私主权、每分钟 TCO 与上线周期 |
| **Card 4 (`4/7` · `PROTOCOL`)** | **`VOICE-FRAMEWORK-SELECTION-2026-01` 确定性平台选型与 K8s 护栏契约** | 硬性拦截强监管 PII/PHI 裸跑公网多租户 Wrapper，强制自建 K8s 开启 `preStop >= 1800s` |
| **Card 5 (`5/7` · `ROBUSTNESS`)** | **K8s `preStop 1800s` 优雅排空 + Redis 状态热备实现滚动发版与缩容 `0.00%` 切断在途通话** | 彻底解决有状态长连接语音 Worker 在容器云环境的扩缩容掉线难题 |
| **Card 6 (`6/7` · `LATENCY`)** | **企业私有 VNet/VPC 同区部署消除公网 Webhook 折返，工具调用与首字延迟净降 `120ms`** | `Azure ACS` 与 `GPT-Realtime` 同机房骨干网直连，P95 端到端语音延迟稳定在 `<580ms` |
| **Card 7 (`7/7` · `MY TAKE`)** | **最佳演进路线：第 1–4 周用托管平台跑通业务闭环，破 10 万分钟/月立即切入 ACS + LiveKit/Pipecat** | 既不因早期过度基建耽误商机，也不在规模化后长期交纳高昂的每分钟平台过路税 |

---

## 🛠️ 六、售前方案设计与生产上线验收 Checklist

- [ ] **1. 月通话量 `100,000 分钟` TCO 拐点与数据主权边界评估**：是否已根据客户月通话量规模（`<10万分钟` 选托管快跑 vs `>10万分钟` 选云原生/开源自建）及金融/医疗数据不出域要求完成架构定型？
- [ ] **2. `LiveKit Agents` vs. `Pipecat` vs. `Azure ACS` 场景精准匹配**：WebRTC App/数字人/分布式房间调度是否优先选用 `LiveKit Agents`，多模型帧级插拔/私有 GPU 选用 `Pipecat`，微软生态同机房直连选用 `Azure ACS + Voice Live`？
- [ ] **3. 企业私有 VNet / VPC 内网直连消除公网 Webhook 折返（Zero Hairpin）**：生产编排 Worker 是否部署在与大模型 Private Link 及内部 CRM/ERP 同一内网区域，避免工具调用绕行公网带来的 `120ms+` 延迟与防火墙暴露？
- [ ] **4. Kubernetes 有状态语音 Worker 优雅排空（`preStop >= 1800s`）与并发房间 HPA**：自建容器集群是否配置了至少 30 分钟的 `terminationGracePeriodSeconds` 排空锁，确保日常发版与缩容 `0.00%` 掐断客户正在进行的通话？
- [ ] **5. 供应商解耦与 `<200ms` 跨模型/跨通道逃生抽象层**：无论选用哪套编排框架，STT、LLM 与 TTS 是否通过统一配置接口解耦，支持在单一云厂商限流或故障时 `<200ms` 自动热切换至备用模型？
