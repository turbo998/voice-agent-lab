# 实时语音编排平台选型：先统一责任与计费单位，才能比较每分钟价格

> **中文** | [English](voice-platform-quote-normalization-selection-faq.en.md) · 核验日期：2026-12-21。AI 辅助研究，面向 Cloud & AI Solution Architect。公开价是页面快照；工作负载与预算为 synthetic，未进行供应商性能或 SLA 实测。

## 📌 ① 核心选型结论速览

**LiveKit Agents、Pipecat、ACS、Twilio、Retell/Vapi 不在同一产品层。** LiveKit Agents/Pipecat 是可编程框架，分别可配托管运行；ACS 是有范围限制的通信控制服务；Twilio ConversationRelay 托管语音识别/合成、由企业实现业务响应；Retell/Vapi 更托管通话与 Agent 配置。[1–6]

先列出谁负责接入、语音模型、业务状态、工具权限、人工交接、录音与故障恢复，再报价。强定制、多模型切换、跨渠道共享状态优先评估自建框架；团队小、主要电话业务、交付速度重要则验证托管；现有企业系统与数据边界决定最后选择，不能只看平台单价。

**当前变化核验**：Retell 页面列出 $0.055/min Voice Infra，Vapi 列出 $0.05/min hosting；这都不是完整成本。[4][5] LiveKit 当前 Ship 月费与 included session minutes 可改变 10,000 分钟的增量费用。[6] ACS 退役/Teams 范围和 Vapi GPT-Live 暖转限制必须先作为适用性门控，不能靠折扣补偿。[3][7]

## 🎯 ② 客户与架构师 Q&A

### Q1：开源框架一定比托管平台便宜吗？

不一定。开源软件没有框架授权费，不代表媒体、推理、运维与值班免费。团队为跨提供商故障定位、扩缩容和数据治理花的时间可能比分钟费更贵。自建的价值通常是业务状态可控、供应商可替换、证据可审计；需用真实负载和工程工时验证经济性。

LiveKit Cloud、Pipecat Cloud 可减少运行维护，但不自动解决 CRM 幂等、权限或合规审阅。托管平台同样不能替企业决定“退款已批准”。用统一验收用例测打断后旧工具结果、慢 API 安抚、队列失败与上下文转人工。

### Q2：供应商的“99.9% SLA”或“300ms延迟”能直接写客户方案吗？

先核对 SLA 适用产品、套餐、地域、排除项、计量窗口及补偿；支持工单响应 SLA 与通话可用性 SLA 不是同一概念。Vapi 当前页面区分套餐、response SLA 与 uptime SLA。[5] 不能把其企业套餐描述外推到免费或 usage-only 档。

语音响应从客户实际结束说话到可听语音计时，单列判停、模型首音频、业务工具和播放缓冲。端到端 P95 不能相加各组件 P95 得出；也不能用一个最佳演示值代替多语种噪声场景。本文没有供应商延迟数据，保留未测。

### Q3：怎样做一张不会漏算的企业报价表？

把 AI连接分钟、识别音频分钟、合成音频/字符、输入/输出 token、电话多腿分钟、录音分钟、坐席辅助分钟和月费分开。原生语音不再重复加独立 STT/TTS，除非实际上另开旁路；级联则应计入真实组件，不能重复买同一能力。

问清等待/静音是否计费、转人工后哪些费用停止、最低月费、并发附加费和地区费率。Retell 页面说明静音/等待继续计费，转人工后 AI费停止但电话费继续。[4] 这不是所有平台统一规则，需逐项问合同。

## 🧭 ③ 决策树、责任架构与报价时序

```mermaid
flowchart TD
  A["企业语音项目"] --> B{"主要要求跨渠道/跨模型定制？"}
  B -- 是 --> C["LiveKit Agents / Pipecat + 选择运行环境"]
  B -- 否 --> D{"团队优先快速上线电话业务？"}
  D -- 是 --> E["验证 Retell / Vapi 托管"]
  D -- 否 --> F["通信服务 + 自建业务编排；如 Twilio Relay"]
  C --> G["相同模型、语种、通道、负载与验收案例"]
  E --> G
  F --> G
  G --> H["核对支持范围、权限、暖转、SLA和完整成本"]
```

```mermaid
flowchart LR
  U["浏览器 / App / 电话"] --> M["媒体接入与连接：选定服务商"]
  M --> O["编排框架或托管 Agent：判停/打断"]
  O --> N["原生语音或 STT+LLM+TTS"]
  O --> B["企业业务控制：状态、身份、权限、幂等"]
  B --> S["CRM / RAG / 人工坐席"]
  M --> R["录音与媒体计量"]
  N --> T["模型/音频/token计量"]
  B --> A["业务审计与成本账本"]
  R --> A
  T --> A
```

```mermaid
sequenceDiagram
  participant SA as 架构师
  participant V as 平台供应商
  participant B as 业务与采购
  SA->>V: 同一通道/模型/负载与关键验收场景
  V->>SA: 支持范围、计费单位、套餐与SLA
  SA->>SA: 剔除不支持路径，分开平台与第三方费
  SA->>B: 分项TCO与未报价项
  B->>SA: 合同、数据与运行责任确认
  SA->>V: 进行客户PoC，回填实测P50/P95与质量
```

## 📊 ④ 横向选型矩阵

| 维度 | LiveKit Agents | Pipecat | ACS | Twilio ConversationRelay | Retell / Vapi |
| --- | --- | --- | --- | --- | --- |
| 主要层级 | Agent/媒体生态，可托管 | Python pipeline，可选托管 | 通信控制，须核对当前范围 | 托管 STT/TTS，企业业务响应 | 托管语音 Agent 平台 |
| 首字延迟 | 未测 | 未测 | 未测 | 未测 | 未测 |
| 音色自然度 | 所选模型/TTS盲评 | 同左 | 语音配置盲评 | 所选提供商/音色盲评 | 所选模型与音色盲评 |
| 话术控制 | 可显式文本门控 | 可显式文本门控 | 应用文本/控制操作 | 应用返回文本 | 验证实际受控路径 |
| 工具体验 | 企业管理状态与权限 | 企业管理状态与权限 | 企业实现业务状态 | 企业实现LLM/工具逻辑 | 接入较快，权限与幂等仍归企业 |
| 人工交接 | 验证接入与上下文服务 | 验证通话提供方/流程 | 限定场景与平台事件 | 选用受支持电话流程 | 模型/电话提供方限制逐项核对 |
| 分钟成本 | 运行、媒体、模型、观测 | 托管/自建计算、媒体、模型 | 实际适用合同报价 | Relay、电话、业务LLM等 | 平台 + 模型/音色 + 电话 + 套餐 |
| 运维难度 | 工程责任多，可控 | pipeline工程责任多 | 范围与业务集成约束 | 应用逻辑与电话边界 | 托管运行，但业务/数据责任仍在 |

不要把“框架 handoff”与人工电话 warm transfer混为一谈。具体实证方法参阅[上下文回执 FAQ](contact-center-context-receipt-selection-faq.md)。

## 🧪 ⑤ 每万分钟 TCO、并发与 7-Card

公开组件价格快照，下表**不是完整TCO，也不是可比的最终报价**：

| 组件与条件 | 公开价 | 合成10,000分钟对应小计 | 未包含或须另核对 |
| --- | ---: | ---: | --- |
| Retell Voice Infra | $0.055/min | $550 | LLM/语音、电话、功能、并发与支持等 |
| Vapi usage-only hosting | $0.05/min | $500 | STT/LLM/TTS、电话、套餐等 |
| LiveKit Ship agent sessions | $50/mo，5,000分钟included，超量$0.01/min | $100（月费+5,000超量） | 媒体/电话、模型、录音、观测等 |

included allowance是该计费项的额度，不是全栈免费。[6] Retell infra与Vapi hosting的能力范围不同，不能直接说“某平台便宜5美分”。Twilio和Pipecat保留待报价，不猜套餐或地区单价。

完整TCO用本轮统一**合成**级联样例：模型/语音 $0.06/min、通道 $0.015/min、运行/观测 $0.02/min、固定 $300、转人工3,000分钟×$0.50；`10,000×0.095+300+1,500=$2,750`。这是用于分项复算的预算，不绑定任一平台。原生/混合改用对应实际单位，包含额外旁路时单列。

峰值需求50并发不等于套餐已提供50：公开页面的 included/starting/maximum不同；核对已批准会话数、扩容速率、号码/CPS、备用区域及超额策略。平均到达率×平均时长仅给均值，不能保证突发。

[封存报告](../experiments/voice-application-selection/platform.report.json) · [中文7-Card](../site/platform-selection-cards.zh-CN.html) · [English](../site/platform-selection-cards.html)。卡片将公开组件费、合成TCO与未测延迟分开；不填虚构供应商评分。

## 🛠️ ⑥ 售前与上线验收 Checklist

- [ ] 明确各层责任与实际支持路径，ACS退役范围/Vapi模型暖转限制先门控。
- [ ] 固定同一模型、音色、语种、通道与负载，不用不同套餐拼排行榜。
- [ ] 组件价、included额度、最低月费、第三方与附加项分别列账。
- [ ] 核对静音、等待、多腿、转人工与旁路辅助的实际计费起止点。
- [ ] 将支持响应SLA、产品可用性与模型质量目标分开写。
- [ ] 验证已批准并发、突发扩容、区域与降级，不以页面最大值承诺。
- [ ] 测打断、慢API、重复工具回调、身份失效和上下文回执失败。
- [ ] 高风险写操作由企业权限和幂等层放行，不靠prompt。
- [ ] 录音同意、保留/删除、数据驻留与分包方经法务确认。
- [ ] 未报价和未实测项保留pending/null，客户PoC之后再给最终推荐。

### 官方来源

1. [LiveKit Agents](https://docs.livekit.io/agents/)。
2. [Pipecat 生态](https://docs.pipecat.ai/overview/introduction)。
3. [ACS Call Automation](https://learn.microsoft.com/azure/communication-services/concepts/call-automation/call-automation)。
4. [Retell pricing](https://www.retellai.com/pricing)。
5. [Vapi pricing](https://vapi.ai/pricing)。
6. [LiveKit pricing（可读条款表）](https://livekit.com/pricing.md)。
7. [Vapi assistant-based warm transfer](https://docs.vapi.ai/calls/assistant-based-warm-transfer)。
8. [Twilio ConversationRelay](https://www.twilio.com/docs/voice/conversationrelay)。

> 2026-12-20/21核验。官方组件价格/范围较高置信度，客户完整报价、性能与SLA未验证。Azure采购前复核 [Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与服务条款。
