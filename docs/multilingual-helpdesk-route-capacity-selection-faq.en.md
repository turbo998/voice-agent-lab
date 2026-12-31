# Multilingual helpdesk FAQ: detecting a language does not qualify an entire service

> [中文](multilingual-helpdesk-route-capacity-selection-faq.md) | **English** · Verified 2026-12-31  
> For global after-sales, employee IT and commerce support. Official capability evidence plus **synthetic** admission, capacity and cost models; no audio or cloud calls.

## 📌 ① Executive selection summary

**Multilingual service is a complete business path, not a language-count checkbox.** Customer preference, understanding, reasoning, local knowledge, speech output, human handoff and capacity must align.

| Requirement | Candidate direction | Essential qualification |
| --- | --- | --- |
| Natural multilingual conversation and tools | GPT-Live, Gemini Live 1 or another eligible native model | Understanding, tools, output and handoff per locale |
| Inspectable text, terminology and replaceable components | Azure Speech or Deepgram + LLM + TTS | Qualify the required intersection of recognition and output languages |
| Existing Azure Speech LID | Retain the stable path; separately evaluate Transcribe Streaming preview | Region, language, feature and SLA differences |
| English overlapping collaboration | Evaluate Gemini Live Duplex 1 | Do not inherit Live 1's language coverage automatically |

This example needs **23 slots** when planned separately by language. A **22-slot** ideal pool assumes that workers, regions and quotas are truly interchangeable. An idle English slot is not automatically Spanish service capacity.

## 🎯 ② Questions customers and architects should ask

### Q1: Why confirm a service language after the detector returns English?

Short phrases, product names and accents can differ from a customer's preference. Detection is a hint, not permission to change language or evidence of business identity. The local example preserves confirmed `es-ES` even when the detector hint is `en-US`.

Traditional Azure Speech language identification always returns one of its candidate languages, even when the actual language is absent. At-start LID accepts up to four candidates; continuous LID up to ten. Continuous LID does not identify word-by-word switches within one sentence.[1] A returned label therefore proves neither the actual language nor an eligible service path.

### Q2: Can newer multilingual recognition replace existing LID and interpretation?

**Do not merge different API products.** Azure Transcribe Streaming is a public preview with no SLA and is not recommended for production. Candidate locales are hints rather than restrictions, and open-range recognition is available. Speech translation and custom speech models are not currently supported.[1][2]

Deepgram Nova-3 supports code-switching with `language=multi`; `language_hint` biases rather than restricts detection. Flux STT Multilingual has different configuration.[3] None of these recognition hints is a business-language allowlist.

If policy, knowledge and human support are qualified for only three locales, detecting a fourth should trigger an explicit explanation and an approved alternative, not unrestricted automated service.

### Q3: Does a native model's broad language coverage eliminate routing?

No. Gemini Live 1 documents broad multilingual support, while Duplex 1 is English-optimized and on v1beta.[4][5] Azure GPT-Live also warns that language quality varies and is not guaranteed to match other speech or translation models.[6]

Routing need not replace the model. It can select localized knowledge, approved speech, TTS voices, agent queues and quality rules. Maintain explicit locale mappings: `zh` does not automatically mean `zh-CN`, nor does `es` select a contractual regional language.

## 🧭 ③ Decision, architecture and sequence

[Offline selection/budget workbench](../site/service-design/multilingual-workbench.html) · [Official-icon Azure reference SVG](../site/service-design/multilingual-architecture.svg). Azure is one reference option, not evidence of cross-vendor parity.

```mermaid
flowchart TD
  A["Global service desk"] --> B{"Confirmed customer language preference?"}
  B -- No --> C["Use detection as a hint and confirm"]
  B -- Yes --> D["Find an approved locale path"]
  C --> D
  D --> E{"Understanding, reasoning, speech, knowledge and human fallback qualified?"}
  E -- No --> F["Explain limits and offer an approved alternative"]
  E -- Yes --> G{"Fresh path capacity and budget?"}
  G -- No --> F
  G -- Yes --> H["Reserve atomically, then create"]
```

```mermaid
flowchart LR
  U["Web / App / phone"] --> D["Customer preference plus detector hint"]
  D --> R["Approved locale directory"]
  R --> N["Native speech model path"]
  R --> S["Recognition + business LLM + TTS"]
  N --> B["Localized knowledge and business gateway"]
  S --> B
  B --> H["Qualified language human queue"]
  subgraph Control["Control plane"]
    Q["Per-language evidence and mapping versions"]
    C["Model, media, tool and human capacity"]
    A["Permissions, budget, release and audit"]
  end
  Q -.qualifies.-> R
  C -.limits.-> R
  A -.constrains.-> B
```

These are logical responsibilities, not substitute vendor icons.

```mermaid
sequenceDiagram
  participant U as Customer
  participant A as Helpdesk application
  participant D as Recognition path
  participant C as Admission and capacity
  U->>A: I prefer Spanish
  D-->>A: First phrase suggests English
  A->>U: Confirm Spanish service preference
  U-->>A: Confirmed
  A->>A: Check Spanish knowledge, tools, speech and handoff
  A->>C: Request path resources and budget
  C-->>A: Current snapshot and reservation outcome
  alt Atomic reservation succeeds
    A-->>U: Start Spanish service
  else Capacity or qualification missing
    A-->>U: Explain limits and offer an approved alternative
  end
```

## 📊 ④ Cross-platform selection matrix

| Dimension | Native multilingual speech | Azure Speech cascade | Deepgram cascade | Preview recognition migration |
| --- | --- | --- | --- | --- |
| First audio / useful answer | Unmeasured by actual language | Include LID, recognition and playback | Test Nova and Flux separately | Do not inherit old timings |
| Voice naturalness | Exact model/locale listening tests | Qualify each TTS voice | Recognition does not determine TTS | Recognition changes do not prove TTS improvement |
| Wording control | Approved content and business gates remain | Inspectable text stage | Inspectable text stage | Preserve existing release gates |
| Tool experience | Verify arguments after a language switch | Shared business workflow possible | Same; preserve terminology checks | Better transcripts are not correct tools |
| Per-minute economics | Actual session/token meters | Recognition, extras, LLM and TTS | Exact recognition/speech products | Quote old/new meters separately |
| Operations | Locale quality and model versions | Components and terminology | Nova/Flux differences plus TTS | Additional preview, region and rollback work |

Code-switch recognition, service-language preference, translation and output pronunciation are four different requirements.

## 🧪 ⑤ Cost per 10,000 minutes, language capacity and seven cards

**All prices are assumptions, not vendor quotes.** Monthly connected minutes: English 6,000, Chinese 2,500, Spanish 1,500. Assumed speech/reasoning rates excluding runtime are USD0.06/0.065/0.07 per minute. Runtime adds USD0.015/minute, language QA 12 hours × USD80/hour, fixed costs USD100.

| Assumed cost | USD |
| --- | ---: |
| Language-specific speech/reasoning | 627.50 |
| Shared runtime | 150.00 |
| Three-language regression QA | 960.00 |
| Fixed | 100.00 |
| Total per 10,000 connected minutes | **1,837.50** |

Long-tail languages need regression, human handoff and localized policy ownership; broad model support does not eliminate these costs.

Peak planning uses **separate assumptions**: English 120 arrivals/hour at five minutes, Chinese 45 at six, Spanish 15 at eight. With 25% slot headroom, individual plans are 14, 6 and 3 slots, totaling 23; an ideal interchangeable pool is 22. Monthly minute mix does not determine peak arrival mix.

If Spanish mean duration changes from 6→8→12 minutes, Spanish slots rise 2→3→4 and total split slots 22→23→24. TCO stays fixed because monthly minutes were held fixed. **A stable bill does not prove stable peak capacity.** This is mean occupancy plus headroom, not a queueing SLA, actual quota or throughput result.

[Local model](../experiments/voice-service-design/multilingual.mjs) reuses the [existing admission gate](../experiments/enterprise-voice-workflows/admission.mjs). [Sealed JSON](../experiments/voice-service-design/multilingual.en.report.json) · [English seven cards](../site/service-design/multilingual-cards.html) · [中文卡片](../site/service-design/multilingual-cards.zh-CN.html). Fixtures produce plans only; no real language switch or session creation occurs.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Confirm customer preference; do not override it with a detector label.
- [ ] Separate detection, mixed-language recognition, translation and TTS coverage.
- [ ] Record product, API, model, SDK, region and exact locale.
- [ ] Qualify understanding, reasoning, speech, knowledge and handoff.
- [ ] Do not treat hints as business allowlists or silently default unsupported locales to English.
- [ ] Preserve names, amounts, dates and tool arguments across language changes.
- [ ] Prove worker/quota interchangeability before claiming pooled capacity.
- [ ] Use atomic reservations, not admission snapshots alone.
- [ ] Keep preview SLA differences and a working rollback path explicit.
- [ ] Replace unknowns with representative recordings and human listening.

### Sources, freshness and daily capability watch

1. [Azure language identification and migration differences](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-identification).
2. [Azure Transcribe Streaming preview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/azure-transcribe-streaming-speech-sdk).
3. [Deepgram code-switching and language hints](https://developers.deepgram.com/docs/multilingual-code-switching.md).
4. [Gemini Live 1](https://aistudio.google.com/docs/models/gemini-live-1).
5. [Gemini Live Duplex 1](https://aistudio.google.com/docs/models/gemini-live-duplex-1).
6. [Azure GPT-Live language-quality guidance](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/gpt-live).

**Capability watch:** Current Azure documentation distinguishes constrained traditional LID from Transcribe Streaming's hints/open range. Deepgram distinguishes Nova and Flux multilingual configuration. These justify a fresh code-switching PoC, not claims that all features launched today or that language counts establish quality.

> **Verified 2026-12-31.** High confidence in documented behavior and preview limits; actual language quality, latency, tenant eligibility and prices remain unmeasured. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor terms. AI-assisted; human review required.
