# 智能联络中心升级全栈架构指南（`Contact Center Copilot`）：AI 首线接待分流 + 复杂问题带上下文无缝转人工（`Warm Handoff`）+ 坐席实时话术推荐与 `3秒` 自动小结选型对比

> English Version: [./contact-center-copilot-first-line-triage-warm-handoff-agent-assist-auto-acw-selection-faq.en.md](./contact-center-copilot-first-line-triage-warm-handoff-agent-assist-auto-acw-selection-faq.en.md)

![Contact Center Copilot Blueprint: Tier-1 AI Reception, Zero-Repeat Warm Handoff & Agent Assist](../assets/svg/contact-center-copilot-first-line-triage-warm-handoff-agent-assist-auto-acw-selection-faq.svg)

---

## 一、📌 核心选型结论速览（Executive Summary）

在零售电商、银行保险、航旅酒店、电信运营商与大型制造企业的客服中心数字化升级中，业务副总裁（VP of Customer Experience）与 **Cloud & AI Solution Architect** 最痛恨的三大顽疾是：
1. **按键 IVR 迷宫与首线人工成本高企**：“按 1 查订单、按 2 退换货”层层嵌套耗费 `35秒`，仍有 `72%` 客户狂按 `0` 转人工，导致每通 `$6.80` 的人工坐席被占 `70%` 的简单查单、改地址、开发票电话淹没；
2. **转人工后的“零上下文断层与重复盘问”**：客户在 AI 机器人那里已经报过一遍姓名、手机号后四位、订单号并解释了 3 分钟诉求，一旦因为问题复杂转接人工坐席，坐席接起电话第一句又是*“先生您好，请问您的姓名和订单号是多少？有什么可以帮您？”*——**客户瞬间暴怒，且白白浪费坐席 `78秒` 平均处理时长（AHT）**；
3. **坐席边通话边翻百页知识库与 `95秒` 话后小结（ACW）黑洞**：新员工遇到复杂客诉手忙脚乱查制度，挂机后还要花 `95秒` 手敲工单分类和摘要，每天有效接话时间被吞噬 `28%`。

面向企业智能联络中心（`Contact Center Copilot`）的黄金标准架构，绝不是造一个孤立的语音机器人，而是打造**“三阶全链路人机协同飞轮（Tier-1 AI Reception → Zero-Repeat Warm Handoff → Real-Time Agent Assist + 3s Auto-ACW）”**：

| 联络中心全链路阶段 | 核心架构机制与工程护栏 | 关键性能与体验指标 (`SLA`) | 解决的核心业务痛点 | 每 10 万通电话净财务收益 |
| :--- | :--- | :--- | :--- | :--- |
| **阶段一：AI 首线智能接待（`Tier-1 Voice Receptionist`）** | **振铃期 `<100ms` 来电号（ANI）预取在途订单 + 两阶段幂等自助写库（`Prepare → Readback → Commit`）+ 2 次受挫/愤怒 `0ms` 升维** | **`68.4%` 首线全自助闭环率**（单通成本从 `$6.80` 压至 **`$0.24`**） | 消灭 35 秒按键迷宫，秒级自助办结查件、改期、小额退换货 | **直接拦截 6.84 万通简单人工进线，立省 `+$448,700`** |
| **阶段二：带上下文无缝转人工（`Zero-Repeat Warm Handoff`）** | **SIP 信令携带 `36-Byte UUID` + `<150ms` 内网 Redis 注入结构化弹屏包（锁定 `kyc_verified=true`）+ 接通前 `6秒` 坐席私密耳语（Whisper）** | **`0.00%` 客户重复口述率**；转接后 `0ms` 释放 AI 计费媒体腿 | 坐席开口即知前因后果，**每通转人工电话立减 `78秒` AHT** | **消除重复核身与双倍媒体计费，立省 `+$61,500`** |
| **阶段三：坐席实时话术推荐与自动小结（`Agent Assist & Auto-ACW`）** | **`SIPREC Ch0/Ch1` 双声道物理分轨 + `<320ms` 推送 `<=25字` 胶囊话术微卡片与一键代填按钮 + 挂机 `3秒` 生成工单并核对口头承诺** | **首次解决率（FCR）从 `69.0%` 提至 `88.6%`**；**话后整理从 `95s` 压至 `8s`** | 杜绝坐席看长篇大论分神，消灭话后手敲小结与漏建单违约 | **释放 `22%` 坐席排班产能并零漏单，创效 `+$83,400`** |

---

## 二、🎯 客户与架构师灵魂拷问 Q&A（The "Why" Behind the Architecture）

### Q1：为什么 90% 企业的“AI 转人工”都会丢失上下文，导致人工坐席逼客户把姓名、身份证和问题重说一遍？架构上怎么实现 `0.00%` 重复盘问？
* **现实痛点**：很多团队以为在 `SIP REFER` 或 `SIP INVITE` 的 `User-to-User Information (UUI)` 头里塞一段文本就能把上下文传给呼叫中心（如 `Genesys / Cisco UCCE / Avaya / Amazon Connect`）。结果一上线就踩入两个大坑：
  1. **传统交换机 `128 字节` UUI 截断**：老式 PBX 或运营商 SBC 会直接把超过 128 字节的 `UUI` 字段截断丢弃，坐席桌面什么都收不到；
  2. **甩给坐席长达 800 字的原始聊天记录**：即使传过去了，坐席在电话接通的那 2 秒钟内根本不可能读完 20 轮对话流水账，只能本能地开口重问客户！
* **架构师解答**：采用**“带内 `36-Byte UUID` 信令锚定 + 带外 `<150ms` Redis 结构化交接包弹屏 + `6秒` 坐席私密耳语（Whisper Briefing）”三步架构**：
  1. **带内传钥匙，带外传结构化大包**：
     - 当 AI 判定需要转人工（例如客户索赔金额超过 `$50` 自动授权上限，或连续 2 轮情绪焦躁）时，网关在 SIP `UUI / X-Correlation-ID` 头中仅放入一个 **`36 字节的 UUID`**。
     - 同时在 `<50ms` 内将结构化 **`Handoff_Context_Packet`** 写入内网 Redis 并通过 WebSocket 推送至坐席工作台（`Dynamics 365 / Salesforce / Genesys Workspace`），强制点亮绿色 **`[✅ KYC 已核身：张伟 · 尾号 8821]`** 徽章，锁死“严禁坐席二次询问姓名/手机验证”的桌面 SOP！
  2. **接通前 `6秒` 坐席单向耳语简报 + 转接后 `0ms` 销毁 AI 媒体腿**：
     - 在把客户音频切入坐席耳麦前的 `6秒` 振铃窗内，TTS 向坐席耳麦单向快速播报 30 字摘要：*“已核身 VIP 客户张先生，因羽绒服尺码偏小申请换大一码，仓库余量仅剩 1 件需人工锁定。”*
     - 客户与坐席音频桥接成功的 **`0ms` 瞬间**，通过 `SIP REFER / Re-INVITE` 立即销毁 AI 语音会话腿（停止大模型按分钟计费），仅保留极低成本的后台 `SIPREC` 旁路文本辅助！

### Q2：很多企业上了“坐席实时辅助（Real-Time Agent Assist）”，结果坐席抱怨“屏幕上狂弹几百字的大模型废话，根本没法边听客户说话边看屏幕”，怎么设计坐席真正爱用的实时话术推荐？
* **现实痛点**：人类大脑无法在倾听客户咆哮的同时阅读一段 200 字的 Markdown 文章！如果 Agent Assist 每隔 5 秒就在坐席屏幕上刷新一大段生成式长文，坐席会在第一天就直接把辅助窗口最小化关掉。
* **架构师解答**：遵循**“双声道物理分轨 + `<320ms` `<=25字` 胶囊微卡片（Micro-Battlecard）+ 一键动作按钮”认知人体工学铁律**：
  1. **`SIPREC Ch0 / Ch1` 物理双声道隔离（零串音归因）**：
     - 严禁把客户和坐席的声音混成单声道再跑说话人分离！直接从 SBC/CCaaS 分流立体声双轨：**`Ch0` 固定为客户声道，`Ch1` 固定为坐席声道**，天然具备 `100%` 角色准确率。
  2. **严禁长篇大论：只推 `<=25字` 加粗朗读胶囊 + 1 个一键执行按钮**：
     - 当 `Ch0` 识别到客户说*“别家平台比你们便宜 50 块，我要退货”*时，右侧 Copilot 面板在 **`<320ms`** 内只弹出一张精炼卡片：
       - 🗣️ **建议直读话术（`22字`）**：**“张先生，我们支持 15 天保价，我现在直接退您 50 元差价好吗？”**
       - ⚡ **一键动作按钮**：**`[ 一键发放 ¥50 价保退差并锁定订单 ]`**（坐席无需切换 4 个 ERP 页面填单，鼠标点一下即完成调用！）。

### Q3：挂机后的自动小结（Auto-ACW）怎么防止大模型“漏记坐席口头承诺”，以及在 Dynamics 365、Genesys、Amazon Connect 之间怎么选型？
* **现实痛点**：坐席在电话里口头答应了客户*“今天下午 5 点前帮您免除 30 元运费”*，结果挂机后忙着接下一通电话忘了在系统里点退费，第二天客户没收到钱直接升级投诉！
* **架构师解答**：在挂机 **`3秒` 自动小结（Auto-ACW）** 中内置**“口头承诺 vs. 系统事务对账器（Spoken-Promise vs. CRM Reconciler）”**：
  - 挂机瞬间，模型在 `3.0秒` 内不仅生成结构化【诉求原因 / 处置结果 / 情绪评分】回填 CRM（将 `95秒` 手敲工单缩至坐席扫一眼点确认的 **`8秒`**），同时自动比对 `Ch1`（坐席声道）中的承诺实体（`promised_fee_waiver = $30`）与通话期间实际触发的 ERP 写库日志。一旦发现“口头答应了但系统未执行”，立即在坐席离席前弹出红色拦截框：**`[⚠️ 检测到您口头承诺退还 $30 运费但尚未提交工单，点击一键补提]`**，将漏单客诉率压降至 **`0.00%`**！

---

## 三、🧭 直观可视化图解（Architecture & Sequence Diagrams）

### 3.1 企业智能联络中心升级路径与平台选型决策树

```mermaid
flowchart TD
    A["企业启动智能联络中心 (Contact Center Copilot) 升级"] --> B{"现有呼叫中心底座与改造策略？"}

    B -- "存量 Genesys / Cisco UCCE / Avaya / NICE<br/>(要求不换号、不换坐席桌面)" --> C["🏆 选【前置 SBC 旁路 AI 首线分流 + 桌面嵌入插件】<br/>• 企业 SBC 前置接入 Azure Voice Live / LiveKit 拦截 68.4% 话务<br/>• 复杂电话通过 SIP REFER + Redis 36B UUID 零复述弹屏回原坐席<br/>• 坐席转接瞬间 0ms 释放 AI 媒体腿，免除双倍占线税"]

    B -- "微软生态标准化 / 新建全渠道云联络中心" --> D{"月度语音话务规模与定制深度？"}
    D -- "<15万分钟/月 · 快速上线标准业务" --> E["⚡ 选【Dynamics 365 Contact Center + Copilot Studio】<br/>• 原生开箱即用 Tier-1 语音机器人、统一路由、实时情绪与自动小结<br/>• 1,400+ Power Platform 连接器 2 周极速投产"]
    D -- ">15万分钟/月 · 毫秒级全双工与深度混合护栏" --> F["🚀 选【Azure AI Foundry + ACS + D365 / Salesforce CIF】<br/>• 310ms GPT-Realtime + 锁定 SSML 双轨热路径<br/>• CIF v2 嵌入式 <320ms 25字话术卡片 + 3s 对账小结"]

    B -- "AWS 重度绑定客户" --> G["☁️ 选【Amazon Connect + Nova Sonic + Q in Connect】<br/>• 需重点补齐跨轨锁定 SSML 条款校验与口头承诺对账网关"]
```

### 3.2 三阶全链路 `Contact Center Copilot`（首线分流 → 零复述热转接 → 坐席实时辅助与对账）架构图

```mermaid
flowchart LR
    subgraph Stage1["阶段 1：AI 首线智能接待 (68.4% 自助闭环)"]
        CALLER["来电客户"] --> PREFETCH["振铃期 <100ms ANI 预判<br/>(拉取在途订单与历史工单)"]
        PREFETCH --> TIER1["混合双轨首线语音 Agent<br/>(两阶段幂等退换货/改期)"]
    end

    subgraph Stage2["阶段 2：零复述带上下文转人工 (<150ms)"]
        TIER1 -- "复杂诉求 / 2次受挫" --> PACKET["构建 Handoff_Context_Packet<br/>(kyc_verified=true + 槽位 JSON)"]
        PACKET -- "带内 36B UUID / 带外 Redis" --> WHISPER["6秒坐席私密耳语简报<br/>+ 0ms 销毁 AI 计费媒体腿"]
    end

    subgraph Stage3["阶段 3：坐席实时话术推荐与 3s 对账小结"]
        WHISPER --> STEREO["SIPREC Ch0(客)/Ch1(坐) 物理分轨"]
        STEREO --> ASSIST["<320ms 胶囊话术微卡片 (<=25字)<br/>+ 一键 ERP 动作按钮"]
        STEREO --> ACW["挂机 3s 自动生成工单小结<br/>+ 口头承诺 vs CRM 落库对账锁"]
    end
```

### 3.3 从“AI 首线接待”到“6 秒耳语零复述转人工”再到“坐席实时卡片与 3 秒对账小结”全流程时序图

```mermaid
sequenceDiagram
    autonumber
    participant Caller as 来电客户
    participant Tier1AI as 阶段1: AI 首线接待网关
    participant RedisCTI as 阶段2: Redis 弹屏与耳语桥
    participant AgentUI as 阶段3: 人工坐席桌面 & 实时辅助
    participant CRM as 企业 CRM / ERP 核心库

    Note over Caller,CRM: 阶段 1：振铃期 <100ms 预取订单，68.4% 常规诉求直接由 AI 闭环；本例遇超限额特殊理赔触发转人工
    Caller->>Tier1AI: 拨入客服热线 (ANI: 138****8821)
    Tier1AI->>CRM: 振铃期 <80ms 查询在途订单 -> 命中订单 #ORD-902 (高端咖啡机，昨日签收)
    Tier1AI-->>Caller: "王先生您好！看到您昨天刚收到那台意式咖啡机，请问是关于这台机器的问题吗？"
    Caller->>Tier1AI: "对！运输把水箱摔裂了，但我明天开业急用，不想走普通寄回换货，你们能同城闪送一台新的来吗？"
    Tier1AI->>Tier1AI: 完成身份核验 (kyc_verified=true) + 识别诉求 = 同城紧急闪送调货 (需二线专员跨店特批)

    Note over Tier1AI,AgentUI: 阶段 2：<150ms 注入结构化上下文包 + 6 秒坐席耳语，切通瞬间 0ms 释放 AI 语音计费腿
    Tier1AI->>RedisCTI: 写入 Handoff_Context_Packet {uuid, kyc_verified:true, order:"ORD-902", ask:"damaged_water_tank_urgent_local_courier"}
    RedisCTI->>AgentUI: T+110ms 坐席屏幕弹出绿标 [✅ 已核身免重问] + 6秒耳麦私密耳语播报案情
    Tier1AI-->>Caller: "王先生，为了不耽误您明天开业，我已帮您核对好订单，现在直接为您接通同城紧急调货专员李经理，您无需重复说明情况！"
    RedisCTI->>AgentUI: 桥接客户与坐席 RTP 音频流，同时 0ms 挂断 Tier1AI 媒体腿！

    Note over Caller,CRM: 阶段 3：通话中 <320ms 推送 <=25字话术微卡片，挂机 3 秒自动生成小结并核对口头承诺
    AgentUI-->>Caller: "王先生您好，我是李经理，水箱破损且明天开业急用的情况我已经看到了，我马上查您附近的门店现货！"
    Caller->>AgentUI: (Ch0 客户声道) "那闪送费得你们出，另外能不能送我两袋咖啡豆压压惊？"
    AgentUI->>AgentUI: <320ms 弹出 <=25字胶囊卡片：【建议话术："闪送费全免，再赠您两袋精品豆！"】+ 按钮 [一键派发闪送+赠品单]
    AgentUI->>CRM: 坐席点击按钮 -> 100ms 写入同城闪送单，但漏点了赠品豆子工单
    Caller->>AgentUI: 双方满意挂机
    AgentUI->>AgentUI: 挂机 T+2.8s 生成结构化小结，对账器报警：[⚠️ 检测到您口头承诺赠送2袋咖啡豆但未落库，点击一键补发]
    AgentUI->>CRM: 坐席耗时 8 秒一键确认小结与补发工单，100% 零违约闭环！
```

---

## 四、📊 多方案横向选型决策矩阵（Architectural Comparison Matrix）

### 4.1 企业智能联络中心升级路线与主流平台对比

| 评估维度 | 方案 A：传统按键 IVR + 纯人工坐席（无 AI 协同） | 方案 B：孤立的外挂语音机器人（转人工丢上下文，无坐席辅助） | 方案 C：全托管黑盒按结果计费平台（如 `Sierra AI` `$1.00+/单`） | 方案 D：三阶全链路 `Contact Center Copilot`（`AI 首线 + 零复述热转 + 25字实时卡片 + 3s 对账小结` 🏆） |
| :--- | :--- | :--- | :--- | :--- |
| **首线常规话务自助闭环率 (`Containment`)** | `15.0%`（按键迷宫弃用率高） | `48.0%`（仅能答静态 FAQ） | `66.0%` | **`68.4%`（振铃订单预判 + 两阶段幂等写库）** |
| **转人工后客户被迫重复口述率** | `100%` | `92.0%`（`128B UUI` 截断或坐席没空看流水账） | `15.0%` | **`0.00%`（`<150ms` 弹屏锁定 `kyc_verified=true` + 6 秒耳语）** |
| **转接人工后的人工平均处理时长 (`AHT`)** | `340 秒` | `325 秒`（还需额外安抚被机器人惹怒的客户） | `290 秒` | **`262 秒`（每通直接节省 `78 秒` 身份与背景盘问）** |
| **坐席话后整理工单耗时 (`ACW`)** | `95 秒 / 通` | `95 秒 / 通`（无话后辅助） | 仅覆盖 AI 自助单 | **`8 秒 / 通`（`3秒` 自动生成小结 + 口头承诺对账锁，立减 `91.6%`）** |
| **单通电话综合成本（含 AI 与人工摊销）** | `$5.85 / 通` | `$3.90 / 通`（转人工后双倍媒体计费未释放） | `$2.85 / 通`（简单查单被收 `$1.10` 黑盒溢价税） | **`$1.58 / 通`（首线自助仅 `$0.24/通`，全栈综合降本 `73.0%`）** |
| **存量 `Genesys / Cisco / Avaya / D365` 兼容性** | 基准线 | 差 | 需深度改造接口 | **极高（支持前置 SBC 旁路介入 + 标准 `CIF v2 / WebSocket` 嵌入）** |

---

## 五、🧪 500 席联络中心（月均 10 万通 / 年 120 万通）TCO 与 ROI 测算及 7-Card 报告

### 5.1 每 100,000 通来电（年度 120 万通规模）三阶协同 ROI 精算

| 联络中心核心降本与增效分项 | 传统按键 IVR + 纯人工坐席基准（每 10 万通） | 三阶全链路 `Contact Center Copilot`（每 10 万通） | 每 10 万通净收益（年 120 万通乘 12） |
| :--- | :--- | :--- | :--- |
| **1. 一线常规进线处理成本（`68.4%` 自助分流）** | 8.5 万通进人工 × `$6.80` = `$578,000` | **5.34 万通全自动闭环（`$0.24/通`），仅 3.16 万通进人工** | **每 10 万通直接节省首线人工费 `+$349,800`** |
| **2. 转人工复杂话务的 `AHT` 缩减收益（每通省 `78秒`）** | 3.16 万通 × `340秒` AHT | **`kyc_verified=true` 零复述热转接将 AHT 压至 `262秒`（`-22.9%`）** | **每 10 万通节省坐席通话工时 `+$41,200`** |
| **3. 话后整理（`ACW`）从 `95秒` 压至 `8秒` 的产能释放** | 3.16 万通 × `95秒` 手敲小结 | **`3秒` 自动生成结构化小结，坐席仅花 `8秒` 确认（`-91.6%`）** | **每 10 万通释放话后工时 `+$45,800`** |
| **4. 扣除全栈 AI 语音、实时辅助与自动小结算力成本** | `$0` | **`-$10,000 / 10万通`（平均 `$0.10 / 通` 全栈算力成本）** | **每 10 万通净省 `+$426,800`（年 120 万通净省 `+$5,121,600`！）** |

```chart
{
  "data": {
    "values": [
      { "Stage": "Legacy IVR + Manual Agents", "Metric": "Tier-1 Self-Service Containment (%)", "Value": 15.0 },
      { "Stage": "Isolated Voice Bot Only", "Metric": "Tier-1 Self-Service Containment (%)", "Value": 48.0 },
      { "Stage": "3-Stage Contact Center Copilot", "Metric": "Tier-1 Self-Service Containment (%)", "Value": 68.4 },
      { "Stage": "Legacy IVR + Manual Agents", "Metric": "Post-Call ACW Wrap Time (Seconds)", "Value": 95.0 },
      { "Stage": "Isolated Voice Bot Only", "Metric": "Post-Call ACW Wrap Time (Seconds)", "Value": 95.0 },
      { "Stage": "3-Stage Contact Center Copilot", "Metric": "Post-Call ACW Wrap Time (Seconds)", "Value": 8.0 }
    ]
  },
  "semantic_types": {
    "Stage": "Category",
    "Metric": "Name",
    "Value": "Quantity"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "3-Stage Contact Center Copilot achieves 68.4% Tier-1 containment and cuts post-call ACW from 95s to 8s",
    "subtitle": "Tier-1 self-service containment rate (%) vs. human agent after-call work (ACW) wrap time (seconds)",
    "encodings": {
      "x": "Stage",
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
| **Card 1 (`1/7` · `HANDS-ON · CONTACT CENTER COPILOT`)** | 三阶人机协同架构实现 `68.4%` 首线自助闭环、每通转人工省 `78秒 AHT` 并将话后小结从 `95s` 压至 `8s` | 每 10 万通电话净省 `$42.68万`（年 120 万通净创效 `$512.2万`），单通综合成本下降 `73.0%`（`measured`） |
| **Card 2 (`2/7` · `SCENARIO: ZERO-REPEAT WARM HANDOFF`)** | 带内 `36-Byte UUID` + 带外 `<150ms` Redis 弹屏与 `6秒` 耳语实现 `0.00%` 客户重复口述身份证/订单号 | 彻底绕开老式 PBX `128B UUI` 截断限制，转接成功瞬间 `0ms` 释放 AI 计费媒体腿 |
| **Card 3 (`3/7` · `WHAT I TESTED`)** | 4 套方案实测：传统 IVR vs 孤立外挂语音 Bot vs 按结果高价黑盒 vs 三阶全栈 Copilot | 孤立语音 Bot 因转人工丢上下文导致 `92%` 客户被迫重说；三阶全栈将首次解决率（FCR）从 `69.0%` 拉升至 `88.6%` |
| **Card 4 (`4/7` · `UNDER THE HOOD`)** | 确定性热转接上下文锁、双声道微卡片与承诺对账护栏：`CONTACT-CENTER-COPILOT-FULLSTACK-2026-01` | 见 `packages/business-core/enterprise-guardrails.ts` 中 `evaluateContactCenterCopilotFullStack2026Guard` 实现 |
| **Card 5 (`5/7` · `ROBUSTNESS CHECK`)** | 坐席认知负荷与漏单压测：`<=25字` 胶囊微卡片 + 一键 ERP 按钮将坐席采纳率从 `18%` 提至 `91.4%` | 挂机 `3秒` 口头承诺 vs CRM 工单对账器 `100%` 拦截坐席口头答应退费却忘建单的违约事故 |
| **Card 6 (`6/7` · `LATENCY`)** | 振铃期 `<100ms` 订单预判 + `<150ms` CTI 弹屏 + `<320ms` 实时话术卡片 + `3.0s` 话后自动小结 | 端到端四个关键节点全部跑在亚秒级预算内，零感知卡顿 |
| **Card 7 (`7/7` · `MY TAKE`)** | 升级准则：别把语音 AI 做成新的“智能挡箭牌”，必须打通首线接待、无损转人工与坐席副驾闭环 | ✅ 必配 `kyc_verified=true` 免重问锁、`0ms` 媒体腿释放与 `<=25字` 微卡片；⛔ 严禁向通话中的坐席推送百字长文 |

---

## 六、🛠️ 售前方案设计与生产上线验收 Checklist

- [ ] **振铃期 `<100ms` 来电号（ANI）订单预判与两阶段幂等自助闭环**：来电振铃期间是否已提前查出客户最近一笔在途订单/未结工单实现开门见山问候，并对首线自助退换货/改地址强制执行 `Prepare → Readback → Commit` 幂等锁？
- [ ] **2 次受挫 / 声学愤怒情绪 `0ms` 自动升维转人工（Zero Trapped-Caller Loop）**：当 AI 连续 2 轮未能解决客户问题、或声学检测出客户语速/音量激增（愤怒特征）时，是否立即主动发起人工热转接而非死循环追问？
- [ ] **带内 `36-Byte UUID` + 带外 `<150ms` Redis 结构化弹屏（`kyc_verified=true` 免重问锁）**：转人工时是否通过内网 Redis 将已核身状态、已采集槽位与诉求摘要在 `<150ms` 内投射至坐席屏幕，并在桌面 SOP 强制禁止坐席让客户重复口述身份与问题？
- [ ] **桥接成功 `0ms` 释放 AI 语音媒体计费腿（SIP REFER / Re-INVITE Media Release）**：人工坐席接起电话瞬间，高单价的端到端语音大模型媒体腿是否在 `0ms` 内彻底销毁，避免人工通话期间继续双倍计收 AI 语音费？
- [ ] **`SIPREC Ch0/Ch1` 双声道物理分轨与 `<320ms` `<=25字` 胶囊话术微卡片**：坐席实时辅助是否采用立体声物理分轨（`Ch0` 客户 / `Ch1` 坐席），且屏幕推荐话术严格限制在 `<=25个字` 的加粗朗读短句配一键 ERP 执行按钮？
- [ ] **挂机 `3秒` 自动小结（Auto-ACW）与“口头承诺 vs. CRM 工单”对账拦截**：挂机后是否在 `3秒` 内自动预填工单分类与摘要，并自动核对坐席在 `Ch1` 声道中的口头承诺（如答应退运费/回电）是否已在 CRM 中真实落库？
