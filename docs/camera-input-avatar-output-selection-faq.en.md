# Multimodal shopping assistants: letting AI see a product and letting customers see an avatar are different capabilities

> [中文](camera-input-avatar-output-selection-faq.md) | **English** · Checked 2026-12-23. **Synthetic** workloads and cited published component rates—not customer quotes, camera experiments or model benchmarks. No capture, inference or cross-vendor integration was performed.

## 📌 ① Executive selection summary

**Camera is input; avatar is output.** They are separate purchases, meters and permissions.

| Customer task | Reasonable starting point | Unnecessary forced capability |
| --- | --- | --- |
| Inventory, orders or specifications | Voice, product cards and business queries | Neither camera nor avatar is necessarily required |
| “Look at this label” | User-initiated image/short visual input | No generated avatar required |
| Branded showroom guide | Qualified speech/text plus avatar output | No customer camera required |
| See products while presenting an avatar | Qualify both directions and meters | A plugin name is not complete interoperability proof |

Native, cascade and hybrid architectures can participate. Decide direction and business value before exact models, APIs and renderers.

## 🎯 ② Customer and architect Q&A

### Q1: Does an onscreen avatar mean AI can see the customer's product?

No. Azure text-to-speech Avatar converts text into a talking audiovisual presentation; Voice Live offers synchronized avatar output.[3] An animated mouth does not prove a speech model received a product image or recognized it correctly.

Conversely, Gemini Live Duplex 1 documents continuous audiovisual input and audio/transcript output, not automatic avatar video generation.[1] GPT Realtime 2.1 documents separately billed image input. Configure actual conversation input through its API; do not infer arbitrary video frame rates or visual-understanding SLA from that feature.[2]

### Q2: Can customers watch an avatar without turning on their camera?

Design **voice input plus avatar output**. Do not require camera permission for avatar playback. Continue with voice, cards and business queries without claiming to have seen the customer's device.

Review camera consent, product/screen-data purpose, avatar likeness, brand voice and processor terms separately. Ask whether one user-provided image suffices before continuous visual input. Do not default to always-on collection of bystanders merely because a model accepts video.[1]

### Q3: Does native video pricing include an avatar? What about LITE/FULL?

No. The specified Gemini audio-video session rate covers its input processing and speech interaction, not an external avatar renderer. LiveAvatar LITE provides video rendering/streaming with your STT/LLM/TTS/platform billed separately. FULL manages default conversational components; custom LLM use can add external bills.[4]

Do not duplicate FULL-managed defaults with a second native speech fee, or treat LITE credits as a complete agent price. **The ledger below does not prove Gemini Live Duplex 1 works with the current LiveAvatar connector/API combination.** A generic “Gemini supported” label does not qualify every model/API.

### Capability radar

The useful observation is the difference among GPT Realtime 2.1 image units, Gemini Live Duplex 1's one-FPS input/audio output, Voice Live avatar output and independent LITE/FULL responsibilities.[1]–[4] This is a December 23 source check, not a launch announcement or measured vendor-demo latency.

## 🧭 ③ Decision tree, two-direction architecture and sequence

```mermaid
flowchart TD
  A["Retail / showroom voice assistant"] --> B{"Must the task see a product or screen?"}
  B -- No --> V["Do not request customer camera"]
  B -- Yes --> C["User-initiated image/short video with separate permission"]
  V --> D{"Is an onscreen guide needed?"}
  C --> D
  D -- No --> E["Audio answer plus product cards"]
  D -- Yes --> F["Qualified voice/text → avatar output"]
  E --> G["Independently verify business facts, permissions and quotes"]
  F --> G
```

```mermaid
flowchart LR
  subgraph IN["Input: what the customer lets AI see"]
    U["Customer voice"] --> A["Speech/multimodal orchestration"]
    C["Authorized image / short camera input"] --> M["Model qualified for that image/video input"]
    M --> A
  end
  A --> B["CRM / catalog / approved facts and quotes"]
  B --> R["Current publishable answer"]
  subgraph OUT["Output: how the customer receives it"]
    R --> T["Speech plus cards"]
    R --> V["Independently qualified avatar renderer"]
    V --> D["Onscreen audio/video"]
  end
  P["Camera consent, data scope, likeness/voice rights"] -. "Review separately" .-> IN
  P -. "Not the same permission" .-> OUT
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant C as Client
  participant A as Voice/vision agent
  participant B as Product system
  participant V as Avatar output
  U->>C: Voice only; choose an avatar
  C->>A: Voice request without customer camera
  A->>B: Authorized product query
  B-->>A: Current facts/prices
  A->>V: Render the approved answer independently
  V-->>U: Speech and onscreen guide
  U->>C: Later choose to share a label
  C->>A: Current authorized visual request
  A-->>U: Confirm recognized candidate; image is not business authorization
```

Text rectangles describe application roles, not substitute product icons. Reuse the [visual-evidence workbench](visual-voice-support-evidence-selection-faq.en.md) for current-frame, revocation and cross-session controls. This guide adds direction/meter boundaries rather than duplicating that logic; current official documentation governs actual model/API support.

## 📊 ④ Compare the same layer only after identifying the purchase

| Dimension | GPT Realtime 2.1 image+speech | Gemini Live Duplex 1 | Speech/Voice Live Avatar | Independent LiveAvatar LITE |
| --- | --- | --- | --- | --- |
| Direction | Images in a speech conversation | Continuous AV input, audio/transcript output | Avatar audiovisual output | Video layer for an external voice agent |
| First audio/frame | Unmeasured | Unmeasured | Output frame/synchronization unmeasured | Exact agent/plugin combination unmeasured |
| Naturalness | Exact voice/language | English-optimized; qualify other languages | Test voice, appearance and pauses separately | Qualify cross-service prosody/lip-sync |
| Script control | Separate recognition candidates from facts | Vision does not approve business actions | Present approved answers, not product facts | Match content and business revision |
| Tools/integration | Exact API/deployment | Do not copy older Live API settings | Avatar enablement is not visual understanding | Generic connector name does not qualify every new API/model |
| Cost | Actual image/audio/cache units | Session time plus thinking/etc. | Verify avatar/voice inclusions | Plan, credits, overage; speech separate |
| Operations | Source, speech and tool evidence | Input, lifecycle and notice | Connections, closure and rendering | Cancellation, connections, bills and permissions on both sides |

This explains different layers, not a best-model ranking. One FPS is not an action-recognition or OCR-accuracy promise.

## 🧪 ⑤ Per 10,000 speech minutes: input USD, output credits and complete TCO

Synthetic workload in one billing month: 10,000 billed speech minutes, with 2,000 input-video minutes planned at the documented one FPS: **120,000 frames**, while actual captured frames remain zero. Separately meter 4,000 **billable avatar minutes**. Input/output intervals may overlap; do not sum them into one video-duration meter.

The specified Gemini model currently lists $0.09/audio-minute and $0.105/audio-video-minute. Adding 2,000 input-video minutes changes session components from $900 to **$930**. The **$30 does not buy avatar output**; thinking and other fees remain unknown.[1]

LiveAvatar lists one credit/minute for LITE. Essential's published $99 base, 1,100 base credits and $0.095/overage-credit produce `99+(4000-1100)×0.095=$374.50` **assuming overage is explicitly authorized**. Like vendor examples, exclude ten bonus credits. The local calculator does not enable account settings.[4]

| Architecture scenario | Planned camera frames | Avatar credits | Known component accrual estimate |
| --- | --- | --- | --- |
| Voice only; no avatar plan | 0 | 0 | $900 |
| See products; no avatar | 120,000 | 0 | $930 |
| Avatar; no camera | 0 | 4,000 | $1,274.50 |
| Camera and avatar | 120,000 | 4,000 | $1,304.50 |

This is **arithmetic across two specified public component ledgers**, not integration proof, complete model cost or a project quote. LiveAvatar overage invoices use $100 increments. Balances, rounding, taxes, other platforms/media, operations and thinking need reconciliation, so `actualInvoiceUsd` and `completeTcoUsd` remain `null`.

Without overage, 4,000 credits exceed this example's Essential base by 2,900. Do not price fully delivered service as $99. Conversely, an already-purchased subscription retains its base fee at zero usage; that is different from no subscription. Monthly credit coverage does not establish instant starts, balance or concurrent capacity.[4]

Phone-based visual collaboration needs a customer-initiated qualified app/page, not an imaginary camera on the voice channel. Accept product recognition, fact retrieval, actual speech, avatar first frame and synchronization separately. Effects/latency at 1/10/40 sessions remain unmeasured.

[中文7-Card](../site/multimodal-directions-selection-cards.zh-CN.html) · [English](../site/multimodal-directions-selection-cards.html) · [Archived quadrants and budget](../experiments/voice-application-selection/multimodal-directions.report.json).

Reproduce: `node --test experiments/voice-application-selection/multimodal-directions.test.mjs`; regenerate: `node experiments/voice-application-selection/multimodal-directions-reports.mjs`.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Choose visual input, avatar output or both through a concrete customer task.
- [ ] Never require camera permission simply to watch an avatar.
- [ ] Qualify exact model, API, language, voice, avatar mode and connector.
- [ ] Do not infer frame rate, visual SLA or accuracy from image-input support.
- [ ] Avoid always-on defaults; explain purpose, bystanders, stopping and retention.
- [ ] Confirm recognition against customers/catalogs; images do not grant identity or write authority.
- [ ] Meter input video, image requests, avatar minutes, credits and speech separately.
- [ ] Check LITE/FULL inclusions instead of duplicating managed defaults.
- [ ] Reconcile base fees, bonuses, overage authorization/increments and actual balances.
- [ ] Qualify interoperability, data scope, rights, experience and full quotes before launch.

### Sources, freshness and limitations

1. [Gemini Live Duplex 1 input/output and pricing](https://aistudio.google.com/docs/models/gemini-live-duplex-1).
2. [Azure GPT Realtime 2.1 and separate image billing](https://learn.microsoft.com/en-us/azure/foundry/openai/concepts/realtime-2) and [conversation image input](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio#conversation-flow).
3. [Voice Live avatar output and photo-avatar scope](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to#azure-text-to-speech-avatar).
4. [LiveAvatar LITE/FULL, plans, credits and billing scope](https://docs.liveavatar.com/docs/faq/credits.md).

> **Verified 2026-12-23. Medium confidence: public capability/rate sources are available; integration, customer eligibility, final contracts and performance remain unverified.** Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and current vendor terms before commitments. AI-assisted research requires architecture, brand, privacy, operations and procurement review.
