# 企业语音平台退出：导出录音和Prompt为什么还不够？

**中文** | [English](voice-platform-portable-exit-selection-faq.en.md) | [H5](../site/outcomes/voice-platform-portable-exit.zh-CN.html) | [7-Card design guide](../site/outcomes/voice-platform-portable-exit.zh-CN.cards.html)

> SYNTHETIC ARCHITECTURE STUDY · provider_calls=0 · independently_reproduced=false. 卡片为架构学习摘要，不是模型benchmark。真实首音频/P95/质量/token均为unknown/null。

## 📌 核心选型结论速览

**真正可迁移的是业务契约与状态，不是只拿到一份音频或提示词。**

企业想从全托管平台迁到LiveKit/Pipecat或另一云，自认为下载prompt与录音即可。品牌声音许可、在途订单、人工队列与终态费用却仍留在旧平台。

先定义客户业务成功、身份与人工职责，再比较模型体验。原生路线不是天然无限制，级联也不等于金融/医疗整通话100%可控；用真实端点、语种、音色和合同边界验收。

## 🎯 客户与架构师Q&A

### Q1: 自建、全托管与混合退出成本差在哪？

LiveKit/Pipecat可保留较多Agent代码，但托管推理/媒体/观测仍有供应商依赖；Vapi/Retell的运营配置与工作流需映射；Azure路径的模型/音色/区域资格需重验。ACS退役服务资格不是新平台替代方案的当然前提，不能按品牌名抄图。[L1][L2][L3][A5]

### Q2: 哪些资产应放在企业控制平面？

业务request_id、对象权限、已批准话术、知识版本、人工接受证据、用量账本与未决事务。Prompt能迁移不等于原平台工具语义/会话历史能迁移；音色文件能下载不等于授权能跨平台使用。逐项用契约测试核验，不执行真实迁移。

### Q3: 每分钟更便宜，何时真正回本？

计算迁移与保留工程固定成本差除以完整变动成本差；若自建每分钟不更便宜，就没有随量摊薄的正向回本点。并列人力、并行运行、失败重试、合规导出与停机风险。未知模型/人工/渲染费用留null，不用零补成胜出排名。[R2][L2]

## 🧭 可视化图解

```mermaid
flowchart TD
  A["企业语音平台退出：导出录音和Prompt为什么还不够？"] --> Q{"关键结果需要审核文本？"}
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

![真正可迁移的是业务契约与状态，不是只拿到一份音频或提示词。](../site/outcomes/voice-platform-portable-exit.zh-CN.svg)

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
| state-missing | rebuild-business-integration | rebuild-business-integration |
| voice-license | renegotiate-or-replace-voice | renegotiate-or-replace-voice |
| usage-open | reconcile-final-usage | reconcile-final-usage |
| destination-pending | destination-acceptance-required | destination-acceptance-required |
| candidate | controlled-cutover-candidate | controlled-cutover-candidate |
| no-export | export-incomplete | export-incomplete |

[Sealed summary](../experiments/voice-outcomes/evidence/voice-platform-portable-exit.summary.json) · SHA256 `81f2a9f4fe8121f99d37a8e2399d4e1e21f4f195170e5b6e5a81d65619926dda`. 重复布尔扰动不增加真实客户或模型样本数。

## 🛠️ 售前与上线验收Checklist

- [ ] 导出与声音权利: 有明确责任人、范围与回执
- [ ] 业务契约/状态一致: 有明确责任人、范围与回执
- [ ] 终态费用/目标验收: 有明确责任人、范围与回执
- [ ] 真实客户端验证首可听、有用答复、打断/修订与业务结果；失败和unknown留分母
- [ ] 核验模型/API/SDK/语种/region/合同SLA，不沿用别的型号通过记录
- [ ] 录音/图片用途、留存、数据区域和声音权利独立审批；本实验无真人数据

### 当日能力线索与可信来源

- **[R2] [Retell duration and usage billing](https://docs.retellai.com/accounts/billing-exceptions.md)** — Original/transfer agents can overlap; telephony continues after the agent leaves. Worked prices are examples, not current enterprise quotes. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[L1] [LiveKit observability data region](https://docs.livekit.io/testing/observability/data-residency.md)** — Project observability region is immutable and separate from agent deployment/media routing. Account project-creation selector is authoritative. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[L2] [LiveKit custom observability](https://docs.livekit.io/testing/observability/build.md)** — Hooks, trace exports and Egress have different destinations. Collecting your own data does not turn off Cloud Agent insights. Observed 2026-12-31; source date not stated (not a verified launch date).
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
