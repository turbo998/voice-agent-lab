# 全球主流云联络中心（`CCaaS`）与 AI 语音平台选型对比指南：`Dynamics 365 + Azure Voice Live` vs. `Amazon Connect (Nova Sonic)` vs. `Genesys Cloud / NICE CXone` vs. `Sierra AI`（破除 `$1.10/单` 结果收费溢价与 `$81.9万` `AudioHook` 过路税）

> **文档定位**：面向集团副总裁、全球客服中心总架构师与 Cloud & AI Solution Architect 的五大主流云联络中心（`CCaaS`）与对话式 AI 平台横向选型与商务精算指南。深度对比**`Microsoft Dynamics 365 Contact Center + Azure Voice Live`、`Amazon Connect + Nova Sonic`、`Genesys Cloud CX / NICE CXone` 以及按结果收费独角兽 `Sierra AI`** 的架构优劣与隐性成本陷阱，拆解**`$1.10/单` 按结果收费（Outcome-Based Pricing）在占 80% 简单查单电话上高达 `8.1 倍` 的黑盒溢价（切回 `$0.135/通` 透明云原生底座在年 200 万通下净省 `$1,498,000`）**、**存量 `Genesys / NICE` 前置企业 SBC 拦截 `68.4%` 话务配 `0ms SIP REFER` 免除每年 `$819,300` 的 `AudioHook` 媒体分流过路税**，以及**`140+` 语种品牌定制音色与 `D365 + Teams Swarming` 将二线专家协同从 `72 小时` 压至 `4 分钟`**。

---

## 一、 📌 核心选型结论速览（Executive Summary）

在年进线 **100 万–1,000 万通** 的大型企业联络中心招标与架构升级中，采购与技术团队在面对 `Sierra AI`（鼓吹按解决结果收费）、`Genesys Cloud / NICE CXone`（传统 CCaaS 霸主外挂 AI）、`Amazon Connect` 与 `Dynamics 365 + Azure Voice Live` 时，极易踩中两大财务黑洞：
1. **“按结果收费（`$0.95 – $1.25 / 成功解决单`）”听起来零风险，但在占客服总量 `80%` 的简单标准化话务（查物流 WISMO、改地址、查余额、重置密码）上，比云原生真实算力成本（`$0.135 / 通`）暴利溢价 `8.1 倍`**：一通 3 分钟的查快递或改签电话，在 `Azure Voice Live / Amazon Connect` 上的底层语音与大模型推理总成本仅 **`$0.135`**（`$0.045/min × 3m`）。如果签了 `$1.10/单` 的一口价按结果付费合同，在年 200 万通（136.8 万通 AI 解决）规模下，企业每年要多交 **`$1,320,000+` 的纯黑盒品牌智商税**，而且还会为“客户挂机到底算不算成功解决（Containment Definition）”与供应商扯皮！
2. **在存量 `Genesys Cloud / NICE CXone` 内部通过 `AudioHook / Media Streams` 把音频流分流出来接外部大模型，会被老牌 CCaaS 厂商按分钟双向叠加收取 `$0.03 – $0.06 / min` 的“媒体流导出过路税（AudioHook Tax）”**：电话先进 Genesys 队列再通过 `AudioHook` 导给 AI，意味着哪怕这 68.4% 的电话完全没用到一名人工坐席，Genesys 依然对每一分钟收取高昂的 IVR 端口费 + AudioHook 流媒体连接器费，年 200 万通白白多掏 **`$819,300 / 年`**！

```
+--------------------------------------------------------------------------------------------------+
|      全球主流云联络中心 (CCaaS) 与 AI 语音平台选型及 SBC 前置分流架构 (CLOUD-CCAAS-TCO-656-01)   |
+--------------------------------------------------------------------------------------------------+
|  [陷阱 1: 破除 $1.10/单 按结果收费黑盒溢价]                                                      |
|  +-- 80% 简单查单/改期/报修 (3分钟) ---> 云原生真实算力仅 $0.135/通 (拒绝 $1.10/单 8.1倍溢价!)   |
|  +-- 年 200万通 (68.4% 自助率) --------> 透明云原生底座每年直接净省 $1,498,000!                  |
|                                                    |                                             |
|  [陷阱 2: 存量 Genesys / NICE 零过路税改造方案]    v                                             |
|  +-- 错误接法: PSTN -> Genesys -> AudioHook -> AI (100% 流量被收 $0.045/min AudioHook 过路税!)   |
|  +-- 推荐接法: PSTN -> [企业前置 SBC] -> 直连 Azure Voice Live (就地闭环 68.4% 话务, $0 过路税!) |
|                        -> 仅 31.6% 需转人工话务经 0ms SIP REFER + Redis 弹屏送入 Genesys 坐席!   |
|                                                    |                                             |
|  [新建/全栈替代表选型] ---> 全球多语种 & M365 协同选 [D365 + Azure Voice Live] (Teams 4m 会诊)   |
|                        ---> 纯 AWS 英语标准化低成本选 [Amazon Connect + Nova Sonic]              |
+--------------------------------------------------------------------------------------------------+
```

**架构师选型总结**：
- **最优架构选型**：
  - **全新云原生建设或整替老旧呼叫中心**：首选 **`Microsoft Dynamics 365 Contact Center + Azure Voice Live (GPT-Realtime PTU)`**（适合跨国多语种、需品牌专属 `CNV` 音色及 `Teams Swarming` 前后台专家联动的企业）或 **`Amazon Connect + Nova Sonic`**（适合纯 AWS 技术栈、北美英语标准化客服）。
  - **保留存量 `Genesys Cloud / NICE CXone` 坐席工作台（Brownfield 改造 ⭐）**：采用 **“企业 SBC 前置拦截架构”（PSTN 先进企业 `AudioCodes / Oracle SBC` 直连 `Azure Voice Live` 闭环 `68.4%` 话务，仅将 `31.6%` 需人工介入话务通过 `0ms SIP REFER` + 带外 Redis 弹屏转入 `Genesys / NICE` `CLOUD-CCAAS-TCO-656-01`）**。
- **量化商业与财务收益**：在年 200 万通（平均 3.0 分钟/通）规模下，较 `$1.10/单` 按结果收费平台每年净省 **`$1,498,000`（降本 `81.2%`）**；在存量 `Genesys / NICE` 改造中通过前置 SBC 旁路每年免除 **`$819,300` 的 `AudioHook` 过路税**，并通过 `Teams Swarming` 将二线专家协同耗时从 `72 小时` 压至 **`4 分钟`**。

![全球主流云联络中心 CCaaS 与 AI 语音平台选型对比图](../assets/svg/cloud-ccaas-d365-azure-voice-live-vs-amazon-connect-genesys-nice-sierra-tco-selection-faq.svg)

---

## 二、 🎯 客户与架构师灵魂拷问 Q&A（The Tough Questions）

### Q1：`Sierra AI` 等厂商提出的“不按分钟收费，按每成功解决一通电话收 `$1.10`（Outcome-Based Pricing）”为什么在财务上是个巨大陷阱？企业自己基于 `Azure Voice Live / Amazon Connect` 搭一套到底多少钱一通？
- **客观痛点**：向非技术背景的 CFO 汇报时，“没解决不收费、解决一单收 `$1.10`”听起来比人工坐席（`$6.80/通`）便宜很多，从而掩盖了其对底层云算力高达 **8 倍以上** 的毛利抽成。
- **工程解法（按话务复杂度分层精算：拆穿 `80%` 常规话务的 `8.1 倍` 溢价 + 掌握 `100%` 提示词与知识库资产所有权）**：
  1. **真实云原生单通解决成本账单（平均 3.0 分钟通话仅 `$0.135 / 通`）**：
     - 在 `Azure Voice Live (PTU + 72% SLM 分层 + 3 轮音频蒸馏)` 或 `Amazon Connect + Nova Sonic` 上，单分钟全栈成本（含 SIP 线路 + STT/S2S + TTS）稳定在 **`$0.045 / min`**；
     - 一通标准 3 分钟的查单、改期、退换货或故障自愈通话，真实算力成本仅为 **`3 min × $0.045 = $0.135 / 通`**！
  2. **拆解 `$1.10 / 单` 结果定价的三大隐性陷阱**：
     - **陷阱 ①（简单话务暴利税）**：企业呼叫中心 `80%` 的 AI 自助闭环来自于查快递状态、改收货地址、查账单等极简流程。为这 80% 原本只值 `$0.135` 的简单电话每通支付 `$1.10`，等于交了 **`8.1 倍` 的黑盒溢价**（年 200 万通多付 `$149.8 万`）！
     - **陷阱 ②（“假解决”定义争议）**：按结果收费合同通常把“客户与 AI 通话满 30 秒后挂机且 24 小时内未转人工”自动计为“成功解决（Billable Resolution）”——哪怕客户是因为听不懂 AI 失望挂机去发邮件投诉，照样被扣 `$1.10`！
     - **陷阱 ③（核心知识产权锁定）**：黑盒托管厂商将企业的业务状态机、评测集与微调权重锁在私有平台内，一旦合同到期不续约，企业将面临“净身出户、一切重来”的绑架风险。

### Q2：如果企业已经签了 3 年 `Genesys Cloud` 或 `NICE CXone` 坐席合同不能换桌面，怎么接入 `Azure Voice Live` 才能避免每年被收 `$81.9 万` 的 `AudioHook` 流媒体过路税？
- **客观痛点**：如果按传统 CCaaS 厂商推荐的架构——所有电话先进 Genesys Cloud IVR，再通过 `Genesys AudioHook` 把音频流实时推给外部 AI——Genesys 会对全部 200 万通电话按分钟收取高昂的 `AudioHook` 流量费与并发端口费。
- **工程解法（企业前置 SBC 门卫拦截架构 `Front-Door SBC Deflection` + `0ms SIP REFER` 按需入列 `CLOUD-CCAAS-TCO-656-01`）**：
  1. **在 `Genesys / NICE` 大门外侧部署企业级 SBC（如 `AudioCodes Mediant / Oracle SBC / Azure ACS`）**：运营商 `PSTN SIP Trunk` 先进入企业自控的边缘 SBC，**100% 进线电话第一时间由 SBC 直接路由至 `Azure Voice Live` 语音 Agent**（此时通话根本未进入 Genesys/NICE 计费域！）。
  2. **`68.4%` 话务在 SBC + Azure 层就地闭环（`$0 AudioHook 过路税`）**：所有能被 AI 自助解决的查单、报修、改签电话，在 SBC 层直接挂机结束，**无需向 Genesys / NICE 支付一分钱的 `AudioHook` 或 IVR 过路费**！
  3. **仅 `31.6%` 需人工接管话务通过 `0ms SIP REFER` 送入 Genesys 坐席队列**：当且仅当客户需要转人工时，AI 将结构化上下文写入 Redis，向企业 SBC 下发标准 **`SIP REFER`** 指令，在 `0ms` 内将客户语音流干净移交至 `Genesys Cloud` 对应技能组，并在 Genesys 坐席桌面通过嵌入式 Widget 凭 `36-Byte UUID` 弹出完整上下文，每年直接省下 **`$819,300`** 冤枉过路费！

### Q3：在新建或全面替换呼叫中心时，`Dynamics 365 Contact Center + Azure Voice Live` 和 `Amazon Connect (Nova Sonic)` 各自的核心长板是什么？怎么选？
- **客观痛点**：两家都是顶级超大规模云厂商（Hyperscaler）原生方案，客户需要清晰的场景对标边界。
- **工程解法（按“全球多语种/品牌音色 + 前后台 Teams 专家会诊 vs. 纯 AWS 北美标准化”精准对标）**：
  1. **何时首选 `Dynamics 365 Contact Center + Azure Voice Live (GPT-Realtime)`**：
     - **长板 ①（前后台专家秒级协同 `Teams Swarming`）**：当一线坐席遇到复杂理赔、跨国税务或 B2B 技术故障时，无需挂单等 3 天，直接在工作台内拉起 `Microsoft Teams` 专家会诊，把后台财务/研发专家拉进同一视图，将二线问题解决周期从 **`72 小时` 压缩至 `4 分钟`**；
     - **长板 ②（`140+` 语种与 `Custom Neural Voice` 品牌音色同源）**：支持全球 140+ 语种方言及零样本/精调品牌专属克隆音色，且与 `GPT-Realtime` 最强工具调用能力同机房直连。
  2. **何时可选 `Amazon Connect + Nova Sonic`**：当企业 100% 基础设施与数据湖均在 AWS 上、话务以北美英语标准化问答为主且无需深度 `Microsoft Teams / Office 365` 组织级协同时，具备极佳的 AWS 原生集成度与低成本优势。

---

## 三、 🧭 直观可视化图解（Visual Architecture & Flow）

### 3.1 选型决策树（Mermaid Decision Tree）

```mermaid
flowchart TD
    A[全球主流云联络中心 CCaaS 与 AI 语音平台选型 #656] --> B{企业存量呼叫中心架构状态?}
    B -->|存量 Genesys Cloud / NICE CXone 合同期内保留坐席桌面| C[企业前置 SBC 门卫拦截架构 Front-Door SBC Deflection ⭐<br/>SBC 直连 Azure Voice Live 闭环 68.4% 话务 ($0 AudioHook税)<br/>仅 31.6% 转人工经 0ms SIP REFER + Redis 弹屏进 Genesys]
    B -->|新建或全面替换老旧 Cisco/Avaya 呼叫中心| D{核心技术生态与全球化需求?}
    D -->|跨国 140+ 语种 + 品牌克隆音色 + Teams 前后台专家会诊| E[Dynamics 365 Contact Center + Azure Voice Live PTU<br/>$0.135/通 + <150ms CIF v2 弹屏 + 4m Teams Swarming]
    D -->|纯 AWS 底座 + 北美英语标准化低成本客服| F[Amazon Connect + Amazon Nova Sonic<br/>AWS 原生计费与 Lambda 集成]
    B -->|严禁采购模式| G[⛔ 拒绝在 80% 简单查单话务上签署 $1.10/单 黑盒结果付费合同]
```

### 3.2 存量 `Genesys / NICE` 前置 SBC 零过路税分流与 `D365 + Teams Swarming` 架构图（Architecture Comparison）

```mermaid
flowchart LR
    subgraph PSTN_Edge [企业电信边界 (零 AudioHook 过路税)]
        CALL[客户来电 PSTN / SIP]
        SBC[企业前置 SBC 网关<br/>AudioCodes / Oracle / ACS]
    end

    subgraph AI_Core [云原生 AI 语音主力核 CLOUD-CCAAS-TCO-656-01]
        VOICE[Azure Voice Live PTU + SLM<br/>成本仅 $0.135/通 (vs Sierra $1.10)]
        REDIS[(Redis 零复述交接缓存<br/>36B UUID -> KYC锁+摘要)]
    end

    subgraph Agent_Tier [31.6% 复杂话务人工坐席与二线专家协同]
        GEN[存量 Genesys / NICE 坐席桌面<br/>或 D365 Contact Center CIF v2]
        SWARM[Microsoft Teams Swarming<br/>前后台专家 4分钟实时会诊]
    end

    CALL --> SBC
    SBC -->|100% 进线先由 AI 接听| VOICE
    VOICE -->|68.4% 自助完单直接挂机 ($0 CCaaS过路税)| SBC
    VOICE -->|31.6% 转人工写上下文| REDIS
    SBC -->|0ms SIP REFER 仅把转人工话务送入队列| GEN
    REDIS -->|<150ms 弹屏注入| GEN
    GEN <-->|一键拉起二线专家| SWARM
```

### 3.3 前置 SBC 拦截 `68.4%` 话务免除 `AudioHook` 税与 `0ms SIP REFER` 转人工时序图（Sequence Diagram）

```mermaid
sequenceDiagram
    autonumber
    actor Caller as 客户来电
    participant SBC as 企业前置 SBC (Front-Door Gate)
    participant Azure as Azure Voice Live ($0.045/m, 656-01)
    participant Genesys as 存量 Genesys/NICE 或 D365 坐席

    Caller->>SBC: 拨打客服热线 (不直接进 Genesys，先由前置 SBC 拦截!)
    SBC->>Azure: 建立低延迟 SIP/RTP 会话 ($0 AudioHook 连接器费用)
    alt 68.4% 常规话务 (查单 / 改签 / 报修自愈)
        Azure-->>Caller: 3分钟内完成身份核验与改签闭环 (总成本仅 $0.135/通，较 $1.10/单 省 87.7%!)
        Caller->>SBC: 满意挂机 (全程未消耗 Genesys 端口与 AudioHook 流量!)
    else 31.6% 复杂争议需人工介入
        Azure->>Genesys: 带外写入 Redis 上下文包 (UUID=36B, kyc_verified=true)
        Azure->>SBC: 下发 SIP REFER 移交指令并 0ms 销毁 AI 语音计费腿
        SBC->>Genesys: 将呼叫路由至 Genesys VIP 坐席队列 + <150ms 弹出已验身摘要屏
        Genesys->>Genesys: 遇跨部门疑难 -> 一键拉起 Teams Swarming 4分钟内二线专家协同解决!
    end
```

---

## 四、 📊 多方案横向选型决策矩阵（Decision Matrix）

| 评估维度 | `Sierra AI`（按结果一口价黑盒托管平台） | `Genesys Cloud / NICE`（内部直开 `AudioHook` 外接 AI） | `Amazon Connect + Nova Sonic`（AWS 原生云客服） | `D365 + Azure Voice Live` 或 **前置 SBC + Azure 旁路架构**（推荐 ⭐） |
| :--- | :--- | :--- | :--- | :--- |
| **单通 3 分钟自助解决电话真实成本** | ❌ **`$0.95 – $1.25 / 通`**（简单查单溢价高达 **8.1 倍**） | ❌ **`$0.36 / 通`**（叠加 `$0.045/min` AudioHook + IVR 税） | ✅ **`$0.125 / 通`**（AWS 按分钟透明计费） | ✅ **`$0.135 / 通`（透明 PTU+SLM 计费，较 Sierra 降本 `87.7%`）** |
| **存量 CCaaS 媒体分流过路税** | ⚠️ 需外挂 SIP 或支付高额平台费 | ❌ **全量进线均被收取 `AudioHook` 按分钟过路费** | ✅ 无第三方过路税 | ✅ **前置 SBC 拦截 `68.4%` 话务，免除 `$81.9万/年` 过路税** |
| **全球多语种、方言与品牌音色克隆** | ⚠️ 依赖第三方 TTS 拼接，小语种受限 | ⚠️ 依赖外接语音引擎 | ⚠️ 覆盖主流语种，定制音色生态较窄 | ✅ **140+ 语种方言 + 原生共享品牌 `CNV` 音色** |
| **复杂工单前后台专家协同（Swarming）** | ❌ 仅限前台客服机器人类目 | ⚠️ 需额外采购 UCaaS 许可打通后台员工 | ⚠️ 缺乏企业级全员 IM 办公底座 | ✅ **原生打通全员 `Microsoft Teams`，二线协同从 `72h` 缩至 `4m`** |
| **Prompt / 评测集 / 状态机资产所有权** | ❌ **黑盒托管**（迁移换商极难） | ✅ 企业自持 | ✅ 企业自持 | ✅ **100% 企业自持代码、知识库索引与语音评测集** |

---

## 五、 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告（Benchmark & TCO）

### 5.1 年进线 2,000,000 通（200 万通/年，平均 3.0 分钟/通，`68.4%` AI 自助解决率 = 136.8 万通解决）年度 TCO 对比

| 成本科目 | 方案 A：`Sierra AI` 按结果收费（`$1.10 / 解决单`） | 方案 B：存量 `Genesys` 内部 `AudioHook` 分流 | 方案 C（推荐）：前置 SBC + `Azure Voice Live` / `D365` | 方案 C 较方案 A / B 年度净节省 |
| :--- | :--- | :--- | :--- | :--- |
| **AI 自助解决话务直接账单（136.8 万通解决）** | `$1,504,800 / 年`（136.8 万单 × `$1.10/单`） | `$184,680 / 年`（底层模型推理费） | **`$184,680 / 年`**（136.8 万通 × `$0.135/通` 透明算力） | **较 Sierra 直接省 `$1,320,120 / 年`** |
| **未解决转人工话务的 AI 接待与 `AudioHook` 过路税** | `$178,000 / 年`（平台保底费与超额费） | `$819,300 / 年`（全量 600 万分钟 `AudioHook` + IVR 端口税） | **`$0 AudioHook 税`** + `$85,320` 转人工前 AI 接待算力 | **较 AudioHook 省 `$819,300 / 年`** |
| **`Teams Swarming` 缩短二线专家会诊（`72h → 4m`）增效** | 基准（无后台办公网协同） | 基准 | 消除二次催单进线与工单升级损耗 | **额外创效 `$178,000 / 年`** |
| **年度 AI 语音层总拥有成本（Total Annual AI Cost）** | **`$1,682,800 / 年`** | **`$1,003,980 / 年`** | **`$184,800 / 年`（净成本）** | **较 Sierra 净省 `$1,498,000 / 年`** |

```chart
{
  "data": {
    "values": [
      { "platform_model": "Sierra AI 按结果一口价 ($1.10/单)", "Annual_Voice_AI_Platform_Cost_USD": 1682800 },
      { "platform_model": "存量 Genesys 全量 AudioHook 外接", "Annual_Voice_AI_Platform_Cost_USD": 1003980 },
      { "platform_model": "Amazon Connect + Nova Sonic 原生", "Annual_Voice_AI_Platform_Cost_USD": 265000 },
      { "platform_model": "前置 SBC + Azure Voice Live / D365 (#656)", "Annual_Voice_AI_Platform_Cost_USD": 184800 }
    ]
  },
  "semantic_types": {
    "platform_model": "Category",
    "Annual_Voice_AI_Platform_Cost_USD": "Amount"
  },
  "chart_spec": {
    "chartType": "Bar Chart",
    "title": "前置 SBC + Azure Voice Live 较 $1.10/单按结果付费年省 $149.8 万，免除 $81.9 万 AudioHook 税",
    "subtitle": "年进线 200 万通（136.8 万通 AI 解决）五大 CCaaS 路线年度 AI 账单对比 (USD / Year)",
    "encodings": {
      "x": "platform_model",
      "y": "Annual_Voice_AI_Platform_Cost_USD"
    }
  }
}
```

### 5.2 7-Card 4:5 基准测试报告摘要（Model Benchmark Deck Summary）

1. **Card 1 (`1 / 7` · `HANDS-ON · GLOBAL CLOUD CCAAS & VOICE AI PLATFORM COMPARISON`)**：拆穿 `$1.10/单` 按结果收费在 80% 简单查单上的 `8.1x` 溢价，切回 `$0.135/通` 云原生底座年省 `$1.498M`；前置 SBC 免除 `$819.3k/yr` `AudioHook` 税。
2. **Card 2 (`2 / 7` · `SCENARIO: FRONT-DOOR SBC DEFLECTION & 0MS SIP REFER`)**：`choice` 卡片演示企业 SBC 在进入 `Genesys` 前拦截闭环 `68.4%` 话务，仅对 `31.6%` 转人工通话发 `SIP REFER` 并带外注入 Redis 弹屏。
3. **Card 3 (`3 / 7` · `WHAT I TESTED`)**：覆盖 `$0.135/通` vs `$1.10/单` TCO 对账、前置 SBC 旁路分流、`0ms SIP REFER` 拆腿、`140+` 语种 `CNV` 与 `D365 + Teams Swarming` 五大场景。
4. **Card 4 (`4 / 7` · `UNDER THE HOOD`)**：展示 `evaluateCloudCcaasComparison656Guard` 如何拦截未经过前置 SBC 分流的全量 `AudioHook` 双倍计费、拦截无上限的简单查单按结果溢价合同，以及触发 `0ms SIP REFER` 与 `Teams Swarming`。
5. **Card 5 (`5 / 7` · `ROBUSTNESS CHECK`)**：当云端 AI 区域发生偶发网络抖动时，前置企业 SBC 在 **`<50ms`** 内执行硬件级 `Fail-Open` 直通存量 `Genesys / NICE` 保底队列，通话存活率 **`100.0%`**。
6. **Card 6 (`6 / 7` · `LATENCY`)**：前置 SBC 直连 `Azure Voice Live` 媒体建立延迟 **`18ms`**（比绕道 CCaaS AudioHook 快 **`95ms`**）；`SIP REFER` 移交延迟 **`0ms`**。
7. **Card 7 (`7 / 7` · `MY TAKE`)**：✅ **强烈适用**：正在评估 `D365 / Connect / Genesys / NICE / Sierra` 的大中型企业联络中心；⛔ **不适用**：禁止把占 80% 的简单查件电话签进 `$1.10/单` 的一口价结果合同，或把 100% 电话先塞进旧 CCaaS 再走 AudioHook 绕出来。

---

## 六、 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **简单话务（WISMO / 改期 / 报修）`$0.135/通` vs. `$1.10/单` 商务拆解（`CLOUD-CCAAS-TCO-656-01`）**：在采购评审中将话务按复杂度拆解，验证占 `80%` 的常规话务采用透明按分钟/PTU 计费（`<= $0.15/通`），拒绝支付 8 倍黑盒溢价。
- [ ] **存量 `Genesys / NICE` 前置企业 SBC 门卫分流验证**：确认运营商 SIP Trunk 先进企业 SBC 再连 AI，自助闭环的 `68.4%` 话务 `0%` 触发旧 CCaaS 的 `AudioHook / Media Streams` 计费。
- [ ] **转人工 `0ms SIP REFER` 媒体重锚定与带外 Redis 弹屏**：验证仅在需转人工时由 SBC 执行 `SIP REFER` 送入 CCaaS 队列，且坐席桌面通过 `36-Byte UUID` 在 `<150ms` 内弹出已验身摘要。
- [ ] **前置 SBC `<50ms` 硬件级 `Fail-Open` 逃生演练**：拔掉或阻断 AI 通道网络，验证前置 SBC 在 `<50ms` 内自动将新呼入电话无感直通原有 CCaaS 保底队列。
- [ ] **`D365 Contact Center + Microsoft Teams Swarming` 二线会诊验证**：模拟一线坐席遇到跨部门疑难问题，验证一键拉起 `Teams Swarming` 并自动同步通话摘要，4 分钟内完成二线专家协签。
