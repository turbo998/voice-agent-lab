# Retail Voice + Avatar FAQ: longer dwell time does not establish payback

> [中文](retail-avatar-funnel-unit-economics-selection-faq.md) | **English** · Verified 2026-12-24. Official product/meter boundaries and **synthetic** funnel economics; no shoppers, orders or measured conversion effects.

## 📌 ① Executive selection summary

**First build a voice guide that answers product facts and performs authorized business tasks; then test whether adding an avatar creates value.** Visual presence is a business hypothesis, not conversion evidence.

Voice/text fallback suits low bandwidth and short tasks. Azure Speech Avatar supports text-driven presentation and voice integration. LiveAvatar FULL/LITE have different managed-service boundaries. Tavus CVI supplies managed realtime video conversations. A video-minute price alone cannot compare these fairly.[1][3][4]

This scenario adds USD2,387.50 and needs **approximately 60 additional orders per 10,000 assigned visitors at USD40 contribution/order**, or **0.5969 percentage points** of absolute conversion lift. These are assumptions, not a supplier ROI promise.

## 🎯 ② Customer and architect Q&A

### Q1: If shoppers stay longer and talk more, is that better?

Longer sessions can also mean repetition, loading problems or difficulty finding products. Define the outcome: authorized leads, verified resolution, settled order contribution or satisfaction. Dwell time is not a substitute.

Predefine eligible visitors and maintain stable assignment to voice-only versus avatar experiences. Non-starters, video failures, abandonment and voice-only fallback remain in their assigned groups. Reporting only completed avatar conversations removes failures. Predefine attribution windows, cross-device rules, returns and simultaneous promotions; do not introduce biometric identification to repair attribution.

### Q2: Is a silent avatar free?

Not universally. Azure charges TTS separately and defines connection lifecycle behavior; close unnecessary connections rather than merely hiding UI.[1][2] Verify active/standby states on the exact API.

LiveAvatar currently meters session minutes by FULL/LITE credit rate. LITE excludes external STT/LLM/TTS and infrastructure; custom LLM usage in FULL can also be separately billed.[3] Tavus starts usage when the conversation is created and its PAL waits in the room, occupying concurrency until completion or timeout.[4] **Frontend preparation, waiting, silence and ending cannot be normalized with one vendor-independent slogan.**

### Q3: Is the most realistic 4K avatar always the best guide?

Consider display, viewing distance, brand rights, connectivity and task. Azure distinguishes Video and Photo Avatars; VASA-2 is preview and realtime-only. That does not make every avatar 4K-capable or give all models the same background features.[1][2]

An inventory question should not wait for video. Verify image/voice rights, AI disclosure, captions, keyboard support and a route for users who decline a camera. Azure's text-driven avatar output does not require collecting the shopper's camera merely to show the avatar. Visual recognition needs a separate purpose and consent, not silent scope expansion.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  A["Showroom / commerce guide"] --> B{"Explicit measurable visual-value hypothesis?"}
  B -- No --> V["Start with voice and text"]
  B -- Yes --> C{"Rights, device and network eligible?"}
  C -- No --> V
  C -- Yes --> D["Text-driven avatar or managed video agent"]
  D --> E["Stable cohorts; compare complete costs and settled contribution"]
  E --> F{"Incremental contribution covers extra cost and UX passes?"}
  F -- No --> V
  F -- Yes --> G["Phased expansion with voice/text fallback"]
```

```mermaid
flowchart LR
  U["Shopper web / kiosk"] --> X["AI disclosure / consent / accessible UI"]
  X --> O["Session orchestration and assignment"]
  O --> A["Native or cascaded voice"]
  A --> P["Product / price / stock facts and authorized business"]
  A --> V["Optional avatar video rendering"]
  V --> X
  O --> E["Lifecycle meters, failures and fallback"]
  P --> B["Authorized settled order and return outcomes"]
  E --> T["Independent incremental contribution evaluation"]
  B --> T
```

Logical boxes are not vendor product icons. Audio/video data planes remain distinct from assignment, business authority, brand assets and evidence control planes.

```mermaid
sequenceDiagram
  participant U as Eligible visitor
  participant E as Assignment/session service
  participant V as Optional avatar
  participant B as Product/order system
  U->>E: Start guide with fixed assignment
  E->>V: Start video only when needed
  alt Video available
    V-->>U: Audible answer and presentation
  else Video fails or is declined
    E-->>U: Voice/text fallback; keep original assignment
  end
  E->>B: Authorized query / confirmed business action
  B-->>E: Independent business receipt
  E->>V: End and reconcile chargeable interval
  B-->>E: Settled outcome within declared window
```

## 📊 ④ Cross-option decision matrix

| Dimension | Voice/text only | Azure Speech Avatar integration | Managed video agent |
| --- | --- | --- | --- |
| Audio/video readiness | Audio unmeasured; no video startup | Measure audio and video separately | Measure joining, first audio and video |
| Naturalness | Voice listening review | Voice, lip sync and motion separately | Actual language/character combination |
| Wording control | Cascade text review; native separately tested | Text-driven does not establish factual truth | Verify managed/BYO models and business control |
| Tools | Shared business facts and receipts | Video cannot bypass price/order confirmation | Connector authority and exported outcomes |
| Per-minute economics | Voice, media, business systems | Video + separate voice + possible customization/hosting | Credits/plan/mode + excluded providers |
| Operations | Fewer media components | More renderer/client lifecycle work | Less self-building; contract/concurrency diligence |
| Value acceptance | Verified resolution/authorized orders | Same-cohort incremental contribution and UX | Same population, including failure and fallback |

Normalize included models, access, media, start/stop events, quotas and overage before comparing Azure, Tavus or LiveAvatar modes.[1][3][4] No unsupported realism or latency ranking is offered.

## 🧪 ⑤ Concurrency, TCO per 10,000 conversation minutes and seven cards

Each arm has **10,000 assigned visitors**, assumed 25% engagement and three minutes/session: 7,500 customer conversation minutes. Engagement is held equal to isolate video cost. A real experiment may change engagement, but must not retrospectively change assignment denominators.

| Synthetic cost | Voice only | Voice + avatar |
| --- | ---: | ---: |
| Voice path: 7,500×USD0.08 | 600 | 600 |
| Active video: (7,500+2,500×0.5)×USD0.25 | 0 | 2,187.50 |
| Fixed allocation for the period | 150 | 350 |
| Total USD / assigned cohort | **750** | **3,137.50** |
| USD / 10,000 customer conversation minutes | **1,000** | **4,183.33** |

All rates and behavior are assumptions, not product quotes. Custom image/voice, training, terminals, network, licenses, inventory integration, labor, taxes and implementation are excluded. The assumed voice path already includes selected STT/LLM/TTS; **do not add TTS a second time**.

Break-even is `2,387.50/(10,000×40)=0.00596875`, or **0.596875 percentage points**, not a 59.7% relative gain. Assuming 4%→5% gives $4,000 additional contribution and $1,612.50 after additional cost. That is neither an observation nor a significance conclusion.

Increasing extra active time from 0.5 to 1.5 minutes/session raises additional cost to $3,012.50 and required lift to 0.753125 points. Twenty simultaneously active video sessions need corresponding renderer capacity; monthly visitors do not determine peak concurrency, and unclosed waiting sessions must be counted.

[Local model](../experiments/voice-economics/avatar-funnel.mjs) · [Sealed assumptions](../experiments/voice-economics/avatar-funnel.en.report.json) · [English seven cards](../site/economics/avatar-funnel-cards.html) · [中文](../site/economics/avatar-funnel-cards.zh-CN.html).

## 🛠️ ⑥ Presales and release checklist

- [ ] Define business outcome, incremental contribution and minimum UX.
- [ ] Retain assigned groups through non-start, failure and fallback.
- [ ] Predefine attribution window, returns and concurrent campaigns.
- [ ] Itemize voice, video, models, media, plans and external providers.
- [ ] Reconcile lifecycle events; hidden/silent is not disconnected.
- [ ] Exercise peak rendering, startup, closure and credit exhaustion.
- [ ] Ground price and order state in business receipts.
- [ ] Verify AI disclosure, image/voice rights and camera purpose.
- [ ] Provide captions, keyboard and voice/text fallback without forced video.
- [ ] Keep efficacy/latency/naturalness unmeasured until controlled evaluation.

### Sources, freshness and daily capability observation

1. [Azure Avatar types, VASA models and separate TTS billing](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/what-is-text-to-speech-avatar).
2. [Azure realtime avatar platforms, closure and model differences](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar).
3. [LiveAvatar credits and FULL/LITE inclusion](https://docs.liveavatar.com/docs/faq/credits).
4. [Tavus CVI waiting, billing start and concurrency](https://docs.tavus.io/sections/conversational-video-interface/conversation/overview).

**Observed this round:** Azure documentation distinguishes VASA-1 and VASA-2 preview with different realtime/batch, character and background support. LiveAvatar separates video rendering from BYO speech in LITE. Select combinations and responsibility boundaries, not only visual realism. No claim of a launch today.

> **Verified 2026-12-24.** Official mechanisms are supported; customer eligibility, contract pricing, conversion, quality and latency remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor contracts. AI-assisted; business experiments and procurement require human review.
