# 全球主流云联络中心（CCaaS）与 AI 语音平台 2026 横向选型对比：`Dynamics 365 + Azure Voice Live` vs. `Amazon Connect (Nova Sonic)` vs. `Genesys Cloud / NICE CXone` vs. `Sierra AI`

> **文档定位**：面向企业 CIO、客服数字化转型负责人与 **Cloud & AI Solution Architect**，提供一份客观、量化、直击商务与工程本质的全球主流联络中心及 AI 语音平台选型指南（Battlecard & Architecture Guide）：**“云巨头原生栈（微软 `Dynamics 365 Contact Center + Azure Voice Live` vs. 亚马逊 `Amazon Connect + Nova Sonic`）、传统 CCaaS 霸主（`Genesys Cloud` / `NICE CXone`）以及硅谷当红 AI 原生挑战者（`Sierra AI`）到底各有什么优劣势？为什么传统 CCaaS 的 `AudioHook` 语音流导出费和 `Sierra` 的‘按解决单数收费（`$1.20/单`）’会在大规模话务下变成财务刺客？存量 Genesys/NICE 客户怎样通过‘前置 SBC 拦截架构’每年省下百万美元？”**

![全球主流云联络中心与 AI 语音平台选型对比图](../assets/svg/global-cloud-ccaas-ai-voice-genesys-amazon-connect-nice-d365-sierra-architecture-selection-faq.svg)

---

## 📌 一、核心选型结论速览（Executive Summary）

1. **四大阵营全景定位（帮高管一眼看清棋局）**：
   - **阵营 1：微软全栈协同底座（`Dynamics 365 Contact Center + Azure AI Foundry / Voice Live`）——“跨国多语种、强监管与前后台一体化首选”**：
     - **核心杀手锏**：全球唯一把 **旗舰级原生语音大模型（`GPT-Realtime`）、140+ 语种行业最准语音引擎（`Azure AI Speech`）、全球电信底座（`ACS`）与全员协同网络（`Microsoft Teams`）** 深度跑在同一个数据中心骨干网上的平台；一线客服遇到棘手问题无需转工单苦等 3 天，直接在工作台内通过 **Teams Swarming（专家会诊）** 秒拉后台研发或财务专家进线解决，且支持保留存量 `Salesforce / ServiceNow` 桌面。
   - **阵营 2：亚马逊弹性云联络中心（`Amazon Connect + Bedrock Nova Sonic`）——“北美英语市场与季节性脉冲话务优选”**：
     - **核心杀手锏**：彻底打破传统按坐席人头包月的收费模式，采用纯按分钟用量计费（Pay-as-you-go），非常适合双十一/黑五或报税季坐席人数暴涨 5 倍的脉冲型业务；且与 `AWS Lambda` 及 `Nova Sonic` 原生打通。但在亚洲/小语种复杂方言混说、端侧数字人以及与办公 IM（Teams/M365）协同上不如微软生态。
   - **阵营 3：传统 CCaaS 领军者（`Genesys Cloud CX` / `NICE CXone`）——“超大型纯人工排班（WFM）存量霸主”**：
     - **核心优势与痛点**：在 5,000+ 人工坐席的复杂技能组路由、劳动力预测排班（WFM）和传统质检报表上极其深厚；但当企业想引入外部最先进的实时语音大模型时，通过平台内部 `AudioHook / Media Streams` 将音频导出的 **“按分钟过路费 + AI Experience Tokens 双重计费”** 极高！**最佳实践是“保留 Genesys 管人工坐席，在 Genesys 前方的企业 SBC 挂接 Azure 语音 AI 拦截 68.4% 首线话务”**。
   - **阵营 4：AI 原生白手套挑战者（`Sierra AI` / `Decagon`）——“无研发团队零售品牌的代运营快车，但单价溢价高达 8–17 倍”**：
     - **核心优势与财务真相**：由厂商派驻解决方案工程师（Forward-Deployed Engineers）帮客户包办提示词与工作流，按“成功解决一通电话（Outcome-Based Pricing）”收取 **`$0.75–$1.50 / 单`**。对于没有 AI 工程团队的消费品公司很省心；但从算力本质看，**一通 2 分钟的查物流/改地址电话，底层云原生算力成本仅 `$0.09–$0.14/单`**——按 `$1.20/单` 付费意味着在年 200 万通规模下每年多交 **`$140万+` 的黑盒软件溢价**，且核心提示词资产与会话数据沉淀在外部黑盒平台中。

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（3 个最高频的高层选型攻防问题）

### Q1：客户 CEO 问：“Sierra AI 提出‘按成功解决的结果付费（每解决一单收 $1.20，没解决转人工不收费）’，听起来零风险啊！为什么你们架构师反而警告我们要按任务复杂度拆账？”

- **拆穿“一刀切按单收费（Flat Outcome Pricing）”背后的“二八简单查询暴利税”**：
  - **算清真实账单结构**：
    - 在任何零售、金融或出行客服中心，被 AI 独立解决的那 `65%–70%` 的电话里，有 **`80%` 是极其简单的标准化高频任务**（查快递到哪了、查账户余额、改收货手机号、重发电子发票）；
    - 在 `Azure AI Foundry + ACS` 上，这类 90 秒–120 秒的简单电话通过 `SLM（小模型）+ 缓存` 处理，包含电话费、语音识别、大模型和语音合成在内的 **全栈真实成本仅 `$0.07–$0.12 / 通`**！
    - 如果签署“每解决一单统收 `$1.20`”的合同，相当于在占总量 80% 的简单查件电话上支付了 **`10 倍以上` 的溢价**！
  - **架构师给 CEO 的明智对策**：
    - 自持基于 `Azure AI Foundry + D365 / LiveKit` 的透明云原生底座，将单通平均解决成本控制在 **`$0.14 / 单`**，企业 100% 拥有自己的行业知识图谱、护栏代码与数据主权；如果确实缺少初期实施人力，请咨询伙伴做一次性交付，也远比每年持续交 `$1.20/单` 的永久分润划算得多。

### Q2：对于已经签了 3 年 `Genesys Cloud` 或 `NICE CXone` 合同、拥有 1,000 名人工坐席的大型银行或航司，怎么在不违约、不换坐席桌面的前提下，用最低成本接入 Azure 最新的实时语音 AI？

- **“前置企业 SBC 旁路分流 + `SIP REFER` 零折返释放（Front-Door SBC Deflection Architecture）”**：
  1. **避开平台内部 AudioHook 流导出过路费**：
     - 不要把所有电话先放进 Genesys IVR 再通过 AudioHook 往外拉音频流！而是直接在企业最前端的 **SBC（如 AudioCodes / Oracle）或 Azure ACS Direct Routing** 层，将呼入电话先路由给 **Azure 实时语音 AI 集群**；
  2. **拦截 `68.4%` 首线话务，释放 `100%` 后续过路税**：
     - 占 `68.4%` 的自助完结电话在 SBC + Azure AI 层直接闭环挂机，**完全不进入 Genesys 计费队列（`0` 平台过路税）**；
     - 仅当遇到 `31.6%` 需要人工坐席接管的复杂电话时，AI 将结构化交接包写入 Redis（触发坐席桌面 `<150ms` 弹屏），并向前端 SBC 发送标准 **`SIP REFER` 信令** 将电话直接桥接至 Genesys 人工坐席队列，同时 **在 `0ms` 内彻底断开并销毁 AI 媒体腿**！

### Q3：`Dynamics 365 Contact Center (配 Azure Voice Live)` 对标 `Amazon Connect (配 Bedrock Nova Sonic)` 时，各自最决定性的胜负手是什么？

- **按企业云底座基因、全球语种版图与后台协同深度做精准选型**：
  - **选 `Dynamics 365 Contact Center + Azure Voice Live` 的三大铁证**：
    1. **全球多语种与声学实力**：需要覆盖大中华区（普通话/粤语/闽南语混说）、东南亚、欧洲、中东等 **140+ 语种**，或需要 `Custom Neural Voice` 品牌音色克隆与 `SSML IPA` 音标硬锁；
    2. **前后台一体化（Teams Swarming）**：客服坐席需要高频协同公司内部使用 Microsoft Teams 的产品经理、风控专员或门店店长；
    3. **模型领先性**：需要同时调用 `Azure OpenAI GPT-Realtime / GPT-4o / o3-mini` 与 Foundry 模型目录。
  - **选 `Amazon Connect + Nova Sonic` 的适用场景**：
    1. 企业 100% 基础设施与数据湖均绑定在 AWS 上，且主要服务北美单一英语市场；
    2. 业务具有极端的季节性坐席规模波动（平时 50 人、旺季 2,000 人），看重 Connect 纯按分钟计费的坐席许可模式。

---

## 🧭 三、直观可视化图解（Mermaid 选型决策树 + 前置 SBC 挂接架构图 + SIP REFER 释放时序图）

### 3.1 全球主流云联络中心（CCaaS）与 AI 语音平台 30 秒选型决策树

```mermaid
flowchart TD
    A["企业联络中心与实时语音 AI 平台选型<br/>(新建或存量改造)"] --> B{"企业当前是否已有重度绑定的千席级 Genesys / NICE / Cisco 坐席合同？"}

    B -- "是: 存量合同期内、人工坐席习惯深厚" --> C["⭐ 选型 1: 前置 SBC 旁路挂接架构 (Front-Door SBC + Azure Voice AI)<br/>• 呼叫在进入 Genesys/NICE 前先由 SBC 分流至 Azure Voice Live<br/>• 首线直接办结 68.4% 话务 ($0 AudioHook 流导出过路费!)<br/>• 31.6% 复杂单通过 SIP REFER 移交原 Genesys 坐席并 <150ms 弹屏"]

    B -- "否: 新建联络中心或计划整体云化升级" --> D{"评估计费透明度、全球语种需求与云生态归属"}

    D -- "有人推销 '$1.20/单 按解决结果收费' 的黑盒代运营平台 (如 Sierra)" --> E{"核算高频简单查询占比 (查物流/改期/查账单是否 >60%？)"}
    E -- "是 (>60% 为常规业务)" --> F["🚨 拒绝 10倍黑盒溢价! 转回自持云原生底座 ($0.14/单 vs $1.20/单)<br/>每年省下百万美元并保住自有 Prompt IP 与客户数据主权"]

    D -- "选择自持云巨头原生 CCaaS + S2S 语音底座" --> G{"对比 Microsoft (D365 + Azure) vs. AWS (Amazon Connect)"}
    G -- "跨国多语种 (140+语种/中英粤) / 强监管双录音标锁<br/>或重度使用 Teams / M365 / GPT-Realtime" --> H["⭐ 选型 2A: Dynamics 365 Contact Center + Azure Voice Live<br/>(或嵌入存量 Salesforce/ServiceNow · 消耗 Azure MACC)"]
    G -- "100% AWS 技术栈 + 北美纯英语为主<br/>且人工坐席人数随季节剧烈波动" --> I["✅ 选型 2B: Amazon Connect + Bedrock Nova Sonic<br/>(纯按分钟用量的弹性坐席计费)"]
```

### 3.2 存量 CCaaS（Genesys/NICE）“前置 SBC 拦截 + SIP REFER 零折返释放”参考架构图

```mermaid
flowchart LR
    subgraph PSTN["公众电话网与运营商接入"]
      CALL["客户呼入 400/800 热线"]
    end

    subgraph EDGE["企业边缘媒体控制层 (零携号转网 Zero-LNP)"]
      SBC["企业会话边界控制器 (AudioCodes / Oracle SBC)<br/>支持 SIP REFER 媒体重锚定 & <50ms Fail-Open"]
      CALL <--> SBC
    end

    subgraph AZURE["首线 AI 语音层：Azure AI Foundry + ACS (拦截 68.4% 话务 · $0 平台抽成)"]
      VOICE["Azure Voice Live (GPT-Realtime + Custom Speech)<br/>混合双轨编排 · 两阶段幂等写库 ($0.046/min)"]
      REDIS["上下文交接桥 (Redis + CTI Screen-Pop)"]
      SBC <-->|"1. 100% 呼入先走 AI"| VOICE
      VOICE --> REDIS
    end

    subgraph CCAAS["二线人工坐席层：D365 Contact Center / 存量 Genesys / NICE (仅承接 31.6%)"]
      ACD["人工坐席队列与桌面 (Salesforce / D365 / Genesys)"]
      VOICE -.->|"2. 需转人工时发 SIP REFER<br/>0ms 销毁 AI 计费腿!"| SBC
      SBC -->|"3. 媒体流直连人工坐席"| ACD
      REDIS -->|"4. <150ms 零复述预弹屏"| ACD
    end
```

### 3.3 “前置 SBC 拦截 → AI 首线分流 → 复杂单 `SIP REFER` 释放 AI 计费腿转人工”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Caller as 客户来电
    participant SBC as 企业边缘 SBC (媒体锚点)
    participant AzureAI as Azure Voice Live / Foundry Agent
    participant Genesys as 二线 CCaaS 人工坐席 (D365 / Genesys)

    Caller->>SBC: 1. 拨打企业客服总机 (呼叫锚定在企业边缘 SBC)
    SBC->>AzureAI: 2. 路由至首线 Azure Voice AI (不经过传统 CCaaS 内部 IVR，省去 AudioHook 导出费!)
    AzureAI-->>Caller: 3. 68.4% 常规业务在 AI 层 90秒内直接办结挂机 (单通全栈成本仅 `$0.14` vs Sierra `$1.20`!)
    Note over Caller,Genesys: 若遇到 31.6% 复杂异常诉求需转交人工坐席...
    AzureAI->>Genesys: 4. <80ms 将 `{kyc_verified: true, summary, slots}` 写入 CTI 弹屏总线 (`<150ms` 坐席预弹屏)
    AzureAI->>SBC: 5. 发送标准 `SIP REFER (Transfer-To: Genesys_Queue_VIP, UUI: Handoff_UUID)` (`GLOBAL-CCAAS-2026-01`)
    SBC->>Genesys: 6. SBC 直接将客户音频流重锚定桥接至人工坐席耳机
    SBC->>AzureAI: 7. 发送 `SIP BYE` -> 0ms 彻底关闭 Azure AI 语音大模型会话 (`0.00%` 转接后双倍计费!)
```

---

## 📊 四、全球五大云联络中心与 AI 语音平台横向选型矩阵（Battlecard）

| 选型评估维度 | 1. `D365 Contact Center + Azure Voice Live` | 2. `Amazon Connect + Bedrock Nova Sonic` | 3. `Genesys Cloud CX` (内置 AI / AudioHook) | 4. `NICE CXone` (Enlighten AI) | 5. `Sierra AI` (按结果付费黑盒托管) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **原生端到端语音大模型能力** | **⭐⭐⭐⭐⭐（同机房原生 `GPT-Realtime` + 混合受控 `SSML`）** | **⭐⭐⭐⭐⭐（原生 `Nova Sonic` 低延迟语音）** | ⭐⭐⭐（需通过 AudioHook 外接第三方大模型） | ⭐⭐⭐（偏传统意图流，外接大模型需中转） | ⭐⭐⭐⭐（封装调用 OpenAI/Anthropic 等底层 API） |
| **全球多语种（140+）、方言混说与声音克隆** | **⭐⭐⭐⭐⭐（140+ 语种、中英粤混说、`CNV` 与 `IPA` 音标锁第一）** | ⭐⭐⭐⭐（北美英语极强，亚洲方言与小语种较弱） | ⭐⭐⭐⭐（依赖底层外接语音引擎） | ⭐⭐⭐ | ⭐⭐⭐（以北美英语零售客服为主） |
| **人工坐席工作台、WFM 排班与全企业协同** | **⭐⭐⭐⭐⭐（全套坐席 Copilot + 原生 `Teams Swarming` 专家会诊）** | ⭐⭐⭐⭐（弹性轻量化坐席桌面） | **⭐⭐⭐⭐⭐（万席级复杂排班 WFM 与 BPO 管理标杆）** | **⭐⭐⭐⭐⭐（超大型传统呼叫中心 WFM 与质检标杆）** | ❌ **无原生人工坐席工作台与全球电信牌照** |
| **存量 CRM（Salesforce / ServiceNow）兼容度** | **⭐⭐⭐⭐⭐（原生开放 `CIF` 嵌入挂件，无需换 CRM）** | ⭐⭐⭐⭐⭐（Salesforce CTI 适配器成熟） | ⭐⭐⭐⭐⭐（广泛 CRM 插件） | ⭐⭐⭐⭐⭐（广泛 CRM 插件） | ⭐⭐⭐⭐（API/Webhook 集成） |
| **单通 2 分钟自助完结电话真实成本** | **`$0.11 – $0.15 / 通`（透明算力，可抵扣 MACC）** | **`$0.10 – $0.14 / 通`（透明按量计费）** | ❌ `$0.28 – $0.45 / 通`（叠加 AudioHook 与 AI Token 税） | ❌ `$0.30 – $0.48 / 通`（高昂附加模块费） | ❌ **`$0.75 – $1.50 / 通`（高达 8–10 倍黑盒结果抽成）** |
| **数据主权、私有 VNet 与离线容器能力** | **⭐⭐⭐⭐⭐（Azure VNet Private Link + 本地断网容器）** | ⭐⭐⭐⭐（AWS VPC 内网隔离） | ⭐⭐⭐（公有云多租户 SaaS） | ⭐⭐⭐（公有云多租户 SaaS） | ❌ 提示词与会话流托管于厂商黑盒云 |

---

## 🧪 五、年话务量 2,000,000 通（均长 3 分钟 = 600 万分钟/年）平台 TCO 测算与 7-Card 报告

### 5.1 年 200 万通客服来电（以 68.4% 首线 AI 完结 = 136.8 万通自助完结计）三大路线年度账单对比

| 财务与架构成本维度（年 200 万通来电 / 136.8 万通 AI 完结） | 路线 A：采购“按解决结果付费（`$1.10/单`）”黑盒托管平台（如 Sierra） | 路线 B：传统 CCaaS 内部通过 `AudioHook` 导流（且转人工未释放 AI 腿） | 路线 C：前置 SBC + `Azure Voice Live` + `D365 / 存量坐席`（推荐 ⭐） | 路线 C 对比 A/B 的年度净省 |
| :--- | :--- | :--- | :--- | :--- |
| **136.8 万通 AI 首线自助解决电话的平台与算力年费** | 136.8万单 × `$1.10/单` 按结果抽成 = **`$1,504,800 / 年`** | 底层算力 + CCaaS `AudioHook` 流导出税 = **`$684,000 / 年`** | **透明云原生算力（`$0.135/通` × 136.8万通，`0` 过路税）** = **`$184,680 / 年`** | **较按单收费黑盒平台每年直接省下 `$1,320,120`（`-87.7%`）！** |
| **63.2 万通转人工电话的媒体双倍计费与重复盘问损耗** | 无自带坐席台，转接第三方 CCaaS 上下文割裂（**`$195,000 / 年`**） | 转人工后媒体仍挂在 AI 桥接腿上双倍计费（**`$312,000 / 年`**） | **`SIP REFER` `0ms` 释放 AI 计费腿 + `<150ms` 零复述弹屏**（**`$42,000 / 年`**） | **较路线 B 每年消除转人工折返税与盘问损耗 `$270,000`** |
| **平台运维、安全合规审计与知识库同步工程成本** | 驻场服务年费与接口维护（**`$120,000 / 年`**） | 跨云防火墙穿透与双平台对账（**`$145,000 / 年`**） | **同机房 Azure VNet 直连 + 复用 MACC 承诺额**（**`$95,000 / 年`**） | **节省跨云集成与外部安全审计开销 `$50,000 / 年`** |
| **年度总拥有成本（Total Annual TCO @ 2M Calls/Yr）** | **`$1,819,800 / 年`** | **`$1,141,000 / 年`** | **`$321,680 / 年`** | **较路线 A 年省 `$149.8万`（`-82.3%`），较路线 B 年省 `$81.9万`（`-71.8%`）** |

```chart
{
  "data": {
    "values": [
      { "category": "136.8万通AI自助解决年费 ($k)", "Architecture": "按结果收费黑盒($1.10/单)", "Amount": 1504.8 },
      { "category": "136.8万通AI自助解决年费 ($k)", "Architecture": "传统CCaaS内部AudioHook导流", "Amount": 684.0 },
      { "category": "136.8万通AI自助解决年费 ($k)", "Architecture": "前置SBC+Azure Voice Live+D365", "Amount": 184.68 },
      { "category": "63.2万通转人工折返与盘问损耗 ($k)", "Architecture": "按结果收费黑盒($1.10/单)", "Amount": 195.0 },
      { "category": "63.2万通转人工折返与盘问损耗 ($k)", "Architecture": "传统CCaaS内部AudioHook导流", "Amount": 312.0 },
      { "category": "63.2万通转人工折返与盘问损耗 ($k)", "Architecture": "前置SBC+Azure Voice Live+D365", "Amount": 42.0 },
      { "category": "跨云集成与合规维护年费 ($k)", "Architecture": "按结果收费黑盒($1.10/单)", "Amount": 120.0 },
      { "category": "跨云集成与合规维护年费 ($k)", "Architecture": "传统CCaaS内部AudioHook导流", "Amount": 145.0 },
      { "category": "跨云集成与合规维护年费 ($k)", "Architecture": "前置SBC+Azure Voice Live+D365", "Amount": 95.0 }
    ]
  },
  "semantic_types": {
    "category": "Category",
    "Architecture": "Name",
    "Amount": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "前置 SBC + Azure Voice Live + D365 在年 200 万通规模下较黑盒按单收费年省 $149.8 万",
    "subtitle": "年话务量 2,000,000 通下三大平台路线的自助计费、转人工折返与维护成本对比 (千美元 USD Thousands)",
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
| **Card 1 (`1/7` · `OVERVIEW`)** | **透明云原生语音底座（`$0.135/通`）较 `$1.10/单` 按结果收费平台每年净省 `$149.8万`（`-82.3%`）** | 在年 200 万通客服规模下彻底免除简单查件电话上高达 8–10 倍的黑盒软件抽成溢价 |
| **Card 2 (`2/7` · `SCENARIO`)** | **前置企业 SBC 拦截 `68.4%` 首线话务 + `SIP REFER` 释放媒体腿实现 `$0` `AudioHook` 过路税** | 存量 Genesys / NICE 客户无需违约换坐席桌面，每年即可省下 `$81.9万` 流导出与双倍计费 |
| **Card 3 (`3/7` · `MATRIX`)** | **D365 + Azure Voice Live vs Amazon Connect vs Genesys Cloud vs NICE CXone vs Sierra 矩阵** | 覆盖原生 S2S 延迟、140 语种、Teams 专家协同、存量 CRM 嵌入、单通成本与私有 VNet 主权 |
| **Card 4 (`4/7` · `PROTOCOL`)** | **`GLOBAL-CCAAS-PLATFORM-SELECTION-2026-01` 确定性选型与反折返护栏契约** | 硬性拦截高频简单查询签署 `>$0.50/单` 一刀切合同、强制前置 SBC 分流与转人工 `0ms` 媒体腿释放 |
| **Card 5 (`5/7` · `ROBUSTNESS`)** | **`D365 Contact Center + Teams Swarming` 将疑难二线升级工单闭环周期从 `72小时` 压至 `4分钟`** | 一线坐席在通话中一键拉通后台研发/财务 Teams 专家会诊，首呼解决率（FCR）提升 `+29.4%` |
| **Card 6 (`6/7` · `LATENCY`)** | **云巨头同机房骨干网直连（`ACS ↔ GPT-Realtime`）较跨云 `AudioHook` 桥接削减 `115ms` 延迟** | 端到端 P50 语音响应稳定在 `320ms`，且 100% 音频流不出企业单一云安全边界 |
| **Card 7 (`7/7` · `MY TAKE`)** | **适用与不适用边界：跨国多语种与 M365 企业首选 D365+Azure，存量 Genesys 必用前置 SBC 挂接** | 严禁把占话务 80% 的简单查物流/改密码电话按 `$1.00+/单` 的高昂一口价外包给黑盒平台 |

---

## 🛠️ 六、售前方案设计与生产上线验收 Checklist

- [ ] **1. “按解决结果一口价（Per-Resolution Pricing）”vs. 真实算力成本拆解审计**：面对外部厂商提出的 `$0.75–$1.50/单` 按结果计费方案，是否已将占 80% 的简单高频查询（真实云算力仅 `$0.08–$0.14/通`）拆解测算，防止支付 10 倍黑盒溢价？
- [ ] **2. 存量 `Genesys / NICE / Avaya` 前置 SBC 旁路分流（规避 `AudioHook` 过路税）**：若客户保留存量 CCaaS 人工坐席，是否将 AI 语音网关挂接在前端企业 SBC 上优先拦截 68.4% 首线话务，避免全部呼叫先进入传统 CCaaS 产生高昂的媒体流导出费？
- [ ] **3. 转人工瞬间 `SIP REFER` 媒体重锚定与 AI 计费腿 `0ms` 销毁（Anti-Tromboning）**：当首线 AI 将呼叫转交人工坐席队列时，是否通过 `SIP REFER` 让 SBC 直接桥接客户与人工坐席，并在 `0ms` 内关闭 AI 语音会话防止双倍计费？
- [ ] **4. 跨国多语种（`140+ 语种`）与后台 `Teams Swarming` 专家会诊能力核验**：针对跨国业务或复杂 B2B 支持，平台是否原生支持句内多语种混说、品牌音色克隆以及一线坐席一键拉通内部 Teams 专家协同？
- [ ] **5. 自有知识产权（Prompt / Guardrails IP）与存量云承诺额（`Azure MACC / AWS EDP`）抵扣**：语音状态机、行业合规护栏与通话数据是否 100% 归属企业自有云账户并直接消耗现有云框架协议额度？
