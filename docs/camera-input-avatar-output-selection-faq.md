# 多模态导购怎么选：让AI看见商品，与让客户看见数字人，是两项能力

> **中文** | [English](camera-input-avatar-output-selection-faq.en.md) · 2026-12-23核验。负载为 **synthetic**，组件价来自指定公开页面；不是客户报价、真实相机实验或模型benchmark。没有采集画面、调用推理或验证跨供应商集成。

## 📌 ① 核心选型结论速览

**摄像头是输入，数字人是输出。** 不需要同时购买，也不能共用一个“视频费”或一个用户权限开关。

| 客户任务 | 合理的第一步 | 不必强加的能力 |
| --- | --- | --- |
| 问库存、订单或产品参数 | 语音+商品卡片+业务查询 | 摄像头与数字人都未必需要 |
| “请看我手里这个标签” | 客户主动提供图片/短时视觉输入 | 不必生成数字人 |
| 展厅需要屏幕导购形象 | 合格语音/文本路径+数字人输出 | 不必打开客户摄像头 |
| 同时看商品并用数字人讲解 | 两条视觉方向分别验收与计费 | 不把一个插件名当完整互通证明 |

原生实时语音、级联和混合都可以参与这些架构；先明确数据方向与业务价值，再选精确模型、API和渲染层。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：屏幕上有数字人，就说明它能看懂客户拿的商品吗？

不是。Azure文本转语音Avatar把文本变成说话人的音视频；Voice Live提供同步Avatar输出路径。[3] 数字人“会动嘴”不证明语音模型收到过商品图片，更不证明识别正确。

反过来，Gemini Live Duplex 1文档描述连续音视频输入，输出为音频和转录，不是自动生成数字人视频。[1] GPT Realtime 2.1文档说明图像输入单独计费；具体会话图像输入应按实际API配置，不能由此推导任意视频帧率或视频理解SLA。[2]

### Q2：客户想看数字人，但不想打开摄像头，方案还能成立吗？

可以设计为**语音输入+数字人输出**。不把相机许可作为观看数字人的条件；用商品卡和业务查询继续服务，也不伪称“我已经看见了你的设备”。

相机采集同意、商品/屏幕数据用途、数字人肖像授权、品牌声音和外部处理者条款分别审查。需要核对商品时先问“一张主动提供的图片够不够”；不要默认always-on，也不要因为模型支持视频就长期拍摄旁观者。[1]

### Q3：Native视频费是不是已经包含数字人？LITE/FULL又怎么选？

不是。指定Gemini模型的音频+视频会话价用于其输入处理与语音交互，不是外部Avatar渲染费。LiveAvatar的LITE提供视频渲染/流式层，自己的STT、LLM、TTS和平台另付；FULL默认管理对话组件，使用自带LLM时还有相应外部账单。[4]

因此，不能在FULL已含默认能力上机械叠加一份独立原生语音价，也不能把LITE每分钟credits当完整语音Agent单价。**以下账本只算公开组件单位，不证明Gemini Live Duplex 1与当前LiveAvatar connector/API组合已经互通。** “支持Gemini”不是所有Gemini型号/API都合格。

### 当日能力雷达

本轮值得更新选型清单的是：GPT Realtime 2.1的图像单位、Gemini Live Duplex 1的1 FPS输入/音频输出、Voice Live的Avatar输出，以及独立Avatar的LITE/FULL计费责任都不同。[1]–[4] 这是12月23日核验，不声称这些能力当天发布，也不沿用厂商演示延迟作实测。

## 🧭 ③ 决策树、双向视觉架构与交互时序

```mermaid
flowchart TD
  A["零售 / 展厅语音助手"] --> B{"业务是否真的需要看商品或屏幕？"}
  B -- 否 --> V["不请求客户相机"]
  B -- 是 --> C["按需图片或短时视觉；独立取得授权"]
  V --> D{"是否需要屏幕导购形象？"}
  C --> D
  D -- 否 --> E["音频回答 + 商品卡片"]
  D -- 是 --> F["合格声音/文本 → Avatar输出"]
  E --> G["业务事实、权限与报价独立核验"]
  F --> G
```

```mermaid
flowchart LR
  subgraph IN["输入侧：客户愿意给AI看什么"]
    U["客户语音"] --> A["语音/多模态编排"]
    C["明确授权的图片 / 短时相机"] --> M["图像/视频能力已核验的模型"]
    M --> A
  end
  A --> B["CRM / 商品目录 / 获批事实与报价"]
  B --> R["当前可发布回答"]
  subgraph OUT["输出侧：客户通过什么接收"]
    R --> T["语音 + 商品卡"]
    R --> V["独立合格Avatar渲染层"]
    V --> D["屏幕音视频"]
  end
  P["相机同意、数据边界、肖像/声音权利"] -. "分别审核" .-> IN
  P -. "不是同一份许可" .-> OUT
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant C as 客户界面
  participant A as 语音/视觉Agent
  participant B as 商品系统
  participant V as Avatar输出
  U->>C: 仅同意语音；选择看数字人
  C->>A: 语音请求，无客户相机输入
  A->>B: 授权查询产品
  B-->>A: 当前可用参数/价格
  A->>V: 当前获准回答，独立渲染
  V-->>U: 语音讲解与屏幕形象
  U->>C: 后续主动选择分享商品标签
  C->>A: 当前获准图片/视觉请求
  A-->>U: 核对识别候选，不把图片当业务授权
```

图中文字框是应用职责，不是替代产品图标。当前帧、撤回与跨会话控制复用[视觉证据工作台](visual-voice-support-evidence-selection-faq.md)；本篇只补输入/输出能力与计费层，不重复实现其帧授权逻辑，实际型号/API以当前官方文档为准。

## 📊 ④ 同层比较前，先分清采购哪一层

| 维度 | GPT Realtime 2.1图像+语音 | Gemini Live Duplex 1 | Speech/Voice Live Avatar | 独立LiveAvatar LITE |
| --- | --- | --- | --- | --- |
| 能力方向 | 语音会话中的图像输入 | 连续音视频输入、音频/转录输出 | 数字人音视频输出 | 外部语音Agent的视频输出层 |
| 首音/首帧 | 本次未测 | 本次未测 | 输出首帧/同步未测 | 精确Agent/插件组合未测 |
| 自然度 | 精确声音/语言下听测 | 文档优化英语；其他语言须验证 | 声音、形象和停顿分别验收 | 跨服务韵律/唇音同步须验证 |
| 话术可控性 | 识别候选与业务事实分开 | 视频理解不批准业务动作 | 只呈现获准回答，不产生商品事实 | 确认输出内容与业务版本一致 |
| 工具/集成 | 按具体API与部署 | 不把旧Live API配置直接搬来 | 非“打开Avatar就打开视觉理解” | connector泛名不证明新模型/API可用 |
| 成本 | 图像、音频、缓存等实际单位 | 会话时间+thinking等 | Avatar及声音包含项另核 | 计划费、credits、overage；语音另计 |
| 运维 | 视觉来源、语音与工具证据 | 输入、会话生命周期和同意 | 输出连接、关闭与渲染观测 | 两侧取消、连接、账单与权限 |

这些是不同层的职责说明，不是把输入模型和输出服务排出“谁更好”。1 FPS输入特征也不是快速动作识别或OCR准确率承诺。

## 🧪 ⑤ 每万语音分钟：输入美元、输出credits与完整TCO分开

同一个计费月的合成负载：10,000已计费语音分钟；需要视觉时有2,000输入视频分钟，按指定模型文档1 FPS规划为**120,000帧**，实际采集帧数仍为0；另有4,000个**独立计量的Avatar计费分钟**。两种视频时长可以重叠，也可以相互独立，不能相加当成一种视频总时长。

指定Gemini模型当前公开会话组件价为音频$0.09/min、音频+视频$0.105/min。因此，输入相机从0到2,000分钟，语音会话组件由$900变为**$930**；**$30不是数字人输出费用**，thinking与其他费用仍未知。[1]

LiveAvatar公开LITE为1 credit/min。以Essential公示计划$99、1,100基础credits、overage $0.095/credit估算，4,000 credits在**已明确允许overage的假设**下为`99+(4000-1100)×0.095=$374.50`。像厂商示例一样不计10个bonus credits；本地计算器不会真的启用账户overage。[4]

| 架构情景 | 预算相机帧 | Avatar credits | 已知组件累计估算 |
| --- | --- | --- | --- |
| 纯语音，无Avatar计划 | 0 | 0 | $900 |
| 看商品，不出数字人 | 120,000 | 0 | $930 |
| 出数字人，不开相机 | 0 | 4,000 | $1,274.50 |
| 同时看商品并出数字人 | 120,000 | 4,000 | $1,304.50 |

这些只是**两个指定公开组件账本的计划算术**，不证明可互通，也不是完整模型费用或项目报价。LiveAvatar overage按$100增量开票，实际余额、取整、税、其他平台、媒体、运维与thinking均需对账，所以`actualInvoiceUsd`与`completeTcoUsd`均为`null`。

若不开overage，Essential基础额度不足4,000 credits，本例有2,900个未覆盖，不能把$99说成能交付全部服务。反之，已经买了计划即使用量为0也有月费，不能等同没有订阅。月度credits覆盖也不证明瞬时可启动会话数、余额或并发已经合格。[4]

电话通话若需视觉协同，应提供由客户主动使用的合格App/网页，不能假装电话通道自动带相机。验收同时覆盖商品识别、事实查询、实际回答、Avatar首帧和同步；1/10/40会话的效果与延迟均未测。

[中文7-Card](../site/multimodal-directions-selection-cards.zh-CN.html) · [English](../site/multimodal-directions-selection-cards.html) · [封存四象限输入与预算](../experiments/voice-application-selection/multimodal-directions.report.json)。

复算：`node --test experiments/voice-application-selection/multimodal-directions.test.mjs`；生成数据：`node experiments/voice-application-selection/multimodal-directions-reports.mjs`。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 用具体客户任务决定是否需要视觉输入、数字人输出或两者。
- [ ] 不要求“看Avatar”必须允许客户相机。
- [ ] 精确核对模型、API、语言、voice、Avatar模式与connector，不用品牌泛名代替。
- [ ] 不从图片输入支持推导帧率、视频理解SLA或准确率。
- [ ] 拒绝always-on惯性；说明目的、旁观者、停止与保留责任。
- [ ] 图像识别候选由客户/目录核对，不提升身份或业务写入权限。
- [ ] 输入视频、图像请求、Avatar计费分钟、credits和语音费用分别计量。
- [ ] 分清LITE/FULL包含项，不重复加已包含的默认语音能力。
- [ ] 计划月费、bonus、overage授权/增量开票与实际余额分别核对。
- [ ] 技术互通、数据边界、权利、体验和完整报价都通过后再承诺上线。

### 来源、时效与边界

1. [Gemini Live Duplex 1能力、输入/输出与价格](https://aistudio.google.com/docs/models/gemini-live-duplex-1)。
2. [Azure GPT Realtime 2.1与图像单独计费](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/realtime-2)及[会话图像输入](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio#conversation-flow)。
3. [Voice Live Avatar输出与photo-avatar说明](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to#azure-text-to-speech-avatar)。
4. [LiveAvatar LITE/FULL、计划、credits与开票边界](https://docs.liveavatar.com/docs/faq/credits.md)。

> **2026-12-23核验；中等置信：公开能力/组件价有来源，但实际互通、客户资格、最终合同与性能未验证。** 承诺前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)和指定供应商的当前条款。AI辅助研究，需架构、品牌、隐私、运营与采购评审。
