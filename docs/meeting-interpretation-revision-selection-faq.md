# 跨国会议同传与纪要选型：实时译音可以流式，业务决议必须复核

> **中文** | [English](meeting-interpretation-revision-selection-faq.en.md) · 核验日期：2026-12-20。AI 辅助架构研究；没有真实会议、客户信息或供应商实测。金额计算的单位价格来自官方页面，工作负载与时间预算标为 synthetic。

## 📌 ① 核心选型结论速览

**把“帮大家听懂”与“替公司做决定”分成两条链路。** 同传服务负责实时译音/字幕，纪要服务读取稳定源片段，生成带引用的草稿，由主持人和负责人确认后发布。语音模型的最终转写也不等于业务上的最终授权。

低风险团队交流可优先验证 Azure Speech Live Interpreter 或专用 Gemini Live Translate；合同谈判、财务数字与关键否定词应增加术语表、源音频引用和人工核对。要精确控制播报文本，选择显式转写→翻译→TTS 的级联；自然同传和可审阅纪要并用，是混合架构而不是单模型包办。

**当前能力核验**：Microsoft Learn 的 Live Interpreter 文档近期更新，支持开放范围语言识别、预置/获批 personal voice，并给出 LLM-based 配置。[1][2] Google 的 `gemini-4-live-translate` 页面标明 December 2026 更新，专用实时语音翻译，不支持 function calling、structured outputs 或图像输入。[3] 不把官方“under two seconds”描述当成本项目已测的首字音频延迟。

## 🎯 ② 客户与架构师 Q&A

### Q1：会议有三种语言、几十个听众，要开几十个模型会话吗？

不必按听众数一对一生成相同译音。可以按目标语言生成一路，再由媒体分发给订阅该语言的听众；这需要企业自己管理语言频道、播放权限和媒体扇出。不能把此应用拓扑当作任何提供商已经支持的“共享单次计费”。

Azure 标准 Speech translation 文档说明两目标语言与超过两目标时的服务/费用差异；不能把标准 API 规则直接外推给所有 Live Interpreter 配置。[2] 专用 Gemini 翻译按每会话配置目标语言，[4] 多目标应验证独立会话及重复输入计费。字幕、译音和纪要分别计量，避免以“会议分钟”代替所有音频分钟。

### Q2：说话人说“续约……不，是不要续约”，已经播出去的内容怎么办？

临时字幕带 `segment_id + revision + provisional/final`，新版本替换旧版本；已播出的声音无法撤回，必要时明确播报更正。金额、日期、否定词触发源片段核对，不能为了低延迟把半句话直接写成行动项。

纪要保存版本、源时间范围、原文与目标译文。`owner` 不明确就留空；“讨论过”与“已批准”分开。正式写回项目系统前，主持人确认结论，执行人确认职责。不要通过翻译模型调用付款、续约或工单关闭工具。

### Q3：怎样比较同传延迟、质量和成本，才不容易被演示误导？

分别测源话语到字幕、到可听译音、到稳定源片段、到经审阅纪要的时间；“首次 token”不是“第一段可听译音”。同传还要看落后说话人的时长、长期漂移、打断/换语种恢复和术语错误率。数字、姓名、否定词单列，不用一个平均 BLEU 或自然度分数遮盖关键错译。

语音克隆需要明确授权，不默认保留与会者声纹。现场噪声、多人重叠和长会话才是企业场景；先用同一测试集再比较，不用不同供应商宣传数字拼排行榜。

## 🧭 ③ 决策树、双链路架构与交互时序

```mermaid
flowchart TD
  A["跨国会议需求"] --> B{"主要是实时理解，还是可执行决议？"}
  B -- 实时理解 --> C["专用同传：按目标语言输出"]
  B -- 业务决议 --> D["稳定源转写 + 引用 + 人工批准"]
  C --> E{"需要逐字审阅译文或高风险术语？"}
  E -- 是 --> F["显式级联：转写、翻译、TTS"]
  E -- 否 --> G["验证自然同传与字幕更正体验"]
  F --> D
  G --> D
```

```mermaid
flowchart LR
  M["会议音频 / 麦克风轨"] --> I["同传路径：Azure Live Interpreter 或 Gemini Translate"]
  I --> L["按目标语种分发译音与临时字幕"]
  M --> S["独立稳定源转写与版本存储"]
  S --> N["纪要草稿：结论 / 决策 / 负责人 / 截止日"]
  N --> R["主持人及行动项负责人复核"]
  R --> W["批准后写回业务系统"]
  L --> C["字幕更正提示；不能直接授权写回"]
  S --> E["录音同意 / 最小权限 / 留存与删除"]
```

```mermaid
sequenceDiagram
  participant P as 说话人
  participant I as 同传服务
  participant S as 源片段与修订服务
  participant N as 纪要服务
  participant H as 主持人
  P->>I: 续约……不，暂时不要续约
  I-->>P: 实时译音；必要时补充更正
  P->>S: 稳定源片段及更正
  S->>N: 当前版本，不续约直到法务审核
  N->>H: 有引用的待确认决议
  H->>N: 确认结论并指定负责人
  N->>N: 批准后发布，保留版本链
```

## 📊 ④ 横向选型矩阵

| 维度 | Azure Live Interpreter | Gemini 4 Live Translate | 显式 STT→翻译→TTS |
| --- | --- | --- | --- |
| 首字/译音延迟 | 未实测，需按地域和语种采集 | 官方有延迟描述，本项目未实测 | 未实测；可分段量测每阶段 |
| 音色自然度 | 预置与获批 personal voice；需盲评 | 默认 instant voice replication 或预置音色；需授权和盲评 | 所选 TTS 决定；可固定企业音色 |
| 话术可控性 | 译音与稳定源证据分开 | 专用翻译，不是工具执行 Agent | 显式文本便于术语替换与审阅，不保证翻译无误 |
| 工具调用 | 纪要/业务控制独立实现 | 文档明确不支持 function calling | 独立业务 Agent 与权限层 |
| 每分钟成本 | 按所选资源/功能报价，不沿用文档示例 | 按实际输入/输出音频 token；官方价可复算 | STT一次 + 每目标翻译/TTS + 媒体分发 |
| 运维难度 | 资源、地区、语种和权限核对 | 会话生命周期与多目标扇出要管理 | 组件多，但证据与故障定位更明确 |

LiveKit 的 Gemini 接入列表与 Google 原生 API 型号范围不完全相同。[5] **“框架支持 Gemini Live”不能证明框架已支持专用 Translate 模型。** 固定模型 ID、API、SDK/plugin 版本后再验证。

## 🧪 ⑤ 每万分钟、并发与 7-Card

Google 官方价：输入 $3.50/百万音频 token、输出 $21/百万音频 token，页面给出音频 25 token/秒。[3] 对**合成**的 10,000 分钟源音频、三个目标语言、每目标输出同为 10,000 分钟：

`输入 = 10,000×60×25×3÷1,000,000×3.50 = $157.50`；  
`输出 = 10,000×60×25×3÷1,000,000×21 = $945.00`；合计 **$1,102.50，仅音频模型费**。

输入按三个独立会话重复计费是假设；输出时长与源时长相等也是假设。真实口译可更长/更短。此数不含分发、转写、纪要、存储、税费和审阅。Azure 与级联不填未核实费率，分别用 `实际输入分钟×语音费率 + 每目标字符/合成量×费率` 计算报价。

若同时 20 场会议，每场三个独立目标会话，则目标翻译会话需求为 **60（synthetic）**，不是 20；旁路转写/纪要服务另算。听众数量影响媒体连接与带宽，不应直接增加相同译音生成份数。60 是需求，不是已批准配额或实测承载。

[封存工作负载与 7-Card 数据](../experiments/voice-application-selection/interpretation.report.json) · [中文 7-Card](../site/interpretation-selection-cards.zh-CN.html) · [English 7-Card](../site/interpretation-selection-cards.html)。卡片含待执行用例与合成串并行预算，缺失质量/鲁棒性结果为 `pending`，不是零。

## 🛠️ ⑥ 售前与上线验收 Checklist

- [ ] 签字确认语种、地区、模型 ID、API 与框架插件的实际兼容范围。
- [ ] 明确录音、字幕、声音复刻、第三方处理与留存/删除同意。
- [ ] 临时字幕与稳定源片段分开，否定词/金额更正有可追踪版本。
- [ ] 译音不直接调用业务工具；纪要有源引用和人工发布流程。
- [ ] 人名、数字、专业术语、重叠发言和口音分别评测。
- [ ] 测量可听译音及其落后时长，而不只展示 token latency。
- [ ] 按长会话上限、断连、换语种和重订阅验证恢复，避免重复译音。
- [ ] 按目标语言生成、按听众分发的拓扑实际跑通，不假定共享计费。
- [ ] 成本区分输入/输出音频分钟、字幕字符、纪要 token 和媒体连接。
- [ ] 待确认的行动项不可自动填写负责人、批准状态或业务承诺。

### 官方来源

1. [Azure Live Interpreter 使用指南](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-use-live-interpreter)。
2. [Azure Speech translation 概览](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation)。
3. [Gemini 4 Live Translate 型号、能力与价格](https://aistudio.google.com/docs/models/gemini-4-live-translate)。
4. [Gemini Live translation](https://aistudio.google.com/docs/live-api/live-translate)。
5. [LiveKit Gemini 模型与插件](https://docs.livekit.io/agents/models/realtime/gemini/)。

> 以上均于 2026-12-20 核验；官方能力/单位价格较高置信度，客户性能与容量未测。Azure 定价及地区可变化，采购前核对 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与当前服务条款。
