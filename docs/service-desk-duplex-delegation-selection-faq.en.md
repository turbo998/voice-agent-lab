# Enterprise service desk FAQ: GPT-Live, Gemini Live, Realtime or a controlled speech pipeline?

> [中文](service-desk-duplex-delegation-selection-faq.md) | **English** · Verified 2026-12-31  
> For order support, IT service desks, after-sales assistance and agent assist. Official capabilities and published session rates plus **synthetic** budgets; no model calls, audio measurements or vendor ranking.

## 📌 ① Executive selection summary

**Keeping a conversation moving and completing a task correctly are separate procurement requirements.** A full-duplex model can keep listening and speaking during backend work. Stopping speech does not undo an order change, and backend completion does not prove that the customer heard the result.

| Primary requirement | Evaluate first | Retain explicitly |
| --- | --- | --- |
| Overlapping conversation and corrections; existing text agent | GPT-Live with an independent backend; qualify Azure and OpenAI endpoints separately | Application-owned authorization, confirmation, task versions and business records |
| English visual collaboration and proactive feedback | Gemini Live Duplex 1 | Beta, language, slow-tool and adapter qualification |
| Multilingual, structured service workflows | Gemini Live 1 or an eligible Realtime model | Enterprise language and tool-flow acceptance tests |
| Approved sentences must play verbatim | STT → business workflow → approved text/recording → TTS/player | A deterministic release gate before playback, not prompts alone |

OpenAI distinguishes three architectures: GPT-Live separates conversation from delegated work; Realtime keeps speech, reasoning and tools in one session; a chained pipeline exposes intermediate text.[1] A binary “native versus cascade” comparison hides an important control boundary.

## 🎯 ② Questions customers and architects should ask

### Q1: Does full duplex automatically handle an address correction during a lookup?

It improves the opportunity to interact, not the order transaction. “Stop talking,” “make that Thursday,” and “cancel the change” are different business intents.

GPT-Live documentation says backend work can continue after speech is interrupted. The application decides whether to complete or cancel it. Client delegation also requires application-maintained transcripts and task context; the delegation event is not a complete task description.[2] Azure documentation assigns permissions, confirmations, durable tasks and records to the application as well.[6]

A recommended design can finish read-only work but discard stale results. Before a mutation, check the current draft version, authorization and confirmation. Already committed changes require reconciliation or compensation; never label a playback interruption as a successful rollback. These are architecture recommendations, not automatic platform guarantees.

### Q2: If CRM takes 20 seconds, does continuous “I'm checking” count as low latency?

**No.** Record the first acknowledgment, first useful audible answer, complete business answer and authoritative write separately. OpenAI explicitly separates acknowledgments from the answer a caller needs.[1]

Google warns that slow client tools in Duplex 1 can produce repeated filler or premature result claims. It recommends short tools, checking actual tool events and business state; active tools continue after barge-in.[5] Its approximate 15–20-second guidance is a product caveat, **not an SLA or safety deadline measured here**.

Offer bounded progress, cancellation and continuation or human-assistance paths. If a timed-out mutation has an unknown outcome, query the authoritative record before retrying it.

### Q3: Does selecting LiveKit or Pipecat enable every feature in a model announcement?

**No. Qualify the exact model, API endpoint, SDK/plugin version and runtime.**

The LiveKit GPT-Live page retrieved on 2026-12-31 still lists 1/1.1 and says its plugin does not support image/video input or a text-only GPT-Live response with separate TTS.[7] OpenAI's direct GPT-Live-1.2 model page supports video input.[3] These are different integration surfaces, not evidence that either product universally lacks video.

Pipecat's OpenAILiveLLMService documentation uses 1.1 and offers Responses delegation or a custom BackendLLMWorker. Its client-delegation work is queued sequentially, and the live model can relay backend speech in its own words.[8] A successful connection proves neither 1.2 video support, identical parallel-tool behavior nor verbatim approved speech.

## 🧭 ③ Decision tree, reference architectures and interaction sequence

[Offline selection/budget workbench](../site/service-design/service-desk-workbench.html) · [Official-icon Azure reference SVG](../site/service-design/service-desk-architecture.svg). One Azure reference option, not cross-vendor parity or a deployed system.

```mermaid
flowchart TD
  A["Enterprise service desk"] --> B{"Some speech must be verbatim?"}
  B -- Yes --> C["Controlled approved text or recording"]
  B -- No --> D{"Overlapping dialogue is essential?"}
  D -- Yes --> E["Duplex frontend plus independent backend"]
  D -- No --> F["Realtime session or conventional cascade"]
  E --> G{"Primarily English visual collaboration?"}
  G -- Yes --> H["Compare supported GPT-Live and Gemini Duplex surfaces"]
  G -- No --> I["Qualify GPT-Live / Gemini Live 1 by language"]
  C --> J["Common gates: permission, current task, playback and receipt"]
  F --> J
  H --> J
  I --> J
```

```mermaid
flowchart LR
  subgraph Data["Data plane: alternative speech paths"]
    U["Web / App / phone"] --> L["Duplex frontend"]
    L <--> B["Independent agent / workflow"]
    U --> R["Realtime speech-reasoning-tool session"]
    U --> S["STT"]
    S --> T["Workflow and approved text"]
    T --> P["Controlled TTS / recording player"]
  end
  B --> G["Enterprise business gateway"]
  R --> G
  T --> G
  G --> CRM["CRM / orders / RAG"]
  subgraph Control["Enterprise-owned control plane"]
    A["Identity, authorization and confirmation"]
    V["Task versions, budgets, cancellation and human routing"]
    O["Release, audit, metering and acceptance"]
  end
  A -.constrains.-> G
  V -.constrains.-> B
  O -.observes.-> P
  O -.observes.-> L
```

Boxes represent logical responsibilities, not substitute vendor icons. A controlled playback path for selected steps does not imply that any native model supports a seamless in-session TTS switch.

```mermaid
sequenceDiagram
  participant U as Customer
  participant V as Speech frontend
  participant B as Enterprise task backend
  participant C as CRM
  U->>V: Look up and change delivery
  V->>B: Context and draft v1
  B->>C: Read-only lookup
  V-->>U: Checking; you can add details
  U->>V: Make that Thursday
  V->>B: Save correction as draft v2
  C-->>B: Lookup result
  B->>B: Validate against v2 and obtain confirmation
  B->>C: Submit authorized v2
  C-->>B: Authoritative result
  B-->>V: Reconciled result and permitted speech
  V-->>U: Audible business confirmation
  Note over B,V: Business success, result delivery and playback are separate evidence
```

## 📊 ④ Cross-architecture decision matrix

| Dimension | GPT-Live and backend | Gemini Live / Duplex | Realtime session | Controlled cascade |
| --- | --- | --- | --- | --- |
| First useful audible answer | Unmeasured; trace delegation, backend and playback | Unmeasured; separate models/modes | Unmeasured; trace reasoning and tools | Unmeasured; include text and playback gates |
| Voice naturalness | Listening tests by language/device | Do not merge Live 1 language coverage with Duplex's English optimization | Test the exact model/voice | Test actual TTS or recordings |
| Wording control | Backend results can be paraphrased | Natural speech is not approved playback | Prompting is not deterministic gating | Explicit release point for approved content |
| Tool experience | Separate frontend/backend responsibilities | Qualify model, thinking mode and async support | In-session tools still require business authority | Application owns stage orchestration |
| Per-minute economics | Session duration + backend/tools + runtime | Duplex duration + thinking/tools + runtime | Actual meters and complete quote | Actual meters for each component |
| Operations | Two contexts, task state and playback observability | Also qualify beta, languages and adapters | Session and business-state ownership remain | More components, clearer replacement and release boundaries |

Google recommends Live 1 for strict multi-step tools and broad language coverage, while Duplex 1 targets overlapping collaboration, is on v1beta and is optimized for English.[4][5] This is not a universal quality ranking.

## 🧪 ⑤ Concurrency, cost per 10,000 minutes and seven cards

Separate public prices from assumptions. On 2026-12-31, direct OpenAI GPT-Live-1.2 active audio sessions cost USD0.05/minute; direct Gemini Live Duplex 1 costs USD0.09/minute. Backend costs are additional.[3][4] No Azure quote was collected, so its complete TCO remains `null`.

Synthetic workload: 2,000 contacts × 5 minutes = 10,000 connected minutes; two backend tasks/contact. **Shared assumed budgets:** runtime USD0.015/connected minute, backend USD0.02/task, eight operations hours at USD80/hour, fixed USD200. Cascade speech at USD0.03/connected minute is also an assumption, not an Azure Speech, Deepgram or ElevenLabs quote.

| Synthetic USD budget | Direct OpenAI Live | Direct Google Duplex | Assumed cascade |
| --- | ---: | ---: | ---: |
| Session / assumed speech components | 500 | 900 | 300 |
| Backend tasks | 80 | 80 | 80 |
| Runtime | 150 | 150 | 150 |
| Retained operations + fixed | 840 | 840 | 840 |
| Total for this 10,000-minute batch | **1,570** | **1,970** | **1,370** |

This is **not an equal-quality competitive quote**. Backend task amounts are placeholders, not observed token use or equivalent completion rates. Quote implementation, telephony, recordings, support, tax and human handling separately.

If each task adds 20 seconds of sequential, nonoverlapping waiting, connected duration increases by 1,333.33 minutes. The OpenAI-path example becomes USD1,656.67. Batch cost and normalized cost per 10,000 connected minutes now have different denominators; the report preserves both. Do not add waiting that already overlaps conversation.

For initial capacity planning, `mean sessions = arrivals/hour × mean connected minutes / 60`. At 150 peak arrivals/hour and 25% slot headroom, the baseline requires `ceil(12.5/0.75)=17` slots; 20 extra seconds/task requires 19. **This is not P95 capacity or a queueing SLA.** Model concurrency, backend rates, human capacity and bursts need separate load tests.

[Model and tests](../experiments/voice-service-design/service-desk.mjs) · [Sealed JSON](../experiments/voice-service-design/service-desk.en.report.json) · [English seven cards](../site/service-design/service-desk-cards.html) · [中文卡片](../site/service-design/service-desk-cards.zh-CN.html).

The deck follows the [shared visual specification](https://github.com/turbo998/benchmark-harness-engineering/blob/main/docs/research/visual-report-card-format.md) using the repository renderer that supports missing measurements. It omits fabricated confidence/probability/latency bars. Card 5 is budget sensitivity; Card 6 states missing performance evidence. This is not a model benchmark.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Define a delivered business outcome, not conversational fluency alone.
- [ ] Separate listening, yielding, business cancellation and compensation.
- [ ] Qualify the exact native model, backend, adapter and cloud deployment.
- [ ] Preserve corrections; stale results cannot override current intent.
- [ ] Authorize and confirm mutations, then reconcile their outcomes.
- [ ] Use auditable playback for exact wording, not a 100% prompt-control claim.
- [ ] Time acknowledgment, useful answer, playback and record completion separately.
- [ ] Repeat tests under matched language, accent, noise, tools and concurrency.
- [ ] Keep missing measurements null and align all actual billing meters.
- [ ] Review pricing, beta/region/lifecycle eligibility and support terms before purchase.

### Sources, freshness and daily capability watch

1. [OpenAI voice architectures and evaluation](https://developers.openai.com/api/docs/guides/voice-agents.md).
2. [GPT-Live delegation and application responsibilities](https://developers.openai.com/api/docs/guides/live-delegation.md).
3. [GPT-Live-1.2 and direct session pricing](https://developers.openai.com/api/docs/models/gpt-live-1.2.md).
4. [Gemini Live Duplex 1 meters and limitations](https://aistudio.google.com/docs/models/gemini-live-duplex-1).
5. [Google duplex selection and slow-tool caveats](https://aistudio.google.com/docs/live-api/duplex).
6. [Microsoft Learn: GPT-Live on Azure](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/gpt-live).
7. [LiveKit GPT-Live support matrix](https://docs.livekit.io/agents/models/realtime/gpt-live/).
8. [Pipecat OpenAI Live and backend workers](https://docs.pipecat.ai/api-reference/server/services/s2s/openai-live).
9. [OpenAI announcement, 2026-12-18](https://openai.com/index/introducing-gpt-live-1-2/) · [Google announcement, 2026-12-16](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/).

**Capability watch:** December's duplex audio/video and independent backends warrant enterprise PoCs, but model announcements, cloud availability and framework adapters do not move in lockstep. These are recent capabilities checked tonight, not claims of a December 31 release or popularity ranking.

> **Verified 2026-12-31.** High confidence in documented responsibilities and public meters; tenant eligibility, contracts, language quality and audible latency remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor contracts before commitments. AI-assisted; architecture and procurement decisions require human review.
