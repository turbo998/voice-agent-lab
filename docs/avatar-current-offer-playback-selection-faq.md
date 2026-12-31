# 电商数字人：切换商品后，怎样阻止旧价格继续播？

**中文** | [English](avatar-current-offer-playback-selection-faq.en.md) | [H5](../site/outcomes/avatar-current-offer-playback.zh-CN.html) | [7-Card design guide](../site/outcomes/avatar-current-offer-playback.zh-CN.cards.html)

> SYNTHETIC ARCHITECTURE STUDY · provider_calls=0 · independently_reproduced=false. 卡片为架构学习摘要，不是模型benchmark。真实首音频/P95/质量/token均为unknown/null。

## 📌 核心选型结论速览

**商品ID、报价版本与客户播放回执要同源；合成完成不等于客户听完或下单。**

客户在展厅切换商品，视频口型和语音缓冲仍在读上一商品价格。模型理解了新画面，不代表旧音频已经清空；直接沿用旧会话结果会误报价。

先定义客户业务成功、身份与人工职责，再比较模型体验。原生路线不是天然无限制，级联也不等于金融/医疗整通话100%可控；用真实端点、语种、音色和合同边界验收。

## 🎯 客户与架构师Q&A

### Q1: 原生多模态能否直接解决报价一致性？

视觉输入有助商品检索，不是价格权威。原生模型给候选SKU，目录/价格服务返回有效报价，关键金额经受控文本再播。Azure Avatar接受文本生成视频，具体浏览器/音色/会话路径要核验；视频生成事件不证明客户端已经播放。[A3][A4]

### Q2: 客户打断后应该清理哪一层？

先撤销旧商品render任务，清本地未播音频和视频队列，再绑定新报价版本。Pipecat说明中断会取消LLM/TTS并flush未播音频，部分不可中断结果保留；这只是框架行为，仍需真客户端证明旧报价不再播，业务交易也不能自动取消重下。[P1]

### Q3: 品牌音色与数字人附加费怎么选？

级联适合可审核金额和品牌音色，混合可把闲聊留原生但价格受控。比较输入相机、语音/TTS、渲染、媒体分发和人工的独立计量，视频失败退语音/文字仍用同一quote_id。先看有效成交/任务贡献，不用停留时长证明回本。[A3]

## 🧭 可视化图解

```mermaid
flowchart TD
  A["电商数字人：切换商品后，怎样阻止旧价格继续播？"] --> Q{"关键结果需要审核文本？"}
  Q -->|Yes| C["STT - approved text - TTS"]
  Q -->|No| N["Native speech candidate"]
  C --> G["Exact model / language / region / SLA"]
  N --> G
  G --> B["Authoritative version and receipt"]
```

```mermaid
flowchart LR
  U["Web / mobile / phone"] --> O["Conversation orchestration"]
  O --> N["Native speech"]
  O --> C["Cascaded STT / LLM / TTS"]
  N --> P["Application permissions"]
  C --> P
  P --> B["Business records / revision ledger"]
  B --> H["Human / reviewed outcome"]
  H --> O
```

```mermaid
sequenceDiagram
  participant U as User
  participant V as Voice layer
  participant B as Business authority
  participant H as Human reviewer
  U->>V: Request or corrected source
  V-->>U: Acknowledgment, not completion
  V->>B: Scoped request with current revision
  B-->>V: Confirmed / unknown / stale result
  alt evidence incomplete
    V->>H: Exact uncertainty and source receipts
    H-->>V: Reviewed outcome or pending
  end
  V-->>U: Current approved result
```

![商品ID、报价版本与客户播放回执要同源；合成完成不等于客户听完或下单。](../site/outcomes/avatar-current-offer-playback.zh-CN.svg)

图为逻辑职责，不是已部署资源。模型只提议，业务服务做对象级权限检查；APIM不替代业务授权。官方Azure图标仅标Azure候选；其他云用文字。应用数据区域、推理区域、媒体接入和录音导出范围分别验收。

## 📊 多方案横向选型决策矩阵

| 路线 | 语音/音色 | 业务/工具可控性 | 首可听音频 | 自然度 | 成本/运维 |
| --- | --- | --- | --- | --- | --- |
| Azure OpenAI / GPT-Realtime | 原生对话；指定模型/音色/region核验 | 业务许可与结果由应用层把关 | unknown | unknown | 实际usage+业务/媒体费用 |
| Gemini Live / LiveKit | 自然语音/视觉候选；插件与Inference分开 | 语言、会话历史与工具行为逐路径验收 [L3] | unknown | unknown | 托管/自建与模型费用分账 |
| Speech + LLM + TTS | 可审核关键文本/品牌音色 | 逐组件选择；不保证整通对话合规 | unknown | unknown | STT时长+LLM token+TTS字符 |
| Hybrid | 自然澄清与受控结果分路 | 统一case/request与播放版本 | unknown | unknown | 分段计量，避免双路重复计费 |

**夜内1.9.8更新门禁**：03:42:52 BJT发布、05:10独立核验的LiveKit说明，hosted OpenAI TTS默认Realtime且可能改写文本，句级时间戳行为也变更；Azure/custom端点保留HTTP默认。关键金额/告知不能只因“用了TTS”就视为逐字受控，必须固定实际adapter/model/voice并回听输出。默认模型/音色变化和Nova Sonic 1移除分别纳入升级验收，不将release说明当实测SLA。[REL3]

LiveKit/Pipecat适合需要代码与业务边界自主权的团队；托管Vapi/Retell可减少媒体与运营工程，但不能转移企业订单事实、身份与人工责任。ACS先查退役服务资格，不能作为新客户默认购买前提。[A5] 自托管STT/TTS另含峰值GPU、warm pool、升级与权重/声音许可成本，不把开源当免费平台。

## 🧪 并发、每万分钟TCO与证据边界

合成客服参考工作负载：1万初次客户分钟、1200再联系分钟、2000唯一case、1500候选解决、其中300同case复开，完整观察窗下候选持续解决1200。基础语音/媒体/平台合计每分钟0.06美元和固定400美元都是假设，不含另列后台、人工、渲染，不是供应商报价；已知小计1072美元。后三项为null，因此完整费用和每持续解决成本仍unknown。其它专题的该计算器仅为共享客服经济性例子，不冒充会议/数字人自己的计量规则。

公式：已知成本=(初次+再联系分钟)×基础语音/媒体/平台价+固定运维+已知后台/人工/渲染。持续解决分母仅在完整观察窗、唯一case与复开子集核对后计算；任一完整费用未知不输出单位成功成本。若实际套餐已含后台或渲染，只在合同确认后将对应增量填0；未知不能归零，不能给已捆绑TTS再加一份。

回本例子：自建固定3000、托管固定500、自建0.03/托管0.08美元每分钟，假设质量与覆盖同等时阈值为50000分钟。此为合成成本阈值，非质量等价证明；若变动差≤0则不存在随量回本点。实际合同、迁移、人工与失败成本未知时不排名。

时延验收分别记录客户端首可听音频、首次有用业务答复、工具完成与人工接管；安抚不算解决，组件P95不可相加。用到达率×平均服务时长估算平均占用，再单独测峰值/长尾；模型、业务API、媒体和人工四层各有限额。当前没有真机、云模型或并发实测，不画时延柱。

| FIXTURE | EXPECTED | OFFLINE ACTUAL |
| --- | --- | --- |
| old-item | stop-flush-and-render-current-offer | stop-flush-and-render-current-offer |
| old-revision | stop-flush-and-render-current-offer | stop-flush-and-render-current-offer |
| pending-playback | await-client-playback | await-client-playback |
| heard-not-bought | offer-played-not-purchase-consent | offer-played-not-purchase-consent |
| expired | refresh-authoritative-quote | refresh-authoritative-quote |
| missing-evidence | offer-evidence-missing | offer-evidence-missing |

[Sealed summary](../experiments/voice-outcomes/evidence/avatar-current-offer-playback.summary.json) · SHA256 `16f360b3766dd924ce11d1e08e54c2353151346e9b1a36b430801b1c16a22481`. 重复布尔扰动不增加真实客户或模型样本数。

## 🛠️ 售前与上线验收Checklist

- [ ] 当前商品/报价: 有明确责任人、范围与回执
- [ ] 未播缓冲失效: 有明确责任人、范围与回执
- [ ] 播放与购买确认分离: 有明确责任人、范围与回执
- [ ] 真实客户端验证首可听、有用答复、打断/修订与业务结果；失败和unknown留分母
- [ ] 核验模型/API/SDK/语种/region/合同SLA，不沿用别的型号通过记录
- [ ] 录音/图片用途、留存、数据区域和声音权利独立审批；本实验无真人数据

### 当日能力线索与可信来源

- **[L3] [LiveKit Gemini exact adapter surface](https://docs.livekit.io/agents/models/realtime/gemini/)** — LiveKit Inference versus Google plugin, realtime classes and languages differ; provider-family support does not establish exact-path compatibility. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[P1] [Pipecat interruption and spoken context](https://docs.pipecat.ai/pipecat/fundamentals/interruptions.md)** — Interruptions stop generation and flush unplayed audio; selected function results persist. Pipeline context tracks played text, not all generated text. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[A1] [Azure Voice Live transcription sessions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-realtime-transcription)** — Transcription-only sessions need no chat agent/TTS; partial results, diarization and data-zone scopes depend on model. Not a complete QA workflow. Observed 2026-12-31; source date 2026-12-30T18:07:00Z (documentation_updated).
- **[A3] [Azure realtime Avatar synthesis](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar)** — Supported client/voice path and synthesis lifecycle need qualification. Generated video is not proof of client playback or purchase approval. Observed 2026-12-31; source date 2026-12-16T01:08:00Z (documentation_updated).
- **[A4] [Azure Voice Live overview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live)** — Native/cascaded model choices and separate speech features exist; validate model, voice, region and processing scope, not generic service branding. Observed 2026-12-31; source date 2026-12-30T18:07:00Z (documentation_updated).
- **[A5] [ACS lifecycle eligibility](https://learn.microsoft.com/en-us/azure/communication-services/overview)** — Retiring services cannot be accessed through new resources from 2026-10-23; eligible Teams and existing transition workloads are separate cases. Observed 2026-12-31; source date 2026-09-23T17:12:00Z (documentation_updated).
- **[D1] [Deepgram pricing verification gap](https://deepgram.com/pricing)** — Current pricing refresh returned 429. No current Deepgram price is asserted in this study; calculators use hypothetical rates. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[E1] [ElevenAPI published component pricing](https://elevenlabs.io/pricing/api)** — TTS character and STT-hour meters differ; vendor latency figures are not independent end-to-end measurements or customer SLA. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[REL1] [LiveKit opening stable baseline](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.7)** — Opening observation at 23:07 BJT listed 1.9.7. This is not the final nightly latest: REL3 documents 1.9.8 published at 03:42:52 BJT. Observed 2026-12-31; source date 2026-12-22T21:06:19Z (release_published).
- **[REL2] [Pipecat last observed stable release](https://github.com/pipecat-ai/pipecat/releases/tag/v1.19.0)** — Official Releases API still lists v1.19.0; prerelease and documentation updates are not qualified production breakthroughs. Observed 2026-12-31; source date 2026-12-18T04:07:17Z (release_published).
- **[REL3] [LiveKit 1.9.8 overnight release](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.8)** — Independently checked at 05:10 BJT: stable 1.9.8 published at 03:42:52 BJT. Hosted OpenAI TTS defaults to Realtime and may rephrase; Azure/custom TTS retain HTTP defaults. Requalify exact wording, timestamps, model/voice defaults and removed Nova Sonic 1 support; no performance/security certification inferred. Observed 2027-01-01; source date 2026-12-31T19:42:52Z (release_published).

当日能力线索有两类：12月30日Voice Live转写-only文档把字幕/记录与对话Agent解耦；本夜03:42:52 BJT发布的LiveKit1.9.8改变TTS默认/文本保真与迁移边界，05:10已独立核验。23:07开场1.9.7只保留作基线，不再当收官最新。Deepgram现价刷新429，故不引用未核验现价。Azure事实可信度中等：官方文档支持，但真实部署/合同未验收；采购前复核官方报价与地区资格。

AI-assisted design research; enterprise architecture/procurement review required.
