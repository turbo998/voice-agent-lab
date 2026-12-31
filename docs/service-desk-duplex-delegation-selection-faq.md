# 企业服务台选型FAQ：GPT-Live、Gemini Live、Realtime与受控级联，怎样让对话和业务都可靠？

> **中文** | [English](service-desk-duplex-delegation-selection-faq.en.md) · 2026-12-31核验  
> 适用：查单、IT服务台、售后支持与坐席助手。官方能力/公开会话单价 + **synthetic**预算；没有模型调用、音频实测或供应商排名。

## 📌 ① 核心选型结论速览

**“对话能不停”与“事情办得对”是两项独立采购要求。** 全双工模型可以在后台查询时继续听、说；但停止发声不会自动撤销订单变更，后台任务完成也不证明客户听到了结果。

| 客户最在意什么 | 优先评估 | 必须保留什么 |
| --- | --- | --- |
| 客户随时补充、打断、纠正，已有文本Agent | GPT-Live的独立后台委派；Azure与OpenAI端点分别核验 | 应用持有权限、确认、任务版本与业务记录 |
| 英语视觉协作、交叠讨论与主动反馈 | Gemini Live Duplex 1 | 核验beta状态、语种、慢工具与当前适配器限制 |
| 多语种、有步骤的服务工作流 | Gemini Live 1或符合准入的Realtime模型 | 用本企业语种与工具流程验收，不照搬英语演示 |
| 审定话术必须逐字播放 | STT → 业务工作流 → 审定文本/录音 → TTS或播放器 | 在生成与播放之间设置确定性发布门，不仅靠提示词 |

**不是所有原生语音模型都具有相同编排形态。** OpenAI官方把GPT-Live、Realtime和级联分成三种架构；GPT-Live把对话和后台分开，Realtime把语音、推理与工具放在同一会话中，级联让中间文本可检查。[1] 不要只用“原生vs级联”两栏掩盖这个差异。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：客户边听边更正地址，全双工是不是就自动解决了？

它改善的是**交互机会**，不是订单事务。应用仍需把“别说了”“改成周四”“取消修改”分成不同业务意图。

GPT-Live官方明确：打断语音时后台工作可以继续，应用决定完成或取消；client delegation需要应用自己维护转写和任务上下文，委派事件本身不带完整任务文本。[2] Azure的GPT-Live指南也强调应用负责权限、确认、持久任务状态与最终记录。[6]

推荐：查单可继续完成但丢弃过期结果；更改订单前核对当前草稿版本、客户确认和授权。已提交的更改进入查询/补偿流程，不能把“停播”显示成“已撤销”。这是业务设计建议，不是平台自动提供的保证。

### Q2：后台查CRM要20秒，只要不断说“正在查询”就算低延迟吗？

**不算。** 分别记录第一句安抚、第一条有用答复、完整业务答复与业务落库时刻。OpenAI评估指南要求测量有用的可听答复，并将安抚与真正答案分开。[1]

Google对Duplex 1提示：较慢的客户端工具可能造成重复安抚或过早声称结果；建议工具保持较短，实际业务仍核对工具事件和状态，打断不自动终止活跃工具。[5] 文档中的约15–20秒是**产品使用提示，不是本研究测出的SLA或安全时限**。

慢任务应提供可取消的进度、明确的等待预算、继续办理或人工接管路径。后台已超时但结果未知时，先查业务记录，不因模型换了一句话就重试写操作。

### Q3：选了LiveKit或Pipecat，就能立即使用模型公告中的全部能力吗？

**不能。能力矩阵至少写到“模型 + API端点 + SDK/插件版本 + 运行方式”。**

2026-12-31读取的LiveKit GPT-Live页仍列1/1.1，说明该插件不支持图像/视频，也不支持把GPT-Live作为只出文本、另接TTS的实时混合模式。[7] OpenAI直连接口的GPT-Live-1.2模型页则明确支持视频输入。[3] 这是不同集成表面的支持范围，不应写成某一方“根本没有视频”。

Pipecat当前OpenAILiveLLMService文档以1.1为例，支持托管Responses委派或自有BackendLLMWorker；客户端委派按队列串行处理，文档也说明后台可说文本会被Live模型按自身方式转述。[8] 因而，接入成功不证明1.2视频可用、工具并行行为相同或审定句子逐字不变。

## 🧭 ③ 选型决策树、参考架构与时序

[离线预算与选型工作台](../site/service-design/service-desk-workbench.html) · [官方Azure图标参考架构SVG](../site/service-design/service-desk-architecture.zh-CN.svg)。图示只是一种Azure参考选项，不表示与所有候选平台对等或已有部署。

```mermaid
flowchart TD
  A["企业服务台目标"] --> B{"某些句子必须逐字播出？"}
  B -- 是 --> C["受控文本或审定录音播放路径"]
  B -- 否 --> D{"对话交叠和随时更正是核心体验？"}
  D -- 是 --> E["全双工前台 + 独立业务后台"]
  D -- 否 --> F["Realtime一体会话或常规级联"]
  E --> G{"主要是英语视觉协作？"}
  G -- 是 --> H["比较GPT-Live直连与Gemini Duplex的实际支持"]
  G -- 否 --> I["按语种验证GPT-Live / Gemini Live 1等"]
  C --> J["共同验收：权限、当前任务、真实播放和业务收据"]
  F --> J
  H --> J
  I --> J
```

```mermaid
flowchart LR
  subgraph Data["数据平面：三种可选语音路径"]
    U["Web / App / 电话客户"] --> L["全双工前台"]
    L <--> B["独立文本Agent / 业务工作流"]
    U --> R["Realtime语音推理工具会话"]
    U --> S["STT"]
    S --> T["业务工作流与审定文本"]
    T --> P["受控TTS / 录音播放器"]
  end
  B --> G["企业业务网关"]
  R --> G
  T --> G
  G --> CRM["CRM / 订单 / RAG"]
  subgraph Control["控制平面：企业负责"]
    A["身份、操作授权与客户确认"]
    V["任务版本、预算、取消与人工路由"]
    O["发布、审计、计量与验收"]
  end
  A -.约束.-> G
  V -.约束.-> B
  O -.观测.-> P
  O -.观测.-> L
```

方框表示逻辑组件，不是仿制厂商服务图标。受控播放可作为特定业务步骤的独立路径，不能因此声称任一原生模型支持会话内无缝换TTS。

```mermaid
sequenceDiagram
  participant U as 客户
  participant V as 语音前台
  participant B as 企业任务后台
  participant C as CRM
  U->>V: 查询并修改配送安排
  V->>B: 当前上下文与任务草稿v1
  B->>C: 只读查询
  V-->>U: 正在查询，可继续补充
  U->>V: 不，改成周四
  V->>B: 保存更正，草稿变为v2
  C-->>B: 查询结果
  B->>B: 验证结果适用于v2并取得确认
  B->>C: 按当前授权提交v2
  C-->>B: 权威业务结果
  B-->>V: 已核对结果与允许播报内容
  V-->>U: 可听业务确认
  Note over B,V: 业务成功、结果提交、实际播放分别留证
```

## 📊 ④ 多方案横向选型矩阵

| 维度 | GPT-Live独立后台 | Gemini Live / Duplex | Realtime一体会话 | 受控级联 |
| --- | --- | --- | --- | --- |
| 首个有用答复延迟 | 未测；分别计委派、后台、播放 | 未测；型号/模式分开 | 未测；推理与工具一起观测 | 未测；检查中间文本及播放门 |
| 音色自然度 | 目标语种/设备听评 | Live 1多语种与Duplex英语优化不能混用 | 按具体模型/voice听评 | 按实际TTS或录音听评 |
| 话术可控性 | 结果可转述，不承诺逐字 | 不能把自然说话等同审定播放 | 提示约束不等于确定性门控 | 审定文本/录音有最明确发布点 |
| 工具调用体验 | 前后台职责分开，应用管权限和任务 | 型号、thinking与异步支持分别核验 | 同会话工具工作流，仍需业务网关 | 应用显式编排STT/LLM/TTS及业务 |
| 每分钟成本 | 会话时长 + 后台/工具 + 运行等 | Duplex会话时长 + thinking/工具等 | 以实际计量和完整报价计算 | 各组件按其真实计量累计 |
| 运维难度 | 两个模型上下文、任务与播放观测 | 另验beta、语种、会话与集成边界 | 会话管理与业务状态仍需维护 | 组件较多，发布与替换边界更清楚 |

Google目前建议严格多步工具流程及广泛多语种优先评估Live 1；Duplex 1面向交叠协作，处于v1beta并优化英语。[4][5] 这不是通用效果排名，也不能替代企业语言测试集。

## 🧪 ⑤ 并发、每万分钟TCO与7-Card

**公开报价与假设必须分开。** 2026-12-31，OpenAI直连GPT-Live-1.2音频活跃会话为USD0.05/分钟；Google直连Gemini Live Duplex 1为USD0.09/分钟，后台分别另计。[3][4] Azure未收集报价，完整TCO保留`null`，不挪用OpenAI直连价格。

合成业务量：2,000次联系，每次5分钟，即10,000连接分钟；每次2项后台任务。**共同预算假设**：运行USD0.015/连接分钟、后台USD0.02/任务、8小时运维×USD80/小时、固定USD200。级联语音USD0.03/连接分钟也完全是假设，不能当Azure Speech、Deepgram或ElevenLabs报价。

| 合成预算USD | OpenAI直连Live | Google直连Duplex | 受控级联假设 |
| --- | ---: | ---: | ---: |
| 语音会话/合成语音组件 | 500 | 900 | 300 |
| 后台任务 | 80 | 80 | 80 |
| 运行 | 150 | 150 | 150 |
| 保留运维 + 固定 | 840 | 840 | 840 |
| 总计/本例一万连接分钟 | **1,570** | **1,970** | **1,370** |

**这不是等效果供应商竞价。** 后台任务预算只是统一占位，既未使用供应商真实token量，也未证明任务完成率相同。实施、电话、录音、支持、税和人工处理等未报价项目应另列，不能以本表签约。

若每项任务额外、非重叠地等20秒，增加1,333.33连接分钟；OpenAI路径示例总预算变为USD1,656.67。此时“本批总成本”和“归一化每一万连接分钟成本”不同，报告同时保存两个分母。等待已与交谈重叠时不能重复添加。

容量用平均关系作初筛：`平均在途会话 = 每小时到达 × 平均连接分钟 / 60`。假设高峰150次/小时、25%槽位余量，无额外等待需`ceil(12.5/0.75)=17`槽；每任务多等20秒变19槽。**这不是P95容量或排队SLA**；模型并发、后台速率、人工容量与到达突发还须各自压测。

[模型与测试](../experiments/voice-service-design/service-desk.mjs) · [封存JSON](../experiments/voice-service-design/service-desk.report.json) · [中文7-Card](../site/service-design/service-desk-cards.zh-CN.html) · [English cards](../site/service-design/service-desk-cards.html)。

7-Card沿用[统一视觉规范](https://github.com/turbo998/benchmark-harness-engineering/blob/main/docs/research/visual-report-card-format.md)，复用仓库已支持`null`的卡片渲染器。因为没有模型评测，不伪造置信度、概率条或延迟条；第5卡展示预算敏感度，第6卡明确缺测，不能作为模型benchmark。

## 🛠️ ⑥ 售前设计与上线验收Checklist

- [ ] 用可交付业务结果定义PoC，不以“聊得像人”代替任务成功。
- [ ] 分开验收持续倾听、让出发言、业务取消与业务补偿。
- [ ] 原生模型、独立后台、框架适配器和云端部署逐层核验。
- [ ] 客户更正能更新当前任务，旧结果不能覆盖新意图。
- [ ] 订单变更等写操作先授权、再确认、后对账。
- [ ] 审定话术走可审计播放门，不承诺提示词实现100%逐字控制。
- [ ] 第一安抚、有效答案、播放与落库分别计时。
- [ ] 同语种、口音、噪声、工具和并发重复听测，缺测保留null。
- [ ] 会话、后台、运行、人力和附加费逐项对齐真实计量。
- [ ] 报价与beta/区域/生命周期/支持合同经人工复核后再选型。

### 来源、时效与每日能力观察

1. [OpenAI三种语音架构及评估口径](https://developers.openai.com/api/docs/guides/voice-agents.md)。
2. [GPT-Live委派、应用责任与上下文](https://developers.openai.com/api/docs/guides/live-delegation.md)。
3. [GPT-Live-1.2模型与直连会话定价](https://developers.openai.com/api/docs/models/gpt-live-1.2.md)。
4. [Gemini Live Duplex 1模型、计量与限制](https://aistudio.google.com/docs/models/gemini-live-duplex-1)。
5. [Google全双工选型、慢工具提示与限制](https://aistudio.google.com/docs/live-api/duplex)。
6. [Microsoft Learn：Azure GPT-Live](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/gpt-live)。
7. [LiveKit GPT-Live集成支持矩阵](https://docs.livekit.io/agents/models/realtime/gpt-live/)。
8. [Pipecat OpenAI Live服务与后台worker](https://docs.pipecat.ai/api-reference/server/services/s2s/openai-live)。
9. [OpenAI 2026-12-18模型公告](https://openai.com/index/introducing-gpt-live-1-2/) · [Google 2026-12-16模型公告](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/)。

**本轮能力观察**：12月的全双工音视频与独立后台能力值得企业服务台PoC，但公告支持、云端支持和框架支持并不同步。以上是当晚核验的近期能力，不冒充12月31日刚发布的新闻或热度榜。

> **核验日期2026-12-31。** 官方文档职责与公开计量：高可信；客户租户准入、合同、语言效果与真实时延：未验证。Azure相关采购前复核[官方定价计算器](https://azure.microsoft.com/pricing/calculator/)。AI辅助编写，架构和采购结论须人工评审。
