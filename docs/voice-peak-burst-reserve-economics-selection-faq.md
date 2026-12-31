# 企业语音高峰选型FAQ：买预留并发、临时burst，还是排队与人工回退？

> **中文** | [English](voice-peak-burst-reserve-economics-selection-faq.en.md) · 2026-12-31核验  
> 场景：电商大促、服务故障来电潮、出站活动挤占客服。官方计量/容量边界 + **synthetic**回放与预算；不拨号、不改云配置。

## 📌 ① 核心选型结论速览

**先保护客户服务，再采购真正的瓶颈。** 并发额度、每秒新建、热worker、模型额度、CRM速率与人工队列不是同一种容量。

| 需求 | 优先设计 | 不能默认成立的事 |
| --- | --- | --- |
| 少量不可预测高峰 | 有上限的临时burst + 预算告警 | 只对“超出峰值那一分钟”收费 |
| 高频且可预测高峰 | 比较预留容量、热池和峰前扩容 | 买了通话并发就有模型和工具容量 |
| 入站售后必须优先 | 入站保护，限制出站与营销活动 | 出站活动可无限占满共享池 |
| 超过AI处理上限 | 有等待预算的外部队列或人工回退 | 进入队列等于已被AI接听，回退不收费 |

本例最关键的量纲差异：**6个超额槽分钟，产生60个整通burst计费分钟**。这不是供应商实测，而是按其公开计量规则回放合成来电。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：为什么通话只在峰值上多占一分钟，却要付十分钟附加费？

Retell当前规则按**在burst模式下开通的电话整通时长**收USD0.10/分钟附加费，而不是按之后每秒是否仍超标准并发重算。[1]

合成样例：先有10通各2分钟的电话；第60秒又来6通各10分钟电话；第180秒再来4通各10分钟。标准并发10、允许burst后，最大在途16。最初10通在第120秒结束，但那6通新电话仍各有完整10分钟的burst计量。

因此整通打标量`6×10=60分钟`，附加费USD6；仅计算超额面积`6槽×1分钟=6槽分钟`得到USD0.60，**不是这项公开规则下的账单**。计量单位不同，不能混用。

### Q2：托管平台已经自动扩缩，为什么还要自己做容量设计？

平台自动扩worker，不会自动扩大其他供应商的模型、工具和人工容量。

Pipecat Cloud文档说明一实例同时一活跃会话；更大compute profile不增加单实例会话数。`max-agents`为硬上限，热实例有费用，突发自动缓冲并非任意瞬时高峰保证。[2] 因而“扩大实例”与“提高每实例并发”不是同一个动作。

LiveKit Cloud分别管理媒体、Agent、模型连接和LLM速率/token等限制。其Nova-3 multilingual仍计入Nova-3共享额度；另一个计费行不代表另一个独立容量池。[3] Azure GPT-Live也有独立的订阅并发会话限制，不能由后台文本模型TPM反推。[4]

### Q3：排队与人工回退，哪个更适合保住大促售后？

先写客户等待合同，再看实现与完整费用。Retell当前入站溢出文档描述短暂等待、约40秒后按已配置fallback处理；它是平台行为说明，**不是本企业承诺的接听SLA**。回退不收Agent费不代表电话免费，某些电话计费可在Agent记录结束后继续。[1][5]

Vapi并发按subscription共享，legacy组织边界另有说明；不要给每个organization重复算一份共享额度。[6] 它的Twilio队列指南是一个需要企业维护队列与状态的集成方案，不应写成Vapi所有接入都内置无限等待。[7]

销售活动应服从入站保护。Retell支持预留入站容量；其Dialer/batch还有不使用burst的专门规则，不能用普通出站行为推断全部活动模式。[1]

## 🧭 ③ 决策、参考架构与时序

[离线来电回放与预算工作台](../site/service-design/peak-burst-workbench.html) · [官方Azure图标参考架构SVG](../site/service-design/peak-burst-architecture.zh-CN.svg)。Azure图不代表Retell/Vapi的内部架构或已部署系统。

```mermaid
flowchart TD
  A["企业语音高峰"] --> B{"高峰可预测且经常发生？"}
  B -- 是 --> C["报价预留并发与热池，峰前验证"]
  B -- 否 --> D["评估有上限burst与整通附加费"]
  C --> E{"模型、工具、媒体和人工也够？"}
  D --> E
  E -- 否 --> F["限流、排队、已批准回拨或人工"]
  E -- 是 --> G["准入预留，再创建客户会话"]
  F --> H["客户等待合同、回退费用和效果验收"]
  G --> H
```

```mermaid
flowchart LR
  I["入站售后"] --> P["入站保护与公平调度"]
  O["出站活动 / Web"] --> P
  P --> Q["有等待预算的队列"]
  Q --> A["语音平台 / 框架运行时"]
  A --> M["模型会话与推理配额"]
  A --> B["CRM / RAG / 业务工具容量"]
  Q --> H["已批准人工 / 文本 / 回拨"]
  subgraph Control["控制平面"]
    C["通话、启动速率、热worker与模型额度"]
    F["全通话计费、burst预算与回退账单"]
    V["发布、健康检查与旧会话drain"]
  end
  C -.限制.-> P
  F -.约束.-> A
  V -.管理.-> A
```

图中是逻辑组件，不是仿制厂商图标。

```mermaid
sequenceDiagram
  participant U as 客户
  participant Q as 接入与队列
  participant C as 容量控制
  participant A as AI运行时
  participant H as 人工回退
  U->>Q: 新来电
  Q->>C: 查询并预留全路径容量
  alt 已具备容量和预算
    C-->>Q: 当前准入及计费类别
    Q->>A: 创建会话
    A-->>U: 可听业务接待
  else 仍在允许等待预算内
    Q-->>U: 等待状态与可用替代路径
  else 等待预算到期
    Q->>H: 按许可转人工
    H-->>U: 人工接待
    Note over Q,H: 继续对齐电话时长与费用，不仅看Agent结束事件
  end
```

## 📊 ④ 平台与策略横向选型矩阵

| 维度 | LiveKit Agents/Cloud | Pipecat/Cloud | Vapi/Retell商业平台 | 外部排队/人工 |
| --- | --- | --- | --- | --- |
| 首音/有效答案延迟 | 未测，区分热启动与实际业务答复 | 未测，冷启动不当固定SLA | 未测，排队/模型/工具都计入 | 未测，需看等待及真正接听 |
| 音色自然度 | 由具体模型/voice验收 | 同左 | 同左，不由burst开关决定 | 人工或已批准播音另验 |
| 话术可控性 | 应用负责发布与业务门 | 应用/处理器负责 | 平台设置不能替代企业审批 | 等待话术和人工流程明确 |
| 工具调用体验 | worker与模型/工具分别限流 | 一实例一会话仍需工具容量 | 额度共享范围与活动模式核验 | 上下文和业务状态交接 |
| 每分钟成本 | 运行/媒体/模型等分项 | 活跃与热实例分项 | 整通附加、并发与电话等分项 | 排队电话、人工与回退费用 |
| 运维难度 | 配额与部署drain责任 | 镜像、热池、启动与额度 | 合同/套餐/限额与出口管理 | 多系统队列、身份与账务对齐 |

LiveKit当前文档区分免费生产冷启动、付费生产常暖及所有计划的非生产部署归零；发布时旧实例有drain窗口。[8] **生产热池结论不能直接套到staging**，新版本健康也不证明旧长会话已经排空。

## 🧪 ⑤ 每万分钟TCO、突发回放与7-Card

可复现回放接受20次合成来电，合计120分钟。仅10槽且不burst时拒绝6通；10标准槽+burst允许全部，16预留槽也全部接受。预算模型拒绝把“拒接后更便宜”当等服务比较，也拒绝不足以承接同一峰值的预留方案。

月账单另假设：10,000客户连接分钟，基础完整变动预算USD0.08/分钟、共同固定USD300；额外6槽按**假设**USD40/槽/月计USD240。仅burst附加USD0.10/分钟取自公开资料。[1]

| 每月合成高峰波次数 | 整通burst分钟 | 临时burst总预算USD | 预留总预算USD |
| --- | ---: | ---: | ---: |
| 10 | 600 | 1,160 | 1,340 |
| 20 | 1,200 | 1,220 | 1,340 |
| 40 | 2,400 | 1,340 | 1,340 |
| 80 | 4,800 | 1,580 | 1,340 |

`预留费用 / burst分钟附加费 = 240 / 0.10 = 2,400打标分钟/月`。这是**本假设**的交点，预留单价不是Retell或Vapi报价；不同套餐、峰值形状、人工回退与热池费用会改变结果。月分钟已包含这些波次，不再重复添加样例基本费用。

本地模型**不模拟**队列、弃呼、CPS、供应商资源预留、冷启动或推理延迟。回放“接受”只是即时槽位模型里的接受，不代表客户已被真实服务。

[回放模型](../experiments/voice-service-design/peak-burst.mjs) · [封存JSON](../experiments/voice-service-design/peak-burst.report.json) · [中文7-Card](../site/service-design/peak-burst-cards.zh-CN.html) · [English](../site/service-design/peak-burst-cards.html)。

## 🛠️ ⑥ 售前设计与上线验收Checklist

- [ ] 用秒级到达与时长分布描述高峰，不仅给月分钟。
- [ ] 并发、启动速率、worker、模型、工具、人工逐层列owner。
- [ ] 入站客服不被出站活动占满，活动模式例外已核验。
- [ ] 计费标记按整通还是按超额区间，写进报价附件。
- [ ] 不将拒接、弃呼或回退缺失计成成本优势。
- [ ] 预留容量与可用热worker分别证明，模型额度同步验证。
- [ ] 明确客户最长等待与回拨许可，不假设无限队列。
- [ ] fallback真实可达且有当前人员/语种容量。
- [ ] 真实电话账单覆盖Agent结束后的回退通话。
- [ ] 在代表性突发与发布drain期间验收首音、有效答复和业务完成。

### 来源、时效与每日能力观察

1. [Retell并发、入站保护、burst及整通计量](https://docs.retellai.com/deploy/concurrency)。
2. [Pipecat Cloud实例、热池与硬上限](https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling)。
3. [LiveKit配额范围与模型计量](https://docs.livekit.io/deploy/admin/quotas-and-limits.md)。
4. [Azure OpenAI/GPT-Live配额](https://learn.microsoft.com/en-us/azure/foundry/openai/quotas-limits)。
5. [Retell入站回退与电话计费](https://docs.retellai.com/deploy/inbound-call.md)。
6. [Vapi subscription并发](https://docs.vapi.ai/calls/call-concurrency.md)。
7. [Vapi + Twilio队列集成](https://docs.vapi.ai/calls/call-queue-management.md)。
8. [LiveKit生产/非生产部署与drain](https://docs.livekit.io/deploy/agents/managing-deployments/)。

**本轮能力观察**：当前公开文档已清晰区分Retell的入站保护、整通burst标记与回退账单，以及LiveKit不同部署类型的热启动边界。它们改变售前报价和验收清单，但文档可见不等于今日新发布，自动扩缩也不是实测SLA。

> **2026-12-31核验。** 公开职责与计量证据高；租户实际额度、冷启动、端到端延迟和完整合同价格未验证。采购前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)及各平台条款。AI辅助编写，须人工评审。
