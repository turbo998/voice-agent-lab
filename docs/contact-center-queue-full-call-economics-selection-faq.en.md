# Contact-center capacity and full-call economics FAQ: AI answering is not human availability

> [中文](contact-center-queue-full-call-economics-selection-faq.md) | **English** · Verified 2026-12-23. Official capability definitions plus **synthetic** queue/TCO arithmetic; no provider voice calls or customer data.

## 📌 ① Executive selection summary

**Price the complete customer journey before choosing the voice path; validate human overflow before promising AI scale.** Native speech, cascaded pipelines and managed agents all need a viable destination when a caller requests a human.

Native speech suits natural reception; compare Azure OpenAI GPT-Realtime and Gemini Live on the actual languages, tools and deployment options. A cascaded STT→LLM→TTS path exposes intermediate text for review and component replacement. Hybrid routing separates free conversation from approved wording, but adds routing, state transfer and reserved-capacity responsibilities. Text interception does not guarantee legal correctness or prove the caller heard the entire statement. Business authorization remains external.

This scenario costs **USD 2,176 per 10,000 connected customer minutes**, versus USD640 for initial AI alone. All rates are assumptions, not quotes. At 180 calls/hour, 12 mean AI sessions coexist with a modeled requirement for six available human seats.

## 🎯 ② Customer and architect Q&A

### Q1: Why does a few cents per AI minute produce a much larger proposal?

Ask which minute: caller connection, agent connection, STT connection, TTS characters, model tokens, telephony, human handling and recording retention use different meters. LiveKit explicitly separates agent, media, inference and observability resources, including individual rounding increments.[2]

An AI remaining connected to introduce a human creates overlapping agent time. The same second does not become two caller seconds, although multiple chargeable resources can coexist. “Free transfer” does not remove human operating costs.

### Q2: Does 100 new connections/minute mean a maximum of 100 simultaneous calls?

No. Current Azure Voice Live documentation lists 100 new connections/minute for S0 and a maximum 60-minute session. It states there is no separate Voice Live concurrency quota; simultaneous sessions also depend on duration and the underlying model deployment quota.[1] **This is not unlimited capacity and must not be applied to a direct Azure OpenAI Realtime deployment as if it used the same quota.**

LiveKit has agent-session and per-model limits. Pipecat Cloud runs one active session per instance: a larger compute profile does not make an instance multi-session, and a full `max-agents` pool rejects new starts with 429.[3][4] Validate telephony, media, model, business API and human capacity independently.

### Q3: If mean AI concurrency is 12, can I provision exactly 12?

No. `Arrival rate × average duration` estimates stationary mean occupancy, not burst capacity or the waiting-time tail. Here `180×4/60=12` mean AI sessions. A 20% handoff rate with five human minutes produces `180×20%×5/60=3 Erlangs` of human offered load.

Under explicitly assumed M/M/c conditions—Poisson arrivals, exponential service, homogeneous agents, unlimited waiting and no abandonment—the local calculation adds agents until **80% answered within 20 seconds and occupancy ≤85%**. It returns six seats, not three. This is planning, not a production guarantee. Add breaks/training/leave shrinkage, language skill fragmentation, redials, correlated bursts and real abandonment. Reassurance audio is not a human answer.

## 🧭 ③ Decision tree, reference architecture and interaction

```mermaid
flowchart TD
  A["Define journey and human-transfer conditions"] --> B{"Approved wording or strong text review required?"}
  B -- Yes --> C["Cascaded or hybrid controlled playback"]
  B -- No --> D["Compare native and cascaded PoCs"]
  C --> E{"Can human skills and business APIs absorb peak traffic?"}
  D --> E
  E -- No --> F["Admission, waiting or permitted callback; no false transfer claim"]
  E -- Yes --> G["Compare full costs and audible answers under equal load"]
```

```mermaid
flowchart LR
  U["Browser / mobile / telephone"] --> M["Media and channel access"]
  M --> O["Session orchestration: interruption, slow-tool reassurance, admission"]
  O --> N["Native realtime speech"]
  O --> C["STT → text policy → LLM → TTS"]
  N --> B["Business authorization, CRM, RAG and receipts"]
  C --> B
  O --> H["Skill-specific human queue and context handoff"]
  H --> B
  O --> E["Resource ledger / consent / recording and QA"]
```

Rectangles describe logical responsibilities, not invented vendor service icons. Media/model data planes are distinct from credential, policy, configuration and evidence control planes.

```mermaid
sequenceDiagram
  participant U as Caller
  participant O as Orchestrator
  participant B as Business system
  participant H as Human queue
  U->>O: Complex issue; request a human
  O->>B: Persist reviewable summary and unfinished operations
  O->>H: Request a language/skill-matched seat
  alt Seat confirmed available
    H-->>O: Seat and context receipt
    O-->>U: Introduce handoff; overlap begins
    H-->>U: Human takes over
    O->>O: Confirm AI disconnect and close its meter
  else Human pool full
    O-->>U: Truthful wait or permitted callback
    O->>O: Record wait/abandonment, not answered
  end
```

## 📊 ④ Cross-option decision matrix

| Dimension | Native realtime | Cascaded STT+LLM+TTS | Hybrid / managed agent |
| --- | --- | --- | --- |
| First audio / meaningful answer | Unmeasured; client-side clock | Unmeasured; do not sum stage P95s | Unmeasured; export comparable traces |
| Voice naturalness | Listening review per language | Independent TTS/brand-voice choice | Test the actual voice/model combination |
| Wording control | Prompt is not verbatim assurance | Review text and verify actual playback | Test controlled/free-path transition |
| Tool experience | Audio cancellation does not undo a write | Timeouts, idempotency and late outcomes | Align platform events with business receipts |
| Per-minute economics | Audio/tokens + media + access | STT/LLM/TTS + compute + media | Platform/model/media/access/support |
| Human overflow | Enterprise owns the full queue journey | Separate human skill pool | Contract must identify queue/seat owner |
| Operations | Fewer model seams; business integration remains | More components, easier independent replacement | Less deployment work; more contract/export review |

No unsupported price or naturalness ranking. New ACS designs must first review the [lifecycle FAQ](voice-platform-lifecycle-cutover-selection-faq.en.md); an old architecture diagram does not prove new-customer eligibility.

## 🧪 ⑤ Concurrency, TCO per 10,000 minutes and seven cards

**One denominator: 2,000 contacts, each initially four AI minutes; 20% then receive five human minutes.** That is 8,000 initial AI minutes + 2,000 human minutes = 10,000 customer minutes. A half-minute AI introduction after human connection adds 200 agent minutes, not more caller time.

| Synthetic cost | Calculation | USD |
| --- | --- | ---: |
| AI sessions | (8,000+200)×0.08 | 656 |
| Customer media connection | 10,000×0.01 | 100 |
| Human handling capacity value/cost | 2,000×0.50 | 1,000 |
| Fixed platform/integration allocation for the period | Assumption | 300 |
| Warm reserve for the period | Assumption | 120 |
| **Total per 10,000 caller minutes** | **Sum** | **2,176** |

All rates are teaching assumptions, not mapped to product quotes. Fixed allocations require a defined billing period. Human capacity value is not necessarily reducible cash. **Additional queue duration, PSTN, numbers, licenses, recording storage, retries, taxes and implementation are excluded and must be added for procurement**; this is not a complete supplier quotation.

The local model uses Erlang-B recurrence to derive Erlang-C for stable M/M/c queues without factorial overflow. At `a≥c` it returns instability and `null` service level, not invented zero-millisecond waits. Three arrival tiers and full outputs are sealed in JSON; no load was generated.

[Model and tests](../experiments/voice-economics/capacity.mjs) · [Sealed result](../experiments/voice-economics/capacity.en.report.json) · [English seven cards](../site/economics/capacity-cards.html) · [中文](../site/economics/capacity-cards.zh-CN.html).

Actual audio latency, P95, quality and production queue SLA remain `null/not_measured`. Card 6 states missing evidence instead of drawing fabricated latency bars.

## 🛠️ ⑥ Presales and release checklist

- [ ] Define caller, agent and media minutes and resolved-case denominators.
- [ ] Separate connection rate, media concurrency, model quotas, tools and humans.
- [ ] Replay bursts, redials and abandonment by language/skill.
- [ ] Distinguish human answered from reassurance audio or successful queue entry.
- [ ] Require context receipts and record AI disconnect/overlap intervals.
- [ ] Include breaks, training and leave shrinkage in scheduling.
- [ ] Quote access, numbers, licenses, recording, support, taxes and implementation.
- [ ] Compare native/cascaded/hybrid on the same noise, language, task and load.
- [ ] Retain client-clock timing, coverage and failed/abandoned denominators.
- [ ] Verify admission, callback permission, unknown-business reconciliation and rollback.

### Sources, freshness and daily capability observation

1. [Azure Speech quotas and Voice Live boundaries](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits).
2. [LiveKit Cloud resource metering and rounding](https://docs.livekit.io/deploy/admin/billing/).
3. [LiveKit per-model limits, sessions and cold starts](https://docs.livekit.io/deploy/admin/quotas-and-limits/).
4. [Pipecat Cloud instances, warm pools and 429](https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling).

**Capability observed today:** current LiveKit documentation describes multimodal turn detection and adaptive interruption as separate inference capabilities, with different Cloud-hosted inclusion versus self-hosted metering. Free framework licensing does not imply free operation.[2][3] Initial release date was not established; this is not claimed as a launch today or an industry-first.

> **Verified 2026-12-23.** High confidence in documented resource/quota definitions; customer eligibility, actual pricing and outcomes remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor contracts before quoting. AI-assisted; human review required for procurement and deployment.
