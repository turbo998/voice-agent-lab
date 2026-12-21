# Retail avatars: mute, standby, video-off, finished speech and ended sessions are different

> [中文](retail-avatar-session-accounting-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic usage/rates, no real media/invoices. First frame, voice quality, latency and costs unmeasured.

## 📌 ① Executive decision

Define lifecycles before comparing minute prices. Hidden components, muted microphones and completed utterances do not prove billing stopped. Close the actual services and reconcile termination/final usage; unknown close remains pending.

Camera video input is not avatar output. GPT-Live/Gemini input video does not itself generate a talking avatar. Azure TTS Avatar is text-driven; LiveKit avatar plugins use a separate participant consuming agent audio.[1–4] Verify the actual supported integration.

**Rechecked capability change:** the prior shift's Gemini material called standby coming soon. The current page documents WebRTC configuration and `media.standby/media.active`; WebSocket support follows later.[3] This is a documentation-boundary change, not account access or measured functionality. Preserve prior reports with their access dates.

## 🎯 ② Customer and architect Q&A

### Q1: Why can a muted kiosk still incur charges?

Lower-rate state depends on provider configuration/events, not volume or visibility. OpenAI documents mute and backend waiting as potentially active; stopping camera sharing does not close voice.[2]

Provide explicit end interaction and close avatar/voice/task work according to their contracts. Do not rely on always-on customer identification for idle management.

### Q2: Should periodic cumulative usage values be added?

No. Cumulative 100 then 150 seconds means 150, not 250. Track actual service ID, sequence, exclusive buckets, lifecycle and final usage. Duplicate events are idempotent; stale snapshots are explicit; conflicting/decreasing totals require reconciliation.

Normalize provider definitions: if total audio includes video, convert before adding. Known accrued cost is not a complete invoice without final data and separate model/tools/avatar meters.

### Q3: Azure, native voice plus plugins, or fully managed avatar?

Evaluate supported Azure combinations for approved branded wording. For native duplex plus an avatar, verify SDK, audio injection, interruption, join/first-frame and sync. Avoid duplicate ordinary-agent audio alongside avatar audio.[4]

Azure recommends explicit close to avoid extra costs and documents idle/connection boundaries.[1] These are not customer SLAs. Managed runtime does not eliminate per-leg, reconnect, brand-license or concurrency costs.

## 🧭 ③ Lifecycle and reference architecture

![Official Azure avatar-lifecycle reference](../site/workflows/lifecycle-architecture.svg)

This is Azure text-driven avatar, not an assertion that arbitrary GPT-Live audio drives Azure TTS Avatar. [Icon provenance](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["User pauses/leaves"] --> B{"Provider confirms standby?"}
  B -- Yes --> C["Meter actual standby"]
  B -- No --> D["Still active or explicit close"]
  C --> E{"Interaction finished?"}
  D --> E
  E -- Yes --> F["Close voice/avatar; handle backend tasks"]
  F --> G{"Confirmed termination and final usage?"}
  G -- No --> H["Keep uncertain/pending; query original session"]
  G -- Yes --> I["Idempotent settlement, no cumulative double count"]
```

```mermaid
sequenceDiagram
  participant U as Kiosk page
  participant V as Voice service
  participant A as Avatar
  participant L as Usage ledger
  U->>V: Mute
  V-->>L: Still active, not implied standby
  U->>V: Supported end operation
  U->>A: Close actual avatar connection
  V-->>L: End known; final usage may follow
  L->>L: Retain pending settlement
  V-->>L: Final cumulative usage
  L->>L: Replace total, settle idempotently
```

## 📊 ④ Selection matrix

| Dimension | Azure TTS Avatar/supported Voice Live | Native voice + avatar plugin | Managed commercial avatar |
| --- | --- | --- | --- |
| Ingress | Text/supported speech integration | Input video versus output service | Actual app/web/phone combination |
| Timing/quality | Unmeasured frame/audio/sync | Unmeasured worker-join readiness | Unmeasured customer path |
| Wording | Approved text; business facts separate | Open dialogue plus controlled segments | Verify actual playback/stop |
| Lifecycles | Voice/avatar/tasks separately | Multiple providers/workers/backend | Managed does not imply simultaneous close |
| Observability | IDs/end/cumulative usage/reconnect | Each layer; avoid duplicate media | Export full usage/termination evidence |
| Cost | Speech/avatar/custom voices/hosting | Session/input video/output/backend/media | Plans/models/concurrency/brand/content |
| Operations | Supported combinations, still governance | Most flexibility/integration | Less setup, product constraints |

## 🧪 ⑤ 10,000-minute budget and settlement

**Synthetic, not quoted:** active 7,000min × $0.10; confirmed standby 3,000 × $0.02; separate avatar 4,000 × $0.12; backend $150, operations $200, people $500, fixed $300: **$2,390**. The assumed combination must actually be supported.

If standby is unavailable and 3,000 minutes stay active, the difference is $240. This does not establish equivalent experience. Taxes/content/voice/likeness/hardware/unincluded bandwidth remain additional.

**Synthetic startup budget:** creation 600ms, avatar readiness 900ms, first approved audio 300ms. Respect actual dependencies. Measure start→frame, question-end→audio, stop→termination, termination→final usage separately; all are unmeasured.

Fifty connected kiosks at 40% interaction average twenty active conversations, but the avatar product may still maintain fifty connections. Models, participants, subscriptions and backend work have separate capacities.

[Cumulative model](../experiments/enterprise-voice-workflows/lifecycle.mjs) and [workbench](../site/workflows/lifecycle.html) test duplicates/order, decreasing counters, unknown/end/final. Adapt actual provider usage/finance contracts; fields are not universally shared.

[English 7-card synthetic evidence](../site/workflows/lifecycle-cards.html) · [中文](../site/workflows/lifecycle-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Separate camera input from avatar output.
- [ ] Verify actual model/plugin/SDK audio-driving and stop support.
- [ ] Distinguish mute/hidden/standby/ended states.
- [ ] Close resources, not just DOM elements.
- [ ] Handle backend cancellation independently.
- [ ] Replace cumulative totals; reject contradictions.
- [ ] Keep unknown termination/final usage pending.
- [ ] Avoid duplicate agent/avatar audio.
- [ ] Itemize active/standby/video/backend/brand/license costs.
- [ ] Test real terminals/noise/idle/reconnect/start bursts before SLAs.

### Sources and change record

1. [Azure realtime avatar/close](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar).
2. [GPT-Live usage/mute](https://developers.openai.com/api/docs/guides/voice-latency-cost?api=live).
3. [Gemini current standby](https://aistudio.google.com/docs/models/gemini-live-duplex-1#standby-billing).
4. [LiveKit avatar participant](https://docs.livekit.io/agents/models/avatar/).

> Checked 2026-12-22. The [prior FAQ](native-managed-speech-business-routing-selection-faq.en.md) reflects its earlier access date. A documentation change is not a successful live test. Recheck Azure [pricing](https://azure.microsoft.com/pricing/calculator/), regions and terms.
