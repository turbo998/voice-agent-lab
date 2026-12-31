# 家电视觉语音售后：看懂铭牌就能批准保修吗？

**中文** | [English](visual-service-entitlement-authority-selection-faq.en.md) | [H5](../site/outcomes/visual-service-entitlement-authority.zh-CN.html) | [7-Card design guide](../site/outcomes/visual-service-entitlement-authority.zh-CN.cards.html)

> SYNTHETIC ARCHITECTURE STUDY · provider_calls=0 · independently_reproduced=false. 卡片为架构学习摘要，不是模型benchmark。真实首音频/P95/质量/token均为unknown/null。

## 📌 核心选型结论速览

**照片只是候选证据；资产身份、所有权与有效服务权益必须来自业务系统。**

客户举起设备铭牌，助手识别到相似型号并想直接预约免费维修。铭牌图片可能来自旧设备，保修范围和当前账户也不一定匹配。

先定义客户业务成功、身份与人工职责，再比较模型体验。原生路线不是天然无限制，级联也不等于金融/医疗整通话100%可控；用真实端点、语种、音色和合同边界验收。

## 🎯 客户与架构师Q&A

### Q1: 什么时候原生音视频更合适？

用来引导拍清铭牌、理解非危险故障描述与减少手输，不用来给维修操作或危险处置建议。型号/序列号识别只作候选，进入CRM/资产注册表匹配；费用与权益结论通过可审核文本，确认后才形成服务草稿。

### Q2: Azure Voice Live、Gemini/LiveKit和级联怎么比？

Azure Voice Live提供多模型与语音编排，但具体视觉输入/品牌音色/地域不能一概外推；Gemini在LiveKit的模型、插件与Inference路径不同。级联更便于客服核对资产文本与金额，视频理解可单独调用，避免把持续视频当所有通话默认开销。[A4][L3]

### Q3: 人工接手需要什么，而不是一段模型摘要？

带上已核对的资产ID、权益查询时间、客户确认、尚未确定的识别字段和原业务request_id；照片用途/留存单独同意。危险症状或权益争议进入合格人工，云Agent不直接控制设备。呼叫接通与工单/预约回执分别验收。[R1]

## 🧭 可视化图解

```mermaid
flowchart TD
  A["家电视觉语音售后：看懂铭牌就能批准保修吗？"] --> Q{"关键结果需要审核文本？"}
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

![照片只是候选证据；资产身份、所有权与有效服务权益必须来自业务系统。](../site/outcomes/visual-service-entitlement-authority.zh-CN.svg)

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
| photo-only | photo-is-not-asset-identity | photo-is-not-asset-identity |
| identity-no-coverage | lookup-current-entitlement | lookup-current-entitlement |
| not-covered | explain-coverage-or-human-review | explain-coverage-or-human-review |
| confirm | confirm-service-scope | confirm-service-scope |
| draft | eligible-service-draft | eligible-service-draft |
| wrong-owner | authorized-service-review | authorized-service-review |

[Sealed summary](../experiments/voice-outcomes/evidence/visual-service-entitlement-authority.summary.json) · SHA256 `283b04e2e5c8e5bea3b2be3dc33c289666c077d2ac930650b3be4359244c93c4`. 重复布尔扰动不增加真实客户或模型样本数。

## 🛠️ 售前与上线验收Checklist

- [ ] 当前身份/资产权限: 有明确责任人、范围与回执
- [ ] 权益版本与查询时间: 有明确责任人、范围与回执
- [ ] 服务范围确认: 有明确责任人、范围与回执
- [ ] 真实客户端验证首可听、有用答复、打断/修订与业务结果；失败和unknown留分母
- [ ] 核验模型/API/SDK/语种/region/合同SLA，不沿用别的型号通过记录
- [ ] 录音/图片用途、留存、数据区域和声音权利独立审批；本实验无真人数据

### 当日能力线索与可信来源

- **[R1] [Retell webhooks and final transfer costs](https://docs.retellai.com/features/webhook-overview.md)** — Agent call_ended/call_analyzed may precede final telephony cost; transfer_ended is not in the default voice webhook list. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[L3] [LiveKit Gemini exact adapter surface](https://docs.livekit.io/agents/models/realtime/gemini/)** — LiveKit Inference versus Google plugin, realtime classes and languages differ; provider-family support does not establish exact-path compatibility. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[A1] [Azure Voice Live transcription sessions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-realtime-transcription)** — Transcription-only sessions need no chat agent/TTS; partial results, diarization and data-zone scopes depend on model. Not a complete QA workflow. Observed 2026-12-31; source date 2026-12-30T18:07:00Z (documentation_updated).
- **[A4] [Azure Voice Live overview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live)** — Native/cascaded model choices and separate speech features exist; validate model, voice, region and processing scope, not generic service branding. Observed 2026-12-31; source date 2026-12-30T18:07:00Z (documentation_updated).
- **[A5] [ACS lifecycle eligibility](https://learn.microsoft.com/en-us/azure/communication-services/overview)** — Retiring services cannot be accessed through new resources from 2026-10-23; eligible Teams and existing transition workloads are separate cases. Observed 2026-12-31; source date 2026-09-23T17:12:00Z (documentation_updated).
- **[D1] [Deepgram pricing verification gap](https://deepgram.com/pricing)** — Current pricing refresh returned 429. No current Deepgram price is asserted in this study; calculators use hypothetical rates. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[E1] [ElevenAPI published component pricing](https://elevenlabs.io/pricing/api)** — TTS character and STT-hour meters differ; vendor latency figures are not independent end-to-end measurements or customer SLA. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[REL1] [LiveKit opening stable baseline](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.7)** — Opening observation at 23:07 BJT listed 1.9.7. This is not the final nightly latest: REL3 documents 1.9.8 published at 03:42:52 BJT. Observed 2026-12-31; source date 2026-12-22T21:06:19Z (release_published).
- **[REL2] [Pipecat last observed stable release](https://github.com/pipecat-ai/pipecat/releases/tag/v1.19.0)** — Official Releases API still lists v1.19.0; prerelease and documentation updates are not qualified production breakthroughs. Observed 2026-12-31; source date 2026-12-18T04:07:17Z (release_published).
- **[REL3] [LiveKit 1.9.8 overnight release](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.8)** — Independently checked at 05:10 BJT: stable 1.9.8 published at 03:42:52 BJT. Hosted OpenAI TTS defaults to Realtime and may rephrase; Azure/custom TTS retain HTTP defaults. Requalify exact wording, timestamps, model/voice defaults and removed Nova Sonic 1 support; no performance/security certification inferred. Observed 2027-01-01; source date 2026-12-31T19:42:52Z (release_published).

当日能力线索有两类：12月30日Voice Live转写-only文档把字幕/记录与对话Agent解耦；本夜03:42:52 BJT发布的LiveKit1.9.8改变TTS默认/文本保真与迁移边界，05:10已独立核验。23:07开场1.9.7只保留作基线，不再当收官最新。Deepgram现价刷新429，故不引用未核验现价。Azure事实可信度中等：官方文档支持，但真实部署/合同未验收；采购前复核官方报价与地区资格。

AI-assisted design research; enterprise architecture/procurement review required.
