# Native speech, managed APIs and duplex delegation: one interface does not imply one model architecture

> [中文](native-managed-speech-business-routing-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted architecture research, no provider model tests. Public prices and synthetic workloads are separated; quality/latency remain unmeasured.

## 📌 ① Executive selection summary

**Distinguish native speech models, managed cascades and duplex voice with delegated backends.**

| Route | Architecture | Enterprise fit to evaluate |
| --- | --- | --- |
| Native, e.g. GPT-Realtime | Audio reasoning, tools and spoken output in the model | Natural conversation, interruption, multilingual use |
| Unified managed API, e.g. Voice Live text-LLM configurations | Managed STT→text model→TTS | Speech customization and less integration |
| Duplex/delegated, e.g. GPT-Live | Continuous spoken interaction plus independent backend work | Slow RAG/tools and existing agent workflows |

Azure's model table distinguishes `gpt-4.1` with Azure STT/TTS from realtime native audio paths.[1] One API does not prove one native speech model. Validate/bill actual model and output-voice configuration.

Current documentation lists GPT-Live-1.2 video and separate backend billing, and different Gemini Live 1/Duplex 1 APIs, language optimization and recovery limits.[3–6] These are documented features, not integrations or performance measured here.

## 🎯 ② Customer and architect Q&A

### Q1: Must regulated applications use cascades while ordinary support uses native speech?

Route by **interaction segment and action**, not industry alone. Native can explain; approved text plus TTS can deliver reviewed disclosures. Enterprise authorization and current confirmation control writes. Reviewable text does not guarantee perfect recognition, facts, permission or audible wording.

Hybrid switches preserve intent, language, version and confirmation. Only one output path speaks. Old tool results cannot become current facts after a switch. Human transfer has separate context/media evidence.

### Q2: Does duplex delegation eliminate slow-RAG silence?

It offers architectural decoupling, not faster external APIs. Voice can state progress while a backend retrieves facts. Measure progress audio and the final factual answer independently. Backend cancellation and authorization need explicit state; interruption does not prove a transaction was canceled.

OpenAI distinguishes client/Responses delegation while the app still runs custom tools and checks permissions.[3][4] Gemini Duplex async tools do not imply an identical independent-backend architecture.[6] Validate framework/model/API compatibility.

### Q3: Does regional/datazone mean every component stays in the resource region?

No. Azure documents separate processing scopes for recognition, synthesis and LLM inference, potentially outside the resource region.[2] Verify each component, including avatar, recording, tools and logs. A model suffix does not govern all surrounding services.

Continuous audio/video also involves bystanders and sensitive screens. Gemini Duplex warns against always-on use and documents language/recovery limitations.[6] Do not promote a duplex demo directly into a global production support path.

## 🧭 ③ Decision, hybrid reference architecture and interaction

```mermaid
flowchart TD
  A["Enterprise voice application"] --> B{"Approved exact wording required?"}
  B -- Yes --> C["Controlled text plus TTS"]
  B -- No --> D{"Independent complex backend workflow?"}
  D -- Yes --> E["Evaluate duplex/delegated voice"]
  D -- No --> F["Evaluate native speech"]
  C --> G["Shared permissions, versions, confirmations and audit"]
  E --> G
  F --> G
  G --> H["Verify model, framework, processing scope and billing"]
```

```mermaid
flowchart LR
  U["Browser / app / phone"] <--> V["One active speech output"]
  V <--> N["Native speech"]
  V <--> C["Controlled STT+text LLM+TTS"]
  V <--> D["Duplex / delegation"]
  N --> B["Enterprise identity/authority/version/confirmation"]
  C --> B
  D --> B
  B --> T["CRM / RAG / independent backend"]
  B --> H["Human handoff and receipts"]
  B --> A["Per-component processing, cost and audit"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant V as Voice
  participant B as Business backend
  U->>V: Check order and change delivery arrangement
  V-->>U: Checking available options
  V->>B: Current-version read
  U->>V: Interrupt and correct date
  V->>B: Invalidate old answer plan; inspect task state
  B->>V: Current facts and options
  V-->>U: Explain and request confirmation
  U->>B: Controlled confirmation
  B->>B: Authorize idempotent execution
```

## 📊 ④ Selection matrix

| Dimension | Native GPT-Realtime/Gemini Live route | Voice Live managed text-model combination | GPT-Live delegation / Gemini Duplex candidate |
| --- | --- | --- | --- |
| First/final audio | Unmeasured; separate milestones | Unmeasured; stage and end-to-end | Unmeasured; progress is not final answer |
| Naturalness | Model/voice blind review | Speech configuration/language | Duplex and language constraints |
| Wording | No prompt-only verbatim guarantee | Explicit text review | Controlled path remains necessary |
| Tools | Model tools plus enterprise policy | Text tools plus state | Delegated/async cancellation and reconciliation |
| Cost | Audio/tokens/channel | Tier, STT/TTS and customization | Duration plus backend/thinking/tools/channel |
| Operations | Session/tool/quality governance | Less integration, same business duty | More state, recovery and processing boundaries |
| Fit | Natural conversation/tools | Microsoft speech customization | Complex slow workflows/multimodal use, subject to limits |

Gemini Live 1 is stable; Duplex 1 is on v1beta, English-optimized, without voice replication/cross-session resumption.[5][6] The shared “Live” name is not compatibility.

## 🧪 ⑤ 10,000-minute cost, concurrency and 7-card evidence

Same **synthetic** workload: 10,000 active minutes, 20% video, no standby.

| Session meter | Public rates | Synthetic subtotal |
| --- | --- | ---: |
| GPT-Live-1.2 | $0.05/min audio, $0.07/min video | $540 |
| Gemini Duplex 1 | $0.09/min audio, $0.105/min audio/video | $930 |

**Session charges only, not total TCO or capability rankings.** GPT-Live backend and Gemini thinking/search are additional.[4][6] Gemini standby pricing is coming soon, not an available optimization. Azure Voice Live needs actual model-tier/audio/text units.

Synthetic shared planning allowances: backend $0.015/min, platform/observability $0.02/min, $300 fixed and 3,000 human minutes at $0.50. Including session charges yields $2,690/$3,080. Backend work differs in reality: replace these placeholders with actual usage/quotes. Licensing, migration, taxes and duplicate legs remain separate.

Fifty active voice sessions × 1.2 mean in-flight tasks implies sixty mean tasks (synthetic). Session quota does not establish backend capacity. Limit slow APIs and provide explicit timeout exits.

[Sealed report](../experiments/voice-application-selection/native.report.json) · [English 7-card](../site/native-selection-cards.html) · [中文](../site/native-selection-cards.zh-CN.html). Public units applied to synthetic workloads; timing bars are schedules, not model benchmarks.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Identify actual model, speech input/output and managed components.
- [ ] Route by segment; independently gate disclosures, permissions and confirmation.
- [ ] Keep one active output; invalidate old answer plans after interruption/switch.
- [ ] Measure progress audio, factual answer and final business state separately.
- [ ] Specify cancellation, timeout, uncertain results and idempotency.
- [ ] Verify exact model/API/framework, not shared product names.
- [ ] Review LLM, STT, TTS, video, logs and backend processing scopes.
- [ ] Obtain audio/video/bystander/screen/voice/recording consent.
- [ ] Do not use session-only prices as totals or coming-soon/preview as shipped capability.
- [ ] Recommend after customer-language/noise/long-session/real-tool PoC.

### Official sources

1. [Azure Voice Live models/billing](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live).
2. [Speech/Voice Live regions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions?tabs=voice-live).
3. [OpenAI voice architectures](https://developers.openai.com/api/docs/guides/voice-agents).
4. [GPT-Live-1.2 capabilities/prices](https://developers.openai.com/api/docs/models/gpt-live-1.2).
5. [Gemini Live 1](https://aistudio.google.com/docs/models/gemini-live-1).
6. [Gemini Duplex 1 capabilities/prices](https://aistudio.google.com/docs/models/gemini-live-duplex-1).

> Checked 2026-12-21. Public scope/prices are sourced; performance, full customer costs and compliance are unverified. Recheck Azure [pricing](https://azure.microsoft.com/pricing/calculator/) and terms before procurement.
