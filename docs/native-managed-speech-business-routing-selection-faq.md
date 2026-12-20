# 原生语音、托管语音API与双工委派选型：接口一体化，不代表模型路线相同

> **中文** | [English](native-managed-speech-business-routing-selection-faq.en.md) · 2026-12-21核验。AI辅助架构研究；没有供应商模型实测。公开价与合成负载分开，未测延迟/质量保留null。

## 📌 ① 核心选型结论速览

**先区分三个概念：原生语音模型、托管级联接口、双工语音+后端委派。**

| 路线 | 本质 | 优先验证的企业需求 |
| --- | --- | --- |
| 原生语音模型，如GPT-Realtime | 模型直接处理音频、推理与工具，并生成语音 | 自然客户对话、打断、多语种交流 |
| 托管统一语音API，如Voice Live的文本LLM组合 | 平台统一管理识别、文本模型与合成，模型仍可能是级联 | 企业音色、定制识别、减少组件集成 |
| 双工语音+独立后端，如GPT-Live | 语音持续交互，复杂任务委派后端 | 长工具/RAG任务、复用现有Agent工作流 |

Azure Voice Live模型表明确把`gpt-4.1`等列为Azure STT→文本模型→Azure TTS，而`gpt-realtime`系列有原生音频路径。[1] **“一个API”不能证明“一个原生语音模型”。** 同一个产品内也应按实际模型与输出音色计费/验收。

当前能力核验：GPT-Live-1.2官方页面列出视频输入与独立后端计费；Gemini Live 1与Duplex 1的API、语言优化、恢复和待机能力不同。[3–6] 这些是核验到的当前文档，不是本项目已实现或测得的能力。

## 🎯 ② 客户与架构师Q&A

### Q1：金融/医疗必须级联，普通客服必须原生吗？

不是按行业一刀切。按**交互片段与业务动作**拆分：自由解释可原生；必须审阅的法律/风险文案用锁定文本再合成；工具写入由企业权限和确认层决定。级联让中间文本可检查，但不能保证识别、事实、授权或听到的内容100%正确。

混合切换需保留会话意图、语种、当前版本和客户确认。不能让两个语音路径同时输出，或把切换前的旧工具结果播成最新事实。转人工另有上下文与媒体回执，参阅[交接FAQ](contact-center-context-receipt-selection-faq.md)。

### Q2：双工委派能解决慢RAG“冷场”吗？

能提供架构上的解耦机会，但不保证外部API变快。语音端可先说“正在查询”，后端继续取事实；安抚首音与最终事实答案必须分别计时。后端需维护任务状态、取消语义和权限，不能因语音被打断就假定业务事务已取消。

OpenAI文档区分client与Responses delegation，应用仍运行自己的工具并检查权限。[3][4] Gemini Duplex支持异步工具，但不能据此假定与GPT-Live具有完全相同的独立后端架构。[6] 所选框架也要实际支持该型号/API。

### Q3：选regional/datazone就一定所有数据留在资源地区吗？

不能这样承诺。Azure官方地区文档明确Voice Live的识别、合成与LLM推理有不同处理范围，可能离开资源地区。[2] 分别核对LLM、STT、TTS、Avatar、录音、工具后端和日志；模型名称带datazone也不自动约束其余组件。

对于持续音视频，还需考虑旁观者与屏幕敏感信息。Gemini Duplex官方提示不用于always-on应用，优化语言与恢复限制也须核对。[6] 不能把实验性双工演示直接替换全球客服生产路径。

## 🧭 ③ 决策树、混合架构与业务时序

```mermaid
flowchart TD
  A["企业语音应用"] --> B{"是否必须审定逐字文案？"}
  B -- 是 --> C["受控文本 + TTS"]
  B -- 否 --> D{"是否复用独立后端复杂工作流？"}
  D -- 是 --> E["验证双工语音 + 委派后端"]
  D -- 否 --> F["验证原生语音模型"]
  C --> G["相同业务权限、版本、确认与审计"]
  E --> G
  F --> G
  G --> H["逐组件核对数据范围、计费、模型与框架支持"]
```

```mermaid
flowchart LR
  U["浏览器 / App / 电话"] <--> V["唯一活跃语音输出"]
  V <--> N["原生语音"]
  V <--> C["受控 STT+文本LLM+TTS"]
  V <--> D["双工语音 / 委派"]
  N --> B["企业业务控制：身份、权限、版本、确认"]
  C --> B
  D --> B
  B --> T["CRM / RAG / 独立Agent后端"]
  B --> H["人工交接与上下文回执"]
  B --> A["分组件数据范围、成本与审计"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant V as 语音层
  participant B as 业务后端
  U->>V: 查询订单并改变收货安排
  V-->>U: 正在核对可选安排
  V->>B: 当前版本、只读查询
  U->>V: 打断，更正日期
  V->>B: 使旧回答计划失效；核对任务状态
  B->>V: 当前事实与可选方案
  V-->>U: 解释结果，请求确认
  U->>B: 通过受控确认渠道同意
  B->>B: 权限与幂等验证后执行
```

## 📊 ④ 横向选型矩阵

| 维度 | GPT-Realtime / Gemini Live等原生路线 | Voice Live托管文本模型组合 | GPT-Live委派 / Gemini Duplex候选 |
| --- | --- | --- | --- |
| 首字/最终答案 | 未测，分别采集 | 未测，组件与整链分别采集 | 未测；安抚不能替代最终答案计时 |
| 音色自然度 | 模型与音色盲评 | Azure语音配置与语言盲评 | 双工交互与语言限制实际评测 |
| 话术控制 | 不用prompt保证逐字声明 | 显式文本便于审阅 | 需要审定输出时仍走受控路径 |
| 工具体验 | 模型工具+企业权限层 | 文本模型工具+企业状态 | 委派/异步任务需取消与状态核对 |
| 每分钟成本 | 音频/token及通道 | 所选tier、STT/TTS、定制额外项 | 会话时长+后端/思考+工具+通道 |
| 运维难度 | 会话、工具、质量治理 | 平台减集成，不减业务责任 | 多层状态、恢复与数据边界更复杂 |
| 适用条件 | 自然对话与工具需求匹配 | Microsoft语音定制与集成要求 | 复杂慢工作流/持续多模态，须核对限制 |

Gemini Live 1稳定型号支持多模态与工具；Duplex 1在v1beta，优化英语、无voice replication和跨会话恢复。[5][6] 两者不能只因“Live”同名而交换使用。

## 🧪 ⑤ 每万分钟、并发与7-Card

同一个**合成**会话负载：10,000活跃分钟，20%开视频，不含待机。

| 会话费口径 | 官方单位价 | 合成会话费 |
| --- | --- | ---: |
| GPT-Live-1.2 | 音频$0.05/min；视频$0.07/min | `8,000×0.05+2,000×0.07=$540` |
| Gemini Duplex 1 | 音频$0.09/min；音视频$0.105/min | `8,000×0.09+2,000×0.105=$930` |

这是**会话费比较，不是完整TCO或能力排名**。GPT-Live后端另计；Gemini思考token/搜索另计。[4][6] Gemini待机价标为coming soon，不能当已可用省钱手段。AzureVoiceLive按具体模型tier与音频/text用量报价，不能套用上述会话费。

规划用**合成**公共预算：后端$0.015/min、平台/观测$0.02/min、固定$300、人工3,000分钟×$0.50；加会话费得到$2,690/$3,080。公共预算只是占位假设，实际后端/思考工作量不同，签约时必须替换。未报价的授权、迁移、税费和重复通道另列。

并发按活跃会话与独立后端任务分开规划；例如50活跃语音、每会话平均1.2在途任务=60平均任务（synthetic）。语音会话配额不能保证工具池容量；慢API需限流与明确超时出口。

[封存报告](../experiments/voice-application-selection/native.report.json) · [中文7-Card](../site/native-selection-cards.zh-CN.html) · [English](../site/native-selection-cards.html)。卡片仅将公开价格用于合成负载，延迟为合成调度预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 写清实际模型、语音输入/输出和托管组件，不以统一API冒充原生模型。
- [ ] 按交互片段路由，审定声明、工具权限与客户确认独立门控。
- [ ] 仅一个语音输出活跃；打断与切路使旧回答失效。
- [ ] 分别量测安抚首音、事实答案和最终业务状态。
- [ ] 委派任务取消、超时、结果未知与幂等均有明确状态。
- [ ] 型号/API/框架插件逐项验证，不替换为同名“Live”。
- [ ] 分别核对LLM、识别、合成、视频、日志与业务后端数据范围。
- [ ] 视频/音频旁观者、屏幕隐私、品牌声音和录音同意明确。
- [ ] 公开会话费不当全栈价；待机/preview/coming soon不当已上线能力。
- [ ] 用客户语种、噪声、长会话和真实工具负载PoC后给最终推荐。

### 官方来源

1. [Azure Voice Live模型与计费](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live)。
2. [Azure Speech/Voice Live处理地区](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions?tabs=voice-live)。
3. [OpenAI语音路线比较](https://developers.openai.com/api/docs/guides/voice-agents)。
4. [GPT-Live-1.2能力与单位价](https://developers.openai.com/api/docs/models/gpt-live-1.2)。
5. [Gemini Live 1](https://aistudio.google.com/docs/models/gemini-live-1)。
6. [Gemini Duplex 1能力与单位价](https://aistudio.google.com/docs/models/gemini-live-duplex-1)。

> 2026-12-21核验。官方范围/公开价有来源，性能、完整客户成本与数据合规未验证。Azure采购前复核 [Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与当期产品条款。
