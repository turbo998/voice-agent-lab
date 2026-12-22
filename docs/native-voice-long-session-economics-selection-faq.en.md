# Selecting a 25-minute voice support path: separate history tokens, duration and delegation

> [中文](native-voice-long-session-economics-selection-faq.md) | **English** · Sources checked 2026-12-22. Prices, tokens and caching are archived **synthetic** inputs. No provider calls, model-quality tests or speech timings.

## 📌 ① Executive selection summary

**“Native is expensive, cascades are cheap” cannot replace billing contracts and application acceptance.** First distinguish a token-priced real-time model, a duration-priced audio frontend with delegated reasoning, and STT+text LLM+TTS. Then evaluate long-session memory and business controls.

| Requirement | Evaluate first | Boundary to preserve |
| --- | --- | --- |
| Natural speech with turn-based responses and interruption | Exact GPT Realtime / Gemini Live versions | API, modalities, context and pricing units |
| Continuous listening/speaking separated from reasoning | GPT-Live-style frontend and delegation | Audio duration, backend usage, maturity and SLA |
| Reviewable intermediate text, domain terms and controlled readback | Separate STT+LLM+TTS or hybrid | Text seams do not guarantee recognition, pronunciation or compliance |
| Complex support lasting tens of minutes | Any route plus trusted business state | Separate recent dialogue, summaries, authorization and in-flight work |

The GPT Realtime page describes turn-based interaction. The managed Voice Live GPT-Live page describes full-duplex speech and delegation and explicitly marks the feature **public preview, without SLA and not recommended for production workloads**.[1][2] These names are not interchangeable services.

## 🎯 ② Customer and architect Q&A

### Q1: Must native speech costs grow quadratically with call length?

No. Cumulative history input approaches quadratic growth only under assumptions such as rebilling every retained audio turn, no truncation, no caching discount and a sufficiently large context window. Actual caching, audio handling, truncation and metering can differ; inspect usage.

Do not apply this reasoning to a **duration-priced frontend**. The managed GPT-Live page separates session audio duration from Responses input, cached-input and output tokens. These models are outside the pricing tiers used by other Voice Live models.[2] Session closure, audio duration and backend usage need separate ledgers.

### Q2: Does replacing old audio with summaries save money without loss?

Summaries may lose wording, negation, corrections, tone or unresolved issues. Define recent audio, approved factual summaries and references; then test whether the same customer task retains a corrected address, preserves unknown order status and avoids asking for already-provided information. Cost reduction alone is insufficient.

Four retained turns below are an accounting scenario, not a universal API setting. GPT Realtime versions have different context windows. Google explicitly distinguishes compression and resumption across BidiGenerateContent and Live Interactions.[1][3] Unbounded mathematical history is infeasible on a model with insufficient context and is not that model's bill forecast.

**A summary is not an identity credential.** Reconnection must recheck current identity, approval scope/expiry, case version and in-flight operations. Memory cannot restore withdrawn consent or authorize a duplicate refund.

### Q3: How should native, cascade and hybrid routes handle slow tools?

Separate conversational availability from completed business work. The speech layer may provide approved reassurance while the backend runs a query. Reconcile late results with the business operation and current conversation before announcing them. An interrupted or disconnected write is not automatically undone; query the system receipt.

Cascades offer text-review seams. Native/delegated paths can independently validate tool results and constrain speech. Hybrids can route final quotes or clauses through controlled playback. No route can substitute a model saying “done” for business-system evidence.

### Capability radar

The 2026-12-22 selection finding is to **stop treating every Live/Realtime endpoint as the same capability contract**. Managed GPT-Live has distinct metering, delegation limits, built-in voices and preview conditions. Gemini documents two API surfaces; GPT Realtime lists different generations and context windows.[1]–[3] These are verification findings, not same-day launch claims or cross-API configuration recipes.

## 🧭 ③ Decision tree, architectures and interaction sequence

```mermaid
flowchart TD
  A["Long enterprise voice sessions"] --> B{"Required capability?"}
  B -- Reviewable_text --> C["Evaluate STT+LLM+TTS"]
  B -- Natural_turn_based_speech --> D["Evaluate exact token-priced real-time model"]
  B -- Continuous_speech_and_delegation --> E["Duration frontend + reasoning; preview/SLA gate first"]
  C --> F["Same tasks: corrections, memory, interruption and tool results"]
  D --> F
  E --> F
  F --> G["Reprice actual cache, history, summaries and delegation usage"]
  G --> H["Independently verify identity, business state and completion"]
```

```mermaid
flowchart LR
  U["Customer channel"] --> S["Application session and current business references"]
  S --> N["Token real-time speech: recent audio and context"]
  S --> D["Duration-priced speech frontend"]
  D --> L["Delegated reasoning and tools"]
  S --> C["STT → text LLM → TTS"]
  N --> B["Business control: permissions, versions, operations and receipts"]
  L --> B
  C --> B
  S --> M["Source-linked factual memory; not business authorization"]
  S --> O["Meaningful client playback and complete usage ledger"]
  B --> R["CRM / ERP / approved knowledge"]
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant V as Voice session
  participant M as Factual memory
  participant B as Business control
  U->>V: Continue the earlier order problem
  V->>M: Read source-linked summary and explicit unknowns
  V->>B: Recheck identity, case version and in-flight operation
  B-->>V: Effective result / still unknown / new approval required
  V-->>U: Explain current status; reassure if waiting
  U->>V: Interrupt and correct the address
  V->>M: Preserve correction; stop reusing the old fact
  Note over V,B: Cancelling speech is not undoing a write; reconnecting is not renewed authorization
```

Text boxes describe application roles, not imitation vendor icons.

## 📊 ④ Cross-option matrix

| Dimension | Token real-time speech | Duration speech plus delegation | Separate cascade/hybrid |
| --- | --- | --- | --- |
| First meaningful audio | Unmeasured; separate first audio from useful answers | Unmeasured; separate reassurance from backend results | Unmeasured; component P95s do not add |
| Naturalness | Exact model/voice/language | Frontend voice and delegation transitions need listening tests | TTS and turn experience need listening tests |
| Script control | External validation and controlled playback where required | Frontend must not invent backend completion | Reviewable text is not zero-error speech |
| Tools | Verify tool support, cancellation and late results | Observe frontend and delegated backend separately | Observe STT, LLM, TTS and tools separately |
| Minute cost | Actual input/cached/output modalities and history | Actual audio seconds plus delegation tokens and media | STT, text tokens, TTS and media |
| Operations | Context, playback and business observability | Dual usage ledgers, delegation and maturity | More component seams and diagnosis |
| Long-call risks | Context, caching, truncation and information loss | Continuous audio billing and backend history/delegation | Text history also grows or loses information |

## 🧪 ⑤ TCO per 10,000 minutes, cache sensitivity and seven cards

Common teaching workload: 400 cases×25 minutes=**10,000 minutes**, 50 turns/case. Each turn assumes 500 fresh audio tokens and 750 output audio tokens; text includes 1,000 base, 100 fresh and 120 output tokens. Bounded audio retains four turns; the text cascade retains ten. Once older content appears, summaries recur every ten turns with 3,000 input and 500 output tokens. These are assumptions, not measured tokenization or speaking-rate conversions.

| Synthetic route | Models/speech and summaries | Common media, operations, review | Cohort TCO |
| --- | --- | --- | --- |
| Token speech, unbounded history | $7,694.00 | $1,100 | **$8,794.00** |
| Token speech, four turns+summary | $2,352.00 | $1,100 | **$3,452.00** |
| Separate cascade, ten text turns+summary | $619.52 | $1,100 | **$1,719.52** |
| Audio duration+delegation on 20% of turns | $1,224.80 | $1,100 | **$2,324.80** |

**Every rate is hypothetical USD, not a vendor quote.** Per million audio input/cached-input/output tokens: $32/$5/$64; text input/cached/output: $2/$0.20/$10. Assume 80% of historical audio receives cached pricing and no fresh audio does. STT is $0.02/minute; TTS is $20/million characters with 600 characters/turn. Common costs are $100 media, $500 operations and $500 human review.

The duration path assumes $0.12/audio-minute. Its 4,000 delegations each use 3,000 input tokens, including 1,000 cached tokens, and 200 output tokens: $24.80 backend cost. Do not add a second token-native frontend charge. This demonstrates separate meters, **not production suitability of a preview model or superior model quality**.

Under these rules, cumulative audio history is 612.5 million tokens unbounded versus 95 million with four retained turns. Changing assumed history caching from 80% to 0% produces **$22,024** and **$5,504** TCO respectively. This is input sensitivity, not observed cache hit rate or provider behavior. Summary quality, actual reuse and usage still need acceptance.

Capacity includes active sessions, simultaneous response generation and background tools/delegation. Ten tool-waiting sessions among 40 active sessions do not automatically cost zero. Use common tasks/corrections at 5/25/50-minute durations and 1/10/40 concurrent sessions. **Actual latency, quality and maximum concurrency remain unmeasured.**

[中文7-Card](../site/long-session-selection-cards.zh-CN.html) · [English](../site/long-session-selection-cards.html) · [Archived evidence](../experiments/voice-application-selection/long-session.report.json).

Reproduce: `node --test experiments/voice-application-selection/long-session.test.mjs`; regenerate: `node experiments/voice-application-selection/long-session-reports.mjs`.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Record exact model, API, deployment, language, voice and maturity rather than infer from branding.
- [ ] Separate token-native, duration-frontend, delegation and cascade meters.
- [ ] Obtain actual input/cached/output usage; do not silently assume 80% cache hits.
- [ ] Respect the selected model's context and truncation rules.
- [ ] Include summary cost and information loss; summaries are not free lossless compression.
- [ ] Test recent corrections, negation, references and unresolved issues over long calls.
- [ ] Independently verify identity, approval expiry, current case version and in-flight tools.
- [ ] Cancel stale playback; reconcile writes/refunds through business receipts rather than blind retries.
- [ ] Observe reassurance, useful answers, tool results and real completion separately.
- [ ] Require explicit risk/SLA approval for previews rather than making production promises.

### Sources, freshness and limitations

1. [Azure GPT Realtime interaction and model context](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio).
2. [Managed GPT-Live in Voice Live: metering, delegation, scope and preview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-gpt-live).
3. [Gemini Live exact-API session management](https://aistudio.google.com/docs/live-api/session-management).

> **Verified 2026-12-22. High confidence in documented boundaries; customer pricing, actual usage, production quality and latency remain unverified.** Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and contracts before commitments. AI-assisted research requires architecture, business, FinOps and risk approval.
