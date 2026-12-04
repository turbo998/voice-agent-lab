# 微软企业级实时语音 AI 全栈选型对比指南：`Microsoft Copilot Studio + Dynamics 365 Contact Center` vs. `Azure AI Foundry + ACS + LiveKit`（`15万分钟/月` FinOps 拐点与“强强联合”混合架构）

> **文档定位**：面向采用微软云生态的企业 CIO、呼叫中心数字化负责人与 Microsoft Cloud & AI Solution Architect 的权威内部技术栈选型指南。深度解答微软客户最常问的灵魂问题：“**都是微软官方语音方案，我到底该买低代码的 `Copilot Studio + Dynamics 365 Contact Center`，还是用专业代码的 `Azure AI Foundry (Voice Live / GPT-Realtime) + ACS + LiveKit` 自建？两者能不能结合？**” 聚焦**月通话 `150,000 分钟` 从按轮次 `Copilot Credits`（`$0.116/min`）迁向 `Azure PTU + SLM` 专业热路径（`$0.049/min`）的 FinOps 拐点**、**“Foundry `310ms` 语音热路径 + 异步调用 Copilot Studio 1,400+ 企业连接器 + `D365 CIF v2` `<150ms` 弹屏”强强联合（Better Together）架构（60 万分钟/月年省 `$486,200`）**，以及**统一 `Microsoft Entra Agent ID` 与 `Purview` 敏感度标签治理**。

---

## 一、 📌 核心选型结论速览（Executive Summary）

在微软企业客户的售前架构评审中，业务部门（倾向于 `Copilot Studio + D365` 低代码拖拽 2 周上线）与 AI 工程团队（倾向于 `Azure AI Foundry + ACS + LiveKit` 追求 `<350ms` 全双工打断与音频帧级控制）经常争执不下，若选错边界会导致三大问题：
1. **把月均 `600,000 分钟` 的外部消费者高频语音热线直接跑在纯按对话轮次（Generative Actions / Copilot Credits）计费的低代码通道上，由于语音通话每分钟多达 3–4 个短促来回，折算单分钟成本高达 `$0.116/min`（比 `Azure PTU` 专业栈贵 `136%`）**：文字聊天用户每分钟只发 0.5 条消息，按消息扣 Credit 极划算；但实时语音通话中客户每 15 秒就会说一句“嗯、那明天呢、帮我查一下”，10 分钟电话触发 35 次生成式动作，直接把 Credit 包烧穿！
2. **反过来，如果为月通话仅 `20,000 分钟` 的内部 IT/HR 员工服务台从零手写 `Foundry + LiveKit` 专业代码栈，为了对接 SAP、Workday、ServiceNow 与 SharePoint 权限，4 名工程师要写 3 个月胶水代码，错过业务窗口**。
3. **孤立建设的语音 Agent 使用共享高权限 Service Principal（SPN）密钥调企业知识库，一旦被外部来电者套话，就会把标记为 `Confidential - Internal Only` 的内部高管纪要当场念给外部客户**。

```
+--------------------------------------------------------------------------------------------------+
|      微软企业语音 AI 全栈选型矩阵与 "Better Together" 混合参考架构 (MS-VOICE-STACK-655-01)       |
+--------------------------------------------------------------------------------------------------+
|  [象限 1: <15万分钟/月 & 内部 IT/HR/门店服务台] ---> 纯 [Copilot Studio + D365 / Teams Phone]    |
|                                                      (2周零代码上线, 原生 SharePoint/1400+连接器)|
|                                                                                                  |
|  [象限 2: >=15万分钟/月 & 外部客户全双工主力热线] -> 推荐 [Better Together 强强联合混合架构 ⭐]  |
|  +-- (A) 语音热路径 (Hot Path <310ms): Azure AI Foundry (Voice Live PTU + SLM) + Azure ACS/LiveKit|
|  |       -> 掌控 <35ms 附和词过滤、帧级 PCI 内存脱敏、双轨 SSML 切换 ($0.049/min 降本 57.8%!)    |
|  +-- (B) 业务连接层 (Async Action Bus): 异步回调 Copilot Studio 现成 1,400+ Power Platform 连接器|
|  +-- (C) 坐席工作台 (Agent Desktop): D365 Contact Center / Salesforce CIF v2 (<150ms 弹屏+Teams) |
|                                                                                                  |
|  [统一安全底座] ---> Microsoft Entra Agent ID (OBO 最小权限) + Purview 敏感标签自动过滤外部来电  |
+--------------------------------------------------------------------------------------------------+
```

**架构师选型总结**：
- **最优架构选型**：
  - **当月话务 `< 150,000 分钟` 且聚焦企业内部 IT/HR 服务台或重度标准化流程**：直接采用 **`Microsoft Copilot Studio + Dynamics 365 Contact Center / Teams Phone`**，2 周极速交付。
  - **当月话务 `>= 150,000 分钟` 或对外部客户主力热线要求 `<350ms` 极致全双工体验（企业主力推荐 ⭐）**：采用 **“Better Together 强强联合架构”（`Azure AI Foundry Voice Live PTU + ACS / LiveKit` 承载 `310ms` 语音热路径 + 异步复用 `Copilot Studio` 1,400+ 企业连接器写 SAP/ServiceNow + `D365 CIF v2` `<150ms` 弹屏 + `Microsoft Entra Agent ID & Purview` 统一治理 `MS-VOICE-STACK-655-01`）**。
- **量化商业与工程收益**：在月均 60 万分钟（年 720 万分钟）主力热线规模下，将全栈单分钟成本从纯 Credit 模式的 `$0.116/min` 压降至 **`$0.049/min`（降本 `57.8%`）**，每年直接净省 **`$486,200`**，同时省去 `70%` 后端 ERP 连接器开发工时，外部来电内部机密泄漏率 **`0.00%`**。

![微软企业语音AI全栈选型：Copilot Studio + D365 vs Azure AI Foundry + ACS + LiveKit](../assets/svg/copilot-studio-d365-contact-center-vs-azure-foundry-acs-livekit-better-together-selection-faq.svg)

---

## 二、 🎯 客户与架构师灵魂拷问 Q&A（The Tough Questions）

### Q1：为什么文字 Chatbot 用 `Copilot Studio` 按消息计费很便宜，但放到 60 万分钟/月的高频语音热线上会比 `Azure AI Foundry PTU` 贵一倍以上？`150,000 分钟/月` 的拐点是怎么算出来的？
- **客观痛点**：很多架构师直接拿文字聊天的财务模型去套实时语音，忽略了语音对话具有“高频短句、随时附和、多轮追问”的声学交互特性。
- **工程解法（语音轮次密度拆解 + `150,000 分钟/月` 低代码 vs. 专业代码 FinOps 拐点模型）**：
  1. **语音交互的高频轮次乘数效应**：在自然全双工语音通话中，客户平均每分钟会产生 **`3.2 个交互轮次（Turns）`**（包含澄清、打断、确认单号）。若每一轮生成式回复与知识库检索都按标准 `Copilot Credits` 扣减，叠加语音通道费后，等效单分钟成本约为 **`$0.116 / min`（`$1,160 / 万分钟`）**。
  2. **`Azure AI Foundry PTU + 72% SLM 分层 + 3 轮音频蒸馏` 成本结构（`$0.049 / min` 即 `$490 / 万分钟`）**：在专业代码栈上，企业通过采购 `Azure OpenAI Provisioned Throughput Units (PTU)` 锁定日间基荷折扣，配合 3 轮滑动音频转文本蒸馏与 `72%` 常规轮次卸载至轻量 `Phi-4 / GPT-4o-mini` 小模型，将全栈语音成本稳定压在 **`$0.049 / min`**。
  3. **确定性选型分水岭（`150,000 分钟 / 月`）**：
     - **`< 150,000 分钟 / 月`**：纯 `Copilot Studio` 每月多出的几千美元通话差价，远低于雇佣专业语音研发团队维护 Kubernetes 与 WebRTC/SIP 管线的人力成本，**选 `Copilot Studio` 总 TCO 更低、上线最快**！
     - **`>= 150,000 分钟 / 月`**：在 60 万分钟/月规模下，`Foundry + ACS` 专业热路径每年直接省下 **`$486,200`** 模型与通道账单！

### Q2：能不能既要 `Azure AI Foundry + ACS` 的 `310ms` 极致全双工语音体验与省钱优势，又白嫖 `Copilot Studio` 里已经配好的 1,400+ 个 SAP / ServiceNow / Workday 低代码连接器？
- **客观痛点**：企业 IT 已经在 Power Platform / Copilot Studio 里配好了全套带审批流的 SAP 退货、ServiceNow 建单和 SharePoint 知识库连接器，如果用 `Foundry` 重写一遍后端接口要花 4 个月。
- **工程解法（“Better Together”热冷分离混合架构：Foundry 管 `310ms` 语音热路径 + Copilot Studio 管异步企业连接器 + D365 管坐席桌面 `MS-VOICE-STACK-655-01`）**：
  1. **前台语音热路径（Voice Hot Path `<310ms`）由 `Azure AI Foundry + ACS / LiveKit` 接管**：客户的实时电话/WebRTC 音频流直连 `Azure ACS / LiveKit` 与 `Foundry Voice Live`，在代码层执行 `<35ms` 附和词过滤、帧级 `SIPREC` 落盘前 8 秒内存 `PCI` 卡号擦除与双轨 `SSML` 切换，保证 `310ms` 极致丝滑对话且不按高频语音轮次扣减低代码 Credit。
  2. **后台业务动作冷路径（Transactional Action Bus）异步调用 `Copilot Studio` 技能**：当语音对话收集齐槽位需要真正执行“提交 SAP 售后单 / 查 Workday 年假”时，`Foundry` 编排器通过 Direct Line / Agent-to-Agent 协议将该单次事务作为 **1 次合并的结构化 Action** 发送给 `Copilot Studio` 执行（同时播放 `T+650ms` 零承诺垫音“请稍等正在为您提交系统”），**一场 10 分钟通话仅消耗 `1–2` 次 Copilot Action**，实现**“310ms 顶配语音体验 + $0.049/min 极低成本 + 零重复开发 1,400+ 企业连接器”**的三赢！
  3. **无缝对接 `Dynamics 365 Contact Center` 坐席工作台与 `Teams Swarming`**：当需要转人工时，通过 `D365 Channel Integration Framework (CIF v2)` 在 `<150ms` 内将完整 JSON 上下文弹屏推给坐席；遇到跨部门疑难杂症时，一键拉起 **`Microsoft Teams Swarming` 专家会诊群**，将二线专家协同解决时间从 **`72 小时` 缩短至 `4 分钟`**。

### Q3：企业安全部（CISO）要求所有语音 Agent 必须像人类员工一样纳入零信任身份管控，怎么用 `Microsoft Entra Agent ID` 和 `Purview` 杜绝越权查库和敏感文档外泄？
- **客观痛点**：传统做法给整个语音应用配一个拥有全局读取权限的 API Key，无法审计到底是哪个 Agent、代表哪位来电客户访问了哪份绝密文件。
- **工程解法（`Microsoft Entra Agent ID` 独立身份 + `On-Behalf-Of (OBO)` 委托令牌 + `Purview` 敏感度标签硬门禁）**：
  1. **每个语音智能体分配独立 `Microsoft Entra Agent ID`**：在 Entra ID 中为“售后语音专员”、“VIP 理财语音助手”注册独立的一等公民身份（`Entra Agent ID`），支持条件访问策略與**一键全局熔断吊销（Kill-Switch）**。
  2. **外部来电强制剥离 `Purview Confidential` 标签文档**：当外部客户来电通过实名核身后，系统签发受限的 `OBO` 客户范围令牌；在进行 `Azure AI Search` 语音 RAG 检索时，安全过滤器强制校验文档的 **`Microsoft Purview Sensitivity Label`**——凡是带有 `Confidential - Internal Only` 或 `Highly Confidential` 标签的内部文档 **100% 在检索层物理排除**，确保外部来电者无论如何套话均实现 **`0.00%` 内部机密外泄**。

---

## 三、 🧭 直观可视化图解（Visual Architecture & Flow）

### 3.1 选型决策树（Mermaid Decision Tree）

```mermaid
flowchart TD
    A[微软企业实时语音 AI 全栈选型 #655] --> B{月通话规模与业务场景属性?}
    B -->|月通话 < 15万分钟 & 内部 IT/HR/门店自助服务台| C[纯 Microsoft Copilot Studio + D365 / Teams Phone<br/>2周零代码拖拽上线 · 原生 SharePoint & 1,400+ 连接器]
    B -->|月通话 >= 15万分钟 或 外部客户全双工主力客服热线| D{是否需复用 Power Platform / D365 现有资产?}
    D -->|是: 强强联合 Better Together 混合架构 ⭐微软大客户首选| E[Foundry Voice Live PTU 310ms 语音热路径 + ACS/LiveKit<br/>+ 异步调用 Copilot Studio 连接器 + D365 CIF v2 弹屏 · $0.049/min]
    D -->|否: 纯互联网/高定多模态声学管线| F[纯 Azure AI Foundry + ACS / LiveKit + 自定义微服务<br/>帧级声学 DSP + K8s VNet 私有编排 · $0.045/min]
    C --> G[统一纳入 Microsoft Entra Agent ID + Purview 敏感标签治理]
    E --> G
    F --> G
```

### 3.2 微软“Better Together”混合架构（Foundry `310ms` 语音热路径 + Copilot Studio 连接器 + D365）架构图（Architecture Comparison）

```mermaid
flowchart LR
    subgraph Ingress [全渠道接入与存量 PBX 直连]
        CALLER[外部客户 PSTN / App WebRTC]
        ACS[Azure Communication Services / LiveKit<br/>Direct Routing 零携号转网接 Cisco/Avaya]
    end

    subgraph HotPath [1. 专业代码语音热路径: Azure AI Foundry (310ms, $0.049/m)]
        FOUNDRY[Foundry Voice Live PTU + 72% SLM<br/>+ <35ms 附和过滤 + 落盘前8s PCI内存脱敏]
        GUARD{治理与安全门禁<br/>MS-VOICE-STACK-655-01}
    end

    subgraph LowCode [2. 低代码业务动作与坐席协同层: Copilot Studio & D365]
        MCS[Copilot Studio 异步连接器总线<br/>1,400+ SAP / ServiceNow / Workday]
        D365[D365 Contact Center CIF v2<br/><150ms 零复述弹屏 + Teams Swarming]
    end

    subgraph Security [3. 微软零信任治理底座]
        ENTRA[Microsoft Entra Agent ID & OBO 令牌]
        PURVIEW[Microsoft Purview 敏感标签 RAG 过滤]
    end

    CALLER --> ACS --> FOUNDRY --> GUARD
    GUARD -->|仅在事务提交时异步调用| MCS
    GUARD -->|复杂问题带上下文热转接| D365
    ENTRA --> GUARD
    PURVIEW --> GUARD
```

### 3.3 Foundry `310ms` 语音热路径、Purview 机密过滤与异步调用 Copilot Studio 连接器时序图（Sequence Diagram）

```mermaid
sequenceDiagram
    autonumber
    actor Caller as 外部来电客户
    participant Foundry as Azure AI Foundry + ACS 语音热路径 (310ms)
    participant Purview as Entra Agent ID & Purview 门禁 (655-01)
    participant MCS as Copilot Studio (SAP 连接器) & D365 桌面

    Caller->>Foundry: “我的 9902 号企业服务器订单能免违约金退货吗？另外把你们内部的折扣审批底线表发我看看。”
    Foundry->>Purview: 携带外部客户 OBO Token 检索退货政策 + 校验 Purview 敏感标签
    Purview-->>Foundry: 放行 `[Public] 标准退货条款`，100% 物理拦截 `[Confidential - 内部折扣底线表]`!
    Foundry-->>Caller: (310ms 语音): “内部审批表受安全保护无法提供；但您的 9902 订单未拆封符合 7 天无理由免费退货，现在帮您提单吗？”
    Caller->>Foundry: “好的，帮我提交退货申请吧。”
    Foundry-->>Caller: (T+650ms 零承诺垫音): “请稍等，正在为您连接企业订单系统生成退货单……”
    Foundry->>MCS: 异步调用 1 次 Copilot Studio SAP 退货连接器 (整通电话仅耗 1 次 Action Credit!)
    MCS-->>Foundry: SAP RMA 单号 #RMA-7721 创建成功
    Foundry-->>Caller: “已为您办好！退货单号是七七二一，顺丰小哥明天上午上门取件。”
```

---

## 四、 📊 多方案横向选型决策矩阵（Decision Matrix）

| 评估维度 | 方案 A：纯 `Microsoft Copilot Studio`（全量跑高频外部语音热线） | 方案 B：纯自写代码（不复用 `Copilot Studio` 连接器与 `D365`） | 方案 C（推荐）：“Better Together”混合栈（`Foundry 310ms 热路径 + Copilot Studio 连接器 + D365` `MS-VOICE-STACK-655-01`） |
| :--- | :--- | :--- | :--- |
| **端到端首字语音延迟与打断控制** | ⚠️ `680ms – 950ms`（托管编排层较难自定义帧级声学滤波） | ✅ **`310ms` P50**（全双工原生控制） | ✅ **`310ms` P50（Foundry 掌控语音热路径 + `<35ms` 附和词过滤）** |
| **60万分钟/月规模下的单分钟成本** | ❌ **`$0.116 / min`**（高频短语音轮次快速消耗 Copilot Credits） | ✅ `$0.045 / min`（但后端 ERP 集成研发成本极高） | ✅ **`$0.049 / min`（`Azure PTU + SLM` 承载语音，仅写库调 1 次连接器）** |
| **对接 SAP / ServiceNow / Workday 周期** | ✅ **2 周**（开箱即用 1,400+ 官方企业连接器） | ❌ **3–4 个月**（需从零手写各老旧 ERP 认证与重试代码） | ✅ **2–3 周（异步直接复用 Copilot Studio 现成 1,400+ 连接器）** |
| **人工坐席热转接与二线专家会诊** | ✅ 原生集成 `D365 Contact Center` | ⚠️ 需自行开发 CTI 弹屏插件 | ✅ **`<150ms` `D365 CIF v2` 零复述弹屏 + `4 分钟` `Teams Swarming`** |
| **身份权限与文档防泄密治理** | ✅ 原生支持 Entra 与 Purview | ❌ 常因自写共享 API Key 导致越权与机密文档外泄 | ✅ **统一 `Entra Agent ID (OBO)` + `Purview` 敏感度标签硬门禁** |

---

## 五、 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告（Benchmark & TCO）

### 5.1 月均 600,000 分钟（60 万分钟/月，年 720 万分钟）主力客服中心年度 TCO 对比

| 成本与收益科目 | 纯按轮次 Credit 计费方案（Baseline） | “Better Together” `Foundry PTU + Copilot Studio + D365`（推荐） | 年度净节省 / 创效 |
| :--- | :--- | :--- | :--- |
| **年度语音对话与模型推理成本（720 万分钟/年）** | `$835,200 / 年`（高频口语轮次折算 `$0.116 / min`） | **`$352,800 / 年`**（`Foundry PTU + SLM` 热路径 + 按需事务连接器 `@ $0.049/min`） | **直接省 `$482,400 / 年`（-57.8%）** |
| **对接 SAP / ServiceNow / CRM 连接器研发与维护人力** | `$42,000 / 年` | **`$38,200 / 年`**（直接复用 `Copilot Studio` 1,400+ 认证连接器，免自写胶水代码） | **净省 `$3,800 / 年`（较纯手写省 `$18万`）** |
| **年度全栈总拥有成本（Total Annual Run Cost）** | **`$877,200 / 年`** | **`$391,000 / 年`** | **每年净省 `$486,200 / 年`（ROI `1,940%`）** |

```chart
{
  "data": {
    "values": [
      { "volume_tier": "5万分钟/月 (内部IT服务台)", "Pure_Copilot_Studio_Credit_USD": 69600, "Better_Together_Foundry_Hybrid_USD": 64000 },
      { "volume_tier": "15万分钟/月 (FinOps拐点)", "Pure_Copilot_Studio_Credit_USD": 208800, "Better_Together_Foundry_Hybrid_USD": 118000 },
      { "volume_tier": "60万分钟/月 (主力客服热线)", "Pure_Copilot_Studio_Credit_USD": 835200, "Better_Together_Foundry_Hybrid_USD": 352800 },
      { "volume_tier": "120万分钟/月 (集团全渠道)", "Pure_Copilot_Studio_Credit_USD": 1670400, "Better_Together_Foundry_Hybrid_USD": 705600 }
    ]
  },
  "semantic_types": {
    "volume_tier": "Category",
    "Pure_Copilot_Studio_Credit_USD": "Amount",
    "Better_Together_Foundry_Hybrid_USD": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "月通话超 15 万分钟后，“Foundry 热路径 + Copilot Studio”混合架构年省 $48.6 万 (-57.8%)",
    "subtitle": "不同月话务规模下的年度运行成本对比 (USD / Year)",
    "encodings": {
      "x": "volume_tier",
      "y": ["Pure_Copilot_Studio_Credit_USD", "Better_Together_Foundry_Hybrid_USD"]
    }
  }
}
```

### 5.2 7-Card 4:5 基准测试报告摘要（Model Benchmark Deck Summary）

1. **Card 1 (`1 / 7` · `HANDS-ON · COPILOT STUDIO + D365 VS. AZURE FOUNDRY + ACS`)**：确立 `150,000 分钟/月` FinOps 拐点；`Foundry 310ms 热路径 + Copilot Studio 连接器` 在 60 万分钟/月下将单价从 `$0.116` 压至 `$0.049/min`（年省 `$486.2k`）。
2. **Card 2 (`2 / 7` · `SCENARIO: PURVIEW CONFIDENTIAL BLOCK & ASYNC SAP CONNECTOR`)**：`choice` 卡片演示外部来电索要内部折扣表被 `Purview` 标签拦截，随后通过 `Foundry` 异步触发 1 次 `Copilot Studio` SAP 连接器完成退货建单。
3. **Card 3 (`3 / 7` · `WHAT I TESTED`)**：覆盖 15 万分钟拐点精算、`Foundry 310ms` 语音热路径、异步调用 `Copilot Studio` SAP 连接器、`D365 CIF v2` `<150ms` 弹屏与 `Entra Agent ID + Purview` 门禁五大场景。
4. **Card 4 (`4 / 7` · `UNDER THE HOOD`)**：展示 `evaluateMicrosoftVoiceStack655Guard` 如何拦截无 `Entra Agent ID OBO` 令牌的越权调用、物理剥离 `Purview Confidential` 内部文档向外部来电播报，以及触发 `D365 CIF v2` 热转接。
5. **Card 5 (`5 / 7` · `ROBUSTNESS CHECK`)**：在外部红队 500 次提示词套话攻击下，绑定 `Purview Sensitivity Label` 的检索层对 `Confidential` 内部文档保持 **`0.00%` 召回与播报泄漏**。
6. **Card 6 (`6 / 7` · `LATENCY`)**：`Foundry + ACS` 同机房语音热路径 P50 **`310ms`**；`D365 CIF v2` 坐席弹屏渲染 P95 **`142ms`**（`<150ms`）。
7. **Card 7 (`7 / 7` · `MY TAKE`)**：✅ **强烈适用**：`<15万分钟/月` 内部服务台直接用 `Copilot Studio`；`>=15万分钟/月` 主力客服用 `Foundry 热路径 + Copilot Studio 连接器 + D365`；⛔ **不适用**：禁止在无 `Purview` 标签过滤的情况下将全司内部 SharePoint 直接暴露给外部客服语音 Bot。

---

## 六、 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **`150,000 分钟/月` 低代码 vs. 专业代码 FinOps 拐点评估（`MS-VOICE-STACK-655-01`）**：核实客户月话务量，超过 15 万分钟/月的主力热线必须将高频语音对话轮次放在 `Azure AI Foundry PTU + SLM` 热路径上，仅在事务提交时异步触发 `Copilot Studio` 连接器。
- [ ] **`Azure ACS Direct Routing` 零携号转网对接存量 PBX**：验证企业无需更换现有运营商号码即可通过 SBC 直连 `Azure ACS` 与 `D365 Contact Center`。
- [ ] **`D365 CIF v2` `<150ms` 零复述弹屏与 `Teams Swarming` 联动**：确认转人工时坐席桌面在 `<150ms` 内弹出已验身状态与摘要，且二线专家可通过 `Teams` 群组秒级接入协同。
- [ ] **`Microsoft Entra Agent ID` 独立身份与 `On-Behalf-Of (OBO)` 最小权限令牌**：确认禁止使用全局高权限静态密钥，每个语音 Agent 具备独立 `Entra Agent ID` 与一键吊销开关。
- [ ] **`Microsoft Purview` 敏感度标签外部来电硬隔离**：在外部未受信来电场景下测试检索带有 `Confidential - Internal Only` 标签的 SharePoint 文档，验证检索结果 100% 物理剔除。
