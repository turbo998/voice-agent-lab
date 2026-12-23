# 企业会议同传术语选型FAQ：识别对了、翻译对了、读对了，是三张不同验收单

> **中文** | [English](meeting-terminology-release-acceptance-selection-faq.en.md) · 2026-12-24核验。官方文档与本地发布门控；**synthetic**样例，不是语音模型正确率测试。

## 📌 ① 核心选型结论速览

**产品发布会、跨国培训与技术售前会议，应把术语当作有版本的业务资产，不是临时塞进prompt的一串词。** 发布包应绑定源→目标语言、模型/路径版本、识别提示、翻译术语及目标发音验收。

原生同传可优先验证交互与自然度，但不能假定它接受其他文本翻译API的词典。级联可独立调整识别、翻译与TTS，代价是更多组件、修订管理与延迟接缝。关键产品/金额/否定语义无法稳定通过时，选择字幕确认或人工同传接管，不用流畅语音掩盖语义错误。

本地三个合成样例中，一通过、一失败、一待验，发布仍**HOLD**；不会把未听评的发音当作通过。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：给识别加品牌词表，是不是翻译和发音就都对了？

不是。Azure phrase list是运行时识别偏置，让词更可能被认出，不是强制替换或翻译保证；当前文档列出Voice Live等适用路径，但仍需核验具体接口、语言和版本。[1] Custom Speech可用于语音翻译的识别定制，不因此变成目标翻译词典。[4]

Custom Translator的phrase dictionary、dynamic dictionary及neural dictionary各有对应机制；phrase dictionary对大小写/标点敏感，不恰当替换还可能损害整句翻译。[2] 这些文档**不证明Live Interpreter或Gemini Live自动支持同一词典**。目标TTS也需要另外听评品牌名、缩写和数字读法。

### Q2：把所有部门的缩写塞进一个大词表，总比漏词好？

不一定。多义词依赖会议上下文，识别偏置过强可能把普通词误识别成品牌。官方建议只加入预计出现的词，长列表可能影响质量和时延。[1]

按会议/产品/语对维护小而相关的词表，覆盖同音词、否定、大小写变化、词形与自然句子。术语命中只是局部指标；还要由双语审阅者判断整句语义、数字单位和修订是否及时。不要靠搜索目标字符串就宣布翻译正确。

### Q3：上周en→zh测过，今天zh→en和新音色还需要重测吗？

需要。翻译方向不对称，目标音色改变也可能改变发音。发布批准绑定**术语版本 + 语言方向 + 路径版本 + 明确测试集合**；任何一项变化，旧结果不能自动背书。

本地门控拒绝旧版本、其他语对/路径、重复case及不明确状态；缺少计划case保留pending。它只验证证据契约，**不自动判断语音/翻译质量**。真实评审标签必须来自对应音频与独立审阅。

## 🧭 ③ 决策、参考架构与时序

```mermaid
flowchart TD
  A["企业会议含关键术语"] --> B{"目标原生同传API明确支持所需定制？"}
  B -- 已证实 --> C["按语对实测原生路径"]
  B -- 未证实 --> D["级联识别 / 翻译词典 / TTS分段定制"]
  C --> E{"三段证据完整且语义通过？"}
  D --> E
  E -- 否 --> F["HOLD；字幕确认或人工接管"]
  E -- 是 --> G["按精确版本放量，保留回退"]
```

```mermaid
flowchart LR
  M["会前术语负责人"] --> R["术语发布包与批准记录"]
  S["会议音频"] --> A["识别：phrase list / Custom Speech"]
  R --> A
  A --> T["翻译：受支持的定制路径"]
  R --> T
  T --> V["TTS：目标发音与听评"]
  R --> V
  V --> L["听众语音与字幕"]
  A --> E["分段证据 / 修订关系 / 发布门控"]
  T --> E
  V --> E
  E --> H["独立双语审阅与人工同传回退"]
```

以上为逻辑职责框，不冒充供应商产品图标。术语审批与配置发布属于控制面；音频、文字及译音属于数据面。

```mermaid
sequenceDiagram
  participant B as 术语负责人
  participant P as 发布服务
  participant V as 同传路径
  participant R as 双语审阅者
  B->>P: 提交版本、语对与计划case
  P->>V: 固定配置回放获准测试音频
  V-->>R: 源转写、译文与实际译音
  R->>P: 分别标记pass/fail/pending
  alt 全部必需证据通过
    P-->>B: 批准此版本与此路径
  else 失败或缺测
    P-->>B: HOLD及明确待办，不沿用旧批准
  end
```

## 📊 ④ 多方案横向矩阵

| 维度 | 原生实时同传 | 级联定制路径 | 人机协同 |
| --- | --- | --- | --- |
| 首音/同传滞后 | 未测，区分首音与完整语义 | 未测，分段重叠不能直接加P95 | 测人工接管及译义滞后 |
| 自然度 | 目标语种/音色听评 | 可独立选TTS，另验术语发音 | 以可懂度与语义为主 |
| 话术/术语控制 | 仅采用具体API已支持的配置 | 识别、翻译词典、TTS分别控制 | 人工可处理多义与现场纠正 |
| 工具/修订体验 | 导出源/译音证据和修订 | 维护段ID、修订及取消传播 | 明确人工floor优先权 |
| 每分钟成本 | 模型、音频、平台、分发 | 识别+目标翻译+TTS+审阅 | 自动底座+译员/审阅成本 |
| 运维难度 | 接缝少，定制能力不能外推 | 接缝多，逐段归因较清晰 | 排班、切换、音频路由更复杂 |

Azure标准Speech Translation与Live Interpreter是不同能力配置；多目标语种和流式中间修订有特定计费含义。[3] **不把标准API示例价当当前报价，也不把“两目标”说明外推为任何模型的统一上限。**

## 🧪 ⑤ 并发、每万源分钟TCO与7-Card

**synthetic未打包级联预算**：10,000源分钟×USD0.02=$200；两个目标语种的翻译按假设归一化USD0.015/目标分钟=$300；假设译音时长为每目标源时长60%，共12,000合成分钟×USD0.025=$300；本期术语审阅8小时×$60=$480；固定分摊$200。合计**USD1,480 / 每万源分钟**。

这是解释成本结构的假设，不是Azure标准翻译套餐，也不把字符/token真实收费强行固定成分钟价。目标语速、语言长度、静音、流式中间结果与重试都会改变费用；分发、听众连接、录制、电话、译员待命、税费及实施未计。源分钟、目标输出分钟和听众分钟必须分开。

20个同时会议源、两个目标语种，对应40个逻辑目标输出通道；不等于40个底层API连接，具体看批量/扇出实现。会前测试、会中流量和会后修订不要争抢同一预算；字幕与音频故障分别演练。

[本地发布门控](../experiments/voice-economics/terminology.mjs) · [封存结果](../experiments/voice-economics/terminology.report.json) · [中文7-Card](../site/economics/terminology-cards.zh-CN.html) · [English](../site/economics/terminology-cards.html)。

本地三个case的标签均为合成输入。真实术语准确率、译音质量与时延保持`null/not_measured`，不构造供应商排行。

## 🛠️ ⑥ 售前设计与上线验收Checklist

- [ ] 指定术语语义负责人及每个源→目标方向。
- [ ] 核验准确API/模型版本是否支持所需定制，不跨产品推断。
- [ ] 分离识别偏置、翻译词典与目标TTS发音。
- [ ] 测同音、多义、否定、数字单位、大小写和自然句。
- [ ] 独立双语听评整句语义，不只匹配术语字符串。
- [ ] 计划case、缺测、失败、重复及旧证据均明确处理。
- [ ] 新词表/模型/音色/语对变化触发对应重验。
- [ ] 保留源/译文修订关系，旧译音不能继续误播。
- [ ] 人工接管、字幕确认和回退配置可执行。
- [ ] 分开源分钟、目标分钟、听众分钟和审阅/实施成本。

### 来源、时效与每日能力观察

1. [Phrase list运行时能力、适用路径与质量权衡](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/improve-accuracy-phrase-list)。
2. [Custom Translator词典类型与限制](https://learn.microsoft.com/en-us/azure/ai-services/translator/custom-translator/concepts/dictionaries)。
3. [Speech Translation与Live Interpreter边界](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation)。
4. [Custom Speech用途与模型生命周期](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/custom-speech-overview)。

**本轮能力观察**：12月17日更新的phrase-list文档把Voice Live、实时和部分转写路径列在同一运行时特性说明中；这提示应重查当前支持，而不是沿用旧的固定“词数上限”与旧功能印象。[1] 文档更新不等于功能于当天首次发布；本轮未验证具体租户或语言的完整适配。

> **2026-12-24核验。** 官方机制与限制证据高，具体语对/接口组合及真实效果未验证；采购前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)和产品条款。AI辅助编写，术语和发布批准须人工负责。
