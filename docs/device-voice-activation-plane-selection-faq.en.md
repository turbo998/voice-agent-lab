# Device and showroom voice: push-to-talk, local wake detection or bounded cloud sessions?

> [中文](device-voice-activation-plane-selection-faq.md) | **English** · Checked 2026-12-23. Enterprise showroom/device read-only help and queries, not driving, locks or hazardous actuation. All fleet counts, usage and internal allocations are **synthetic**. Actual devices, wake events and model inference calls: 0.

## 📌 ① Executive selection summary

**Choose when a cloud conversation may start before choosing its speech model.** Explicit activation, local keyword detection, conversation turn detection and business identity solve different problems.

| Customer need | Consider first | Does not establish |
| --- | --- | --- |
| Clear start/end in a busy showroom | Visible button/touch activation and session state | No further permission, notice or usage reconciliation |
| Genuine hands-free requirement, manageable hardware | Separately qualified local wake engine, then bounded cloud session | Whole cloud client works on every MCU supported by the wake engine |
| Natural interruption/turn-taking | Qualified native or cascaded conversation | VAD is a branded wake phrase, identity check or business authority |
| All-day ambient interaction | Requalify the exact dedicated product, purpose and collection boundary | A model not intended for always-on becomes deployable through price arithmetic |

This adds **activation-plane and fleet-meter boundaries**. See [offline continuity](device-voice-offline-continuity-selection-faq.en.md) for disconnected help, reconnection and business reconciliation.

## 🎯 ② Customer and architect Q&A

### Q1: Why use a button or local wake detector if a duplex model already listens and interrupts?

Detecting speech inside a conversation is not permission for a showroom device to start capturing and transmitting. Explicit activation or a qualified local detector can define an **application session boundary**; appropriateness depends on the terminal, notice, purpose and product.

The checked `gemini-live-duplex-1` documentation says it is not intended for always-on applications.[4] Do not price 1,000 permanently connected devices as a deployable use of that profile. Do not generalize its restriction to every cloud speech product either. Native/cascade routes still need exact language, SDK, channel and purpose qualification.

### Q2: Does “on-device keyword model” establish “no audio goes to the cloud”?

No. Azure distinguishes **on-device keyword detection** from **cloud keyword verification**. Specific Speech SDK combinations can send audio to cloud verification and STT in parallel after the local event, together with necessary metadata.[1] A local component does not establish an offline pipeline.

Porcupine documents an offline-capable browser test, platform-specific custom models and a required secret AccessKey.[2] That describes the test's local processing, not every SDK's license checks, model distribution, business tools or telemetry. Verify the actual device's commercial rights, offline conditions, updates and network paths.

Azure describes no additional charge for particular Custom Keyword generation/on-device use with other Speech features, and no verification fee beyond STT. **That does not make STT, the complete device service or all third-party licenses free.**[1] Full offline ASR/TTS is a separate capability; Embedded Speech has distinct access and platform conditions.[3]

### Q3: Can a wake phrase authorize an order lookup for the current customer?

No. A wake event belongs to activation policy; VAD belongs to conversation turns. Business access separately checks trusted identity, tenant, allowed objects and current authorization. Neither a keyword “accepted” result nor speaker targeting establishes customer identity. Start with nonsensitive help; use independent authentication/confirmation for account data.

Stopping playback, closing the microphone and ending a billable cloud session also need separate state and reconciliation. A disconnected client with unconfirmed cloud closure does not establish released resources or no additional charges.

### Capability radar

The tracked issue is **combining cloud-duplex purpose/meter restrictions with device-local activation**, not presenting mature keyword recognition as a new launch. Available documentation is not actual SDK entitlement, production hardware validation or measured audio performance. Vendor “lightweight/high accuracy” descriptions are not our measurements.

## 🧭 ③ Decision tree, end-to-end architecture and sequence

```mermaid
flowchart TD
  A["Showroom / device voice entry"] --> B{"Hands-free activation actually required?"}
  B -- No --> P["Explicit button + visible ending state"]
  B -- Yes --> K["Review local engine, rights and exact local/cloud path"]
  K --> Q{"Hardware, experience and data boundary qualified?"}
  Q -- No --> P
  Q -- Yes --> C["Bounded user cloud session"]
  P --> C
  C --> M["Qualify exact native / cascade / hybrid purpose"]
  M --> R["Independent trusted identity and business permission"]
  R --> E["Confirmed closure and server usage reconciliation"]
```

```mermaid
flowchart LR
  U["User action / disclosed local activation"] --> D["Terminal: capture and session indication"]
  D --> B["Application control plane: device admission, session policy, identity"]
  B --> C["Bounded cloud session: native or STT + LLM + TTS"]
  C --> O["Playback / visible text"]
  C --> G["Business gateway: tenant, scope, current confirmation"]
  G --> S["Approved enterprise systems"]
  D --> L["Minimal state events, no default ambient recording retention"]
  C --> R["Cloud session and usage receipts"]
  R --> A["Settled / unsettled ledger"]
  L --> A
```

```mermaid
sequenceDiagram
  participant U as User
  participant D as Device
  participant B as Application control plane
  participant C as Cloud voice session
  U->>D: Button or local activation under approved policy
  D->>B: Request bounded session without inferring identity
  B->>C: Create session for a qualified purpose
  C-->>D: Converse; turn detection adds no authority
  U->>D: End interaction
  D->>C: Request closure
  D->>B: Report local state
  C-->>B: Session result and server usage, possibly delayed
  B-->>B: Reconcile; unknown closure is not zero cost
```

Rectangles describe application responsibilities, not substitute product icons. If SDK cloud verification is enabled, list it explicitly in the data flow rather than hiding it inside “local wake.”

## 📊 ④ Cross-option selection matrix

| Dimension | Explicit button + cloud | Qualified local wake + cloud | Persistent ambient cloud session |
| --- | --- | --- | --- |
| First speech/interruption | Unmeasured; includes session startup and actual terminal | Unmeasured; additionally test missed/false activation | Unmeasured; qualify exact permitted purpose first |
| Voice naturalness | Depends on conversation model/TTS, not button | Not determined by wake engine | Not determined by connection mode |
| Script control | Qualify native/cascade separately | Same | Same plus broader collection scope |
| Tools | Independent identity, object access and confirmation | Wake adds no business authority | Persistent connection adds none |
| Per-minute economics | Cloud usage plus device/application operation | Add actual engine rights, local operation and maintenance | Do not issue deployable quote for an ineligible purpose |
| Operations | UI, permissions, session lifecycle and ledger | Add platform models, distribution, updates and environments | Continuous-collection governance, capacity and cost exposure |
| Fit | Devices allowing explicit start | Real hands-free need and manageable terminal | Only after exact purpose-specific qualification |

LiveKit, Pipecat or a managed platform does not automatically settle activation policy. Verify SDK/platform compatibility with the actual terminal/session mode before comparing operations responsibility.

## 🧪 ⑤ Per 10,000 cloud minutes: three different meanings of idle

Synthetic fleet: 1,000 devices ×30 days ×8 hours/day ×60 = **14.4 million nominal device-window minutes**. Settled cloud audio is 10,000 minutes. The remaining 14.39 million are **outside that settled ledger**, not proof of microphone-off, no local processing or no unsettled bill.

| Declared component | Synthetic allocation / published component rate | Amount |
| --- | --- | --- |
| Named Gemini cloud audio session time | 10,000×published paid-tier $0.09/minute | $900 |
| Local activation integration/maintenance | Assumed $0.20/device/period, not SDK quote | $200 |
| Device/local operation allocation | Assumed $0.30/device/period, not measured power | $300 |
| Application runtime/access allocation | Assumed 10,000×$0.01/minute, not model fee | $100 |
| Fleet operations | Assumed period allocation | $500 |
| User support | Assumed period allocation | $200 |
| Declared partial plan | Includes hypothetical allocations | **$2,200** |

**Local device idle ≠ quiet cloud audio ≠ confirmed API standby.** Another 1,000 ordinary server-metered audio minutes produce $990 session time and $2,300 declared components. If those 1,000 minutes are actually confirmed as this API's supported WebRTC standby, the figures are $920/$2,230. The checked source does not support extending that standby discount to WebSocket. A mute button is not billing-state evidence.[4]

These are aggregated **bounded-session** fixtures, not a way to turn a non-always-on model into ambient listening. The fixture assumes a button or qualified local-only detector, with **cloud keyword verification/STT disabled**. Add the relevant Speech usage if enabling that combination; do not assume it is included in Gemini audio. Complete thinking fees, actual third-party commercial rights, device integration qualification and full contract TCO remain `null`. With two unconfirmed session closures/usage records, the final session-time total stays `null` even though the settled portion is $900. Unknown time is not zero.

Monthly minutes do not determine simultaneous fleet activation. Startup at 1/10/100 sessions, wake misses/false activation, end-to-end first speech and power are all **unmeasured**. Test actual hardware and business conditions, not local arithmetic as a substitute.

[English 7-card](../site/device-activation-selection-cards.html) · [中文](../site/device-activation-selection-cards.zh-CN.html) · [Archived synthetic inputs/calculations](../experiments/voice-application-selection/device-activation.report.json).

Reproduce: `node --test experiments/voice-application-selection/device-activation.test.mjs`; regenerate: `node experiments/voice-application-selection/device-activation-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Separate activation, capture, cloud conversation, playback and business authority.
- [ ] Make current collection/transmission/playback and ending understandable.
- [ ] Inventory SDK cloud verification/STT/metadata after local detection.
- [ ] Qualify engine platform models, commercial rights, offline and update conditions.
- [ ] Do not infer whole cloud-client support from wake-engine chip support.
- [ ] Never substitute keyword, VAD or speaker targeting for trusted identity/current authority.
- [ ] Qualify exact cloud model, endpoint, purpose and language, including always-on restrictions.
- [ ] Reconcile client mute/offline separately from server closure/standby.
- [ ] Keep unknown closure, thinking fees and third-party rights explicit, not zero.
- [ ] Measure device UX, power, false activation and concurrency before promising an SLA.

### Sources, freshness and limitations

1. [Microsoft Keyword recognition: local/cloud verification, STT and conditional pricing](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/keyword-recognition-overview).
2. [Picovoice Porcupine: platforms, AccessKey, local browser test and platform models](https://picovoice.ai/docs/porcupine/).
3. [Microsoft Embedded Speech: distinct product/access conditions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/embedded-speech).
4. [Gemini Live Duplex purpose and component pricing](https://aistudio.google.com/docs/models/gemini-live-duplex-1); [fixed component record checked during this shift](../experiments/voice-application-selection/release-qualification.mjs).

> **Verification dates are not release dates.** No hardware, license activation, microphone, real network or cloud session tested. Official capability descriptions do not establish this project's accuracy, legal compliance or deployability. AI-assisted research requires product, device, privacy and procurement review.
