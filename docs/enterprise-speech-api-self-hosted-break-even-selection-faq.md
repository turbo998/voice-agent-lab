# 企业语音自托管怎么选：先算峰值和许可，再算每分钟是否便宜

> **中文** | [English](enterprise-speech-api-self-hosted-break-even-selection-faq.en.md) · 2026-12-23核验。本文未运行GPU或供应商推理；费用、单节点容量均为 **synthetic**。不是模型benchmark或法律意见。

## 📌 ① 核心选型结论速览

**语音API买的是受支持服务，自托管买的是权重、算力与自己承担的生产责任。** 先确认许可、语言/品牌音色与服务能力，再比较在同一个峰值和可用性条件下的成本。

| 候选路线 | 实际提供什么 | 先补什么 |
| --- | --- | --- |
| Azure Speech等托管STT/TTS | 语音识别/合成服务组件 | 当前报价、区域、音色资格和端到端验收 |
| Deepgram Nova/Flux + ElevenLabs TTS等组合 | 识别/轮次能力与声音服务的组合 | 精确模型版本、两侧计费、打断与故障边界 |
| Whisper + CosyVoice类自营级联 | STT模型与TTS模型，不含整套客服服务 | 流式服务、GPU池、值守、权限、声音素材与许可 |
| Fish Speech精确权重的自营服务 | 受对应资产条款约束的TTS候选 | 区分代码/具体权重、商用条件与所需书面许可 |

Whisper是语音识别模型，CosyVoice/Fish是语音合成候选，**不能拿它们的参数量或单个延迟数直接互排**。[1]–[4]

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：权重能下载，企业商用就没有障碍吗？

不是。至少分别核对代码、精确权重、依赖、样音/肖像及输出使用权：

- Whisper官方README明确代码与权重按MIT发布；这不替输入音频或被模仿声音授予权利。[1]
- CosyVoice代码仓库为Apache-2.0；本次指定的`Fun-CosyVoice3-0.5B-2512`权重卡也标记`apache-2.0`，但权重卡另有学术展示用途免责声明，应保存对应版本并由法务核对完整资产边界。[2][3]
- Fish Speech当前README指向Fish Audio Community License，并单独说明**S2-Pro权重仍用Research License**。Community条款包含商用收入条件、为特定第三方部署的条件和Hosted Service单独许可要求；不能用“代码可见”代替审查，也不能说所有Fish版本都禁止或都允许商用。[4]

模型许可、克隆声音授权和企业客户部署资格是不同问题。没有许可报价时总价保留`null`，不偷偷填$0。

### Q2：一个GPU离线处理速度很快，为什么还不能承诺40路实时客服？

离线RTF是处理用时与音频时长之比，不等于真实服务可接受并发。实际还受混合STT/TTS、不同语种、长短句、显存、排队、打断和首音目标影响。批量吞吐变好，也可能让在线首音变慢。

应在精确GPU、模型/权重、推理引擎和质量设置下，测“达到业务体验目标时单节点可接多少会话”，再留利用率和节点故障余量。本篇假设20会话/节点，只是成本敏感性输入；`measuredSessionsPerWorker`仍为`null`，不据此推荐任何GPU SKU。

### Q3：自建到底到多少分钟才回本？

没有脱离峰值和服务时段的统一答案。低月量但突发高峰，仍可能需要热节点；长时稳定负载才更容易摊薄固定费用。若许可、运维或非运行时段兜底没算，就不是完整回本点。

本例假设峰值保持40路、单节点预算20路、70%利用率，需3个工作节点加1个备用。730小时常驻方案在10,000分钟时为**$5,632**，API为**$948**；在固定峰值包络及所有其他假设不变时，数学盈亏点约**215,439分钟/月**。它不是已验证采购门槛，也不是“到量就迁移”的建议。

### 当日能力雷达

2026-12-23核验发现，**模型名与发布物版本比“开源/闭源”二分法更有采购意义**：Fish当前仓库许可与S2-Pro权重条款不同；Deepgram文档区分带轮次能力的Flux与不含轮次检测的Nova-3，并说明别名默认版本不一定是列表中的最新显式版本。[4][5] 这是当天核验，不声称这些功能当天发布。

## 🧭 ③ 决策树、架构对比与交互时序

```mermaid
flowchart TD
  A["企业语音识别与品牌声音需求"] --> B{"精确资产与声音权利已通过？"}
  B -- 否或未知 --> H["先审查/取得许可；不承诺上线"]
  B -- 是 --> C{"能承担实时推理值守与容量工程？"}
  C -- 否 --> API["优先评估托管API"]
  C -- 是 --> D{"精确硬件与质量下通过混合负载？"}
  D -- 否 --> P["受控PoC，实际吞吐保持缺测"]
  D -- 是 --> E["按同峰值、时段、冗余和完整成本比较"]
  E --> F["API / 自营 / 云端兜底的混合路线"]
```

```mermaid
flowchart LR
  U["电话 / 浏览器 / 设备"] --> O["会话、身份、轮次与业务控制"]
  subgraph API["托管组件路线"]
    S["STT API"] --> L["业务LLM与工具"]
    L --> T["TTS API"]
  end
  subgraph SELF["自营组件路线"]
    W["Whisper等STT服务"] --> B["业务LLM与工具"]
    B --> C["CosyVoice / 合格TTS权重服务"]
    G["GPU池、准入、滚动发布、监控和值守"] --> W
    G --> C
  end
  O --> S
  O --> W
  T --> P["客户端实际播放与业务收据"]
  C --> P
  R["许可、权重版本和品牌声音授权"] --> G
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant O as 应用控制
  participant Q as 合格语音路径
  participant B as 业务系统
  U->>O: 说出请求
  O->>Q: 选择已通过许可和容量门控的STT
  Q-->>O: 识别结果与不确定项
  O->>B: 按当前身份执行业务查询
  B-->>O: 已验证事实
  O->>Q: 受控文本合成
  U->>O: 打断或纠正
  O->>Q: 停旧输出，必要时使用已批准备用路径
  Note over O,B: 语音切换不重放业务写入
```

框图使用应用职责文字，不绘制替代服务图标。

## 📊 ④ 横向选型矩阵

| 维度 | 托管STT/TTS | 多供应商API级联 | 自营Whisper+合格TTS |
| --- | --- | --- | --- |
| 首个有意义音频 | 本次未测；完整业务链验收 | 本次未测；不要拼接厂商组件时延 | 本次未测；不能用离线RTF代替 |
| 自然度与多语种 | 精确服务、声音、语言决定 | 同时评估识别、TTS与衔接 | 精确权重、设置、语料与硬件下验收 |
| 话术可控性 | 中间文本仍需核验 | 可组合审查，但接缝更多 | 可改造模型/服务，不保证逐字无误 |
| 工具/打断 | 应用层独立负责 | 两侧取消和晚到输出都要处理 | 自己实现流式调度、取消和恢复 |
| 每分钟成本 | 套餐/请求/音频/字符等实际单位 | 每供应商单独询价并防重复计费 | GPU常驻、备用、运维、许可、存储和变量费 |
| 运维难度 | 仍需集成与供应商管理 | 多方排障与usage对账 | 推理、容量、发布和值守责任最多 |
| 权利边界 | 合同与声音使用条件 | 两侧合同与声音条件 | 代码、权重、依赖、样音与客户部署条件 |

ElevenLabs文档把不同TTS模型、声音使用与商业计划条件分开；本篇不转录其营销延迟或质量排名为实测结论。[6]

## 🧪 ⑤ 每万分钟TCO、盈亏与7-Card

教学负载10,000分钟、峰值40会话、TTS有效输出占40%、每输出分钟600字符，所以合成**2,400,000字符**。STT按全部10,000分钟计量，不因客户静音就假定免计费。

| 合成方案 | 算式与假设 | 此批TCO |
| --- | --- | --- |
| API | STT $200 +TTS $48 +运维$300 +共同业务/媒体$400 | **$948** |
| 自营常驻 | 4节点×730h×$1.10 +运维$1,800 +存储$200 +变量$20 +共同$400 | **$5,632** |
| 自营定时 | 同样4节点但仅176h；其他项不变 | **$3,194.40** |
| 自营许可未报价 | 已知小计仍有上述成本，许可为null | **完整总价null** |

**所有费率和吞吐都为假设**：STT $0.02/min、TTS $20/百万字符，GPU节点$1.10/h，自营变量$0.002/min。GPU SKU和真实零售价格未选定/未验证；没有借用其他硬件或模型的性能作为证据。常驻情景中的许可$0是“假设已批准无需付费的精确资产”的明确输入，不适用于未取得商业许可的模型。

`工作节点=ceil(40/(20×0.7))=3`，再加1备用。API变量费$0.0248/min，自营$0.002/min；固定差额$4,912，所以局部盈亏点`4912/(0.0248-0.002)=215438.60分钟`。若峰值、可接受质量、许可或节点数改变，必须重算；API单价梯度和保留实例折扣也未计为已知。

176小时方案不覆盖730小时，因此不能直接说是同SLA省费。要7×24服务，必须另外配置并计费非运行时段的云端路径或其他容量。按并发10/20/40、相同语种、噪声、句长、打断和回读任务测试，首音、完成覆盖率及模型质量仍为`null/not_measured`。

[中文7-Card](../site/speech-hosting-selection-cards.zh-CN.html) · [English](../site/speech-hosting-selection-cards.html) · [封存数据与精确来源revision](../experiments/voice-application-selection/speech-hosting.report.json)。

复算：`node --test experiments/voice-application-selection/speech-hosting.test.mjs`；生成数据：`node experiments/voice-application-selection/speech-hosting-reports.mjs`。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 将STT、TTS、LLM与编排分层，不把不同任务模型直接排名。
- [ ] 固定代码SHA、权重SHA、引擎、依赖及随附条款。
- [ ] 分开审查代码/权重许可、声音权利、输出用途和客户部署条件。
- [ ] 商业许可未报价保持null，不默认免费。
- [ ] 在精确硬件与质量目标下测试混合STT/TTS服务，不用单次RTF推导并发。
- [ ] 节点规划包含峰值、准入、利用率和故障余量。
- [ ] 暂停或关机后仍计算存储、运维及恢复成本。
- [ ] 定时GPU池明确非运行时段服务；云端兜底已获准且已计费。
- [ ] API别名与明确版本分别记录，升级前复测。
- [ ] 同一客户任务验收术语、金额、打断、可理解度和业务结果。

### 来源、精确版本与时效

1. [Whisper README与代码/权重MIT说明](https://github.com/openai/whisper/blob/86098128c0b4f24f0e2aa2994de830614b474227/README.md#license)。
2. [CosyVoice代码Apache-2.0](https://github.com/FunAudioLLM/CosyVoice/blob/06becc8476ae40d1cb9afe8143e7311e650a301c/LICENSE)。
3. [指定CosyVoice3权重卡](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/blob/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/README.md)。
4. [Fish Speech精确版本README](https://github.com/fishaudio/fish-speech/blob/0f8a12e8a651062fdee9c33a894bdccd3a8513f1/README.md)与[随附Community License](https://github.com/fishaudio/fish-speech/blob/0f8a12e8a651062fdee9c33a894bdccd3a8513f1/LICENSE)。
5. [Deepgram模型、Flux/Nova职责与别名](https://developers.deepgram.com/docs/models-languages-overview)。
6. [ElevenLabs TTS模型、声音与商业使用条件](https://elevenlabs.io/docs/overview/capabilities/text-to-speech)。

> **2026-12-23核验；官方资产标记与职责高置信，法务批准、实际价格、硬件容量和质量未验证。** 承诺前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)及各方合同。AI辅助研究，需架构、采购、FinOps、品牌和法务审核。
