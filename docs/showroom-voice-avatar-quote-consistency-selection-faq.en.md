# Showroom voice-avatar selection: one quote snapshot before a more human voice

> [中文](showroom-voice-avatar-quote-consistency-selection-faq.md) | **English** · Verified 2026-12-20. For retail/ecommerce solution architects. AI-assisted research; all examples, rates and budgets are synthetic, not customer evidence or model tests.

## 📌 ① Executive selection summary

**Spoken price, product card and checkout must use one quote snapshot.** A lifelike avatar does not compensate for conflicting prices. Establish product version, region, currency, validity and eligibility before selecting voice and video.

Evaluate text-driven Azure TTS Avatar for approved scripts and brand voice. Evaluate Voice Live avatar integration for natural multimodal interaction.[1][2] ElevenLabs and Deepgram are speech options; **TTS alone is not a video avatar**. A separate video provider requires a verified audio-driving and interruption contract.[3][4]

Current documentation checks confirm Azure Avatar/Voice Live integration and browser constraints, and Foundry-versus-Speech resource differences.[1][2] Deepgram Aura's listed languages do not imply arbitrary Chinese brand-voice support.[4] This topic focuses on quote consistency, not another generic avatar overview.

## 🎯 ② Customer and architect Q&A

### Q1: Can the model read a product page, quote a price and place an order?

Pages may be stale or omit regional/member conditions. Use a versioned quote API with `quote_id, sku, currency, amount_minor, region, eligibility, expires_at`. The model can explain differences, not invent discounts or promise stock.

Speech, cards and checkout reference the same snapshot. Revalidate inventory, eligibility and expiry at checkout and obtain explicit confirmation. An expired quote requires a new quote, not a silent price change.

### Q2: How do old speech, lip movement and price stop when a shopper switches products?

Increment the business turn after product/region changes; cancel old audio, video and pending cards. Publish only current-turn quotes. Verify supported audio injection and interruption APIs before combining TTS with a video service.

Played speech cannot be recalled: state corrections clearly and show the current quote. Slow APIs need noncommittal waiting speech. Offline mode falls back to text or a human, not a loop of stale prices.

### Q3: How should cloning, open-source TTS and managed services be selected?

Evaluate cloning only with brand consent, defined language needs and legal approval. Do not clone shoppers' voices. Blind-test all candidates on the same terminology, accents and store noise.

CosyVoice/Fish Speech are self-hosting candidates, but code license, weight license, voice rights and GPU operations are separate questions.[5][6] No per-call API fee does not mean free. Test utilization and redundancy before claiming a self-hosted cost advantage.

## 🧭 ③ Decision, architecture and interaction

```mermaid
flowchart TD
  A["Showroom / ecommerce assistant"] --> B{"Realtime visual character required?"}
  B -- No --> C["Voice plus product cards first"]
  B -- Yes --> D{"Approved spoken wording required?"}
  D -- Yes --> E["Text-driven TTS avatar"]
  D -- No --> F["Validate native voice/avatar integration"]
  C --> G["Shared quote snapshot and confirmation gate"]
  E --> G
  F --> G
  G --> H["Current-turn speech, card and checkout agree"]
```

```mermaid
flowchart LR
  U["Shopper: browser / kiosk / mobile"] <--> O["Orchestrator: interruption, waiting, fallback"]
  O --> Q["Product/quote API: version, currency, eligibility, expiry"]
  Q --> P["Approved response plan: same quote_id"]
  P --> A["Azure Avatar or verified voice/video combination"]
  P --> C["Product and price card"]
  A --> U
  C --> U
  U --> X["Checkout: revalidate and confirm"]
  X --> Q
  O --> R["Consent, QA and minimized event log"]
```

```mermaid
sequenceDiagram
  participant U as Shopper
  participant O as Orchestrator
  participant Q as Quote service
  participant A as Audio/video output
  U->>O: Compare two products
  O->>Q: Region and eligibility quote
  O-->>U: Checking the offer
  Q->>O: Current snapshot
  O->>A: Same-turn speech, video and card
  U->>O: Interrupt; switch product
  O->>A: Cancel all previous-turn output
  O->>Q: Quote new product
  U->>O: Confirm purchase
  O->>Q: Revalidate eligibility, inventory and expiry
```

## 📊 ④ Selection matrix

| Dimension | Azure TTS Avatar / Voice Live | ElevenLabs / Deepgram plus separate avatar | CosyVoice / Fish Speech plus custom character |
| --- | --- | --- | --- |
| First audio/video | Unmeasured; instrument separately | Unmeasured; trace provider chain | Unmeasured; cold start/GPU queues |
| Naturalness | Language/configuration dependent | Model/voice/consent dependent | Model/hardware/sample dependent |
| Script control | Text-driven review; evaluate Voice Live separately | Reviewable TTS text, not factual correctness | Explicit text plus custom validation |
| Quote/tool experience | Enterprise owns snapshot and confirmation | Managed speech does not replace quote system | Entirely application-owned |
| Minute cost | Quote avatar, speech, model and resources | Quote TTS, video, injection and connections | GPU utilization, operations, licenses |
| Operations | Region/browser/integration checks | Cross-provider failure ownership | Highest hosting and quality responsibility |
| Fit | Microsoft stack and approved scripts | Brand-voice requirements plus integration capacity | Offline/control needs and sustained load |

This is a conditional architecture matrix, not a performance ranking. Validate real kiosk browsers and network conditions, not only a developer laptop.[1]

## 🧪 ⑤ 10,000-minute TCO, concurrency and 7-card evidence

**Synthetic** assumptions: 10,000 connected minutes, avatar actively speaking 40%, speech/model $0.08/connected minute, video $0.12/active minute, platform/logging $0.01/connected minute and $300 fixed operations.

Active-video billing totals `800+480+100+300=$1,680`. Full-connection video billing totals `800+1,200+100+300=$2,400`. The **$720** difference is a billing assumption, not model performance. Do not use $1,680 unless the contract actually bills active output.

Both omit voice rights, content production, taxes, payment fees, hardware and human maintenance; quote them separately. Voice-only is $1,200 under these assumptions. Actual conversion experiments must justify avatar ROI.

Fifty connected kiosks with 30% active speech average fifteen active streams, but may still require fifty connection slots. Fifteen is not peak demand; fifty is not approved quota. Self-hosted cost is `GPU-hours × hourly rate / delivered audio minutes`, plus redundancy and operations.

[Sealed synthetic acceptance report](../experiments/voice-application-selection/avatar.report.json) · [English 7-card](../site/avatar-selection-cards.html) · [中文](../site/avatar-selection-cards.zh-CN.html). Naturalness, latency and robustness are unmeasured.

## 🛠️ ⑥ Presales and launch checklist

- [ ] One quote ID drives speech/card/checkout, with region/currency/eligibility/expiry.
- [ ] Use integer minor currency units; do not let the model calculate promotions.
- [ ] Cancel old audio/video/cards after interruption or product/region changes.
- [ ] Explain expired/no-stock/slow-API cases and offer a human fallback.
- [ ] Revalidate and confirm at checkout; recommendations cannot charge a card.
- [ ] Verify audio-driving, stop and synchronization APIs for a separate avatar.
- [ ] Test actual kiosk browser, connectivity and media permissions.
- [ ] Review brand voice, likeness and model-weight licenses independently.
- [ ] Measure price-term accuracy, naturalness, first audio/frame and recovery.
- [ ] Itemize connection/output minutes, GPU utilization, people and licenses.

### Official sources

1. [Azure realtime TTS Avatar](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar).
2. [Voice Live guide](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to).
3. [ElevenAgents overview](https://elevenlabs.io/docs/eleven-agents/overview).
4. [Deepgram Aura voices/languages](https://developers.deepgram.com/docs/tts-models).
5. [CosyVoice](https://github.com/QwenAudio/CosyVoice).
6. [Fish Speech](https://github.com/fishaudio/fish-speech).

> Checked 2026-12-20: cited scope is supported, performance/pricing are unmeasured. Confirm current Azure regions, [pricing](https://azure.microsoft.com/pricing/calculator/) and model/voice rights before procurement.
