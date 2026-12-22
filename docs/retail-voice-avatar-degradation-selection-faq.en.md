# Retail avatars: video should enhance the experience, not become the service's single point of failure

> [中文](retail-voice-avatar-degradation-selection-faq.md) | **English** · Sources checked 2026-12-22. Budgets and local presentation fixtures are **synthetic**. Models, lip-sync and sales conversion are unmeasured.

## 📌 ① Executive selection summary

**Build a voice/text shopping assistant that works independently, then decide which sessions merit a real-time avatar.** An unavailable face must not erase the authorized basket, current quote or service progress, nor automatically replay a purchase.

| Route | Initial fit | Additional verification |
| --- | --- | --- |
| Voice plus product cards | Mobile, constrained bandwidth, accessibility or broad service coverage | Consistent voice/text content and a silent-reading option |
| Azure Speech text-driven Avatar | Reviewable answer text with synchronized synthesized voice/video | Exact voice, language, browser, region and lifecycle |
| Voice Live integrated Avatar | Managed speech sessions with synchronized avatar output | Exact model/voice/avatar combination and avatar-specific quotas |
| Independent video layer such as LiveAvatar | Existing voice agent and orchestration to retain | FULL/LITE responsibility, plugin support, cancellation and billing on both sides |

These integrations have different input and ownership contracts. **Text input support does not establish support for arbitrary native-model audio driving that avatar.**[1]–[4]

## 🎯 ② Customer and architect Q&A

### Q1: Must customers restart if the avatar freezes?

No. Keep business sessions in a separate control layer; presentation owns current text, audio and video readiness. On avatar failure or denied admission, explicitly switch to voice. If audio is unavailable, provide text or an assistance route rather than pretending a live conversation continues.

Stop old audio/video producers before switching so the same answer does not play from two paths. **Stopping playback and closing a billable remote session are separate operations.** Azure's example explicitly advises closing the connection when finished to avoid extra costs.[1] Hiding or muting a video element does not prove remote closure.

### Q2: Can an existing voice agent accept a universal avatar plugin?

First determine its input and responsibility. Azure Speech Avatar synthesizes audio/video from text. Voice Live offers an integrated avatar configuration and synchronized output path.[1][2] LiveAvatar distinguishes FULL conversation management from LITE/plugin video-layer paths, with integration entrypoints for hosted agents and frameworks including LiveKit/Pipecat.[4]

That does not make every voice/model interchangeable or every plugin equivalent for interruption, data handling, brand rights and operations. Verify native-audio support, whether video failure affects speech, who cancels queued output and who closes the remote session. Do not duplicate FULL-managed capabilities using the LITE-style additive budget below.

### Q3: If the speech platform serves 60 people, can its avatars also serve 60?

Not automatically. Connection creation, established sessions, model quotas, video services and client playback have different constraints. The current Azure page lists Voice Live creation at 100 connections/minute and session length up to 60 minutes, while explicitly applying avatar-specific limits to avatars. Real-time avatar defaults list two new connections/minute, 30-minute speaking connections and five-minute idle connections.[3] **100/minute is not 100 concurrent sessions; the Voice Live limit does not override the avatar limit.**

These are documented defaults/limits, not approved enterprise capacity or load-test results. Opening-hour or event-start bursts require quota planning and voice/text fallback, not unlimited reconnect attempts.

### Capability radar

The useful 2026-12-22 observation is to compare **Voice Live integrated avatars and an external audio-driven video layer as distinct ownership models**. LiveAvatar documents existing-agent integration routes; Voice Live documents integrated avatars with limited regional availability.[2][4] This is neither a same-day launch claim nor proof of interoperability in this project.

## 🧭 ③ Decision tree, architecture and interaction sequence

```mermaid
flowchart TD
  A["Showroom / commerce assistant"] --> B{"Does the customer want and support video?"}
  B -- No --> V["Voice + product cards / text"]
  B -- Yes --> C{"Healthy video path and explicit admission?"}
  C -- No_or_unknown --> V
  C -- Yes --> D{"Existing voice agent to retain?"}
  D -- Yes --> E["Verify independent video audio/plugin support"]
  D -- No --> F["Evaluate text Avatar or Voice Live integration"]
  E --> G["Independent business state and one active playback path"]
  F --> G
  V --> G
```

```mermaid
flowchart LR
  U["Mobile / showroom display / browser"] --> C["Application session and notice"]
  C --> B["Business control: products, inventory, quotes and authorized actions"]
  B --> R["Current publishable answer"]
  R --> V["Voice / text baseline"]
  R --> T["Reviewable text → Speech Avatar"]
  R --> L["Voice Live integrated speech and avatar"]
  R --> X["Existing voice agent → independent video"]
  V --> P["Client: one active audio path, product cards and fallback notice"]
  T --> P
  L --> P
  X --> P
  P --> O["Separate playback, visual readiness, remote closure and business evidence"]
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant C as Session control
  participant A as Avatar presentation
  participant V as Voice/text baseline
  participant B as Business system
  U->>C: Ask for product and current price
  C->>B: Authorized read
  B-->>C: Current quote and expiry
  C->>A: Request answer presentation
  A-->>C: Video not ready / admission denied
  C->>A: Cancel old playback and request closure; reconcile separately
  C->>V: Present the same answer revision and quote card
  V-->>U: Explain voice-only service
  Note over C,B: Presentation switches do not replay order, payment or inventory writes
```

Text rectangles describe application responsibilities, not substitute product icons.

## 📊 ④ Cross-option matrix

| Dimension | Voice/text baseline | Text or Voice Live integrated Avatar | Existing agent plus independent video |
| --- | --- | --- | --- |
| Audio/visual latency | Unmeasured; no video-readiness dependency | Measure first audio, first frame, synchronization and reconnects separately | Also measure cross-service buffering and failure propagation |
| Naturalness | Exact speech model, voice and language | Also expressions and awkward pauses | Do not infer combined quality from one component |
| Script control | Approved text/business results plus playback evidence | Text offers a review seam; integrated paths need verification | Video must present authorized audio, not invent facts |
| Tools | Integrate business systems | Rendering must not authorize orders | Business control remains in the agent/application |
| Minute cost | Speech, media, operations and people | Determine whether speech and avatar are bundled | Agent/video fees, connection/hold and delivery |
| Operations | Fewer presentation components | Rendering, lifecycle and browser compatibility | Cross-provider cancellation, observability and reconciliation |
| Fallback | Text/assistance | Voice with preserved business state | Prove video failure cannot disable the entire speech service |

Human likeness does not establish satisfaction, sales uplift or compliance.

## 🧪 ⑤ TCO per 10,000 AI shopping minutes, capacity and seven cards

Assume 2,500 sessions×four minutes=**10,000 AI shopping minutes**. Of 1,000 avatar requests, plan to admit 800; other sessions remain voice-only. Each avatar adds 0.25 billable setup minutes. Human assistance is 125 six-minute cases after AI handling.

| Synthetic budget | Voice only | Selective avatar | Avatar throughout |
| --- | --- | --- | --- |
| AI shopping minutes | 10,000 | 10,000 | 10,000 |
| Billed avatar minutes | 0 | 800×4.25=3,400 | 2,500×4.25=10,625 |
| Speech, base delivery, human and operations | $1,825 | $1,825 | $1,825 |
| Avatar video+extra delivery+integration | $0 | $914 | $2,431.25 |
| Cohort TCO | **$1,825** | **$2,739** | **$4,256.25** |

**All USD rates are hypothetical:** speech intelligence $0.08/minute, base delivery $0.005/minute, avatar-video-only $0.20/minute and extra video delivery $0.01/minute; $600 operations, $200 additional avatar integration allocation, and 750 human minutes×$0.50. The video rate explicitly excludes speech intelligence. Rebuild the bill for a FULL managed conversation package rather than mechanically adding a second speech fee.

Wanting an avatar is neither successful service nor a sale. The 200 unadmitted requests remain in the AI service workload; actual completion, experience and sales effects are unknown. Selective and full-video options change coverage: **this is not a measured savings experiment with equivalent experiences**.

An independent peak snapshot assumes 60 active conversations, 30 avatar requests and 12 ready slots: 12 avatar admissions and **18 voice fallbacks**. This is not a failure rate derived from monthly admission proportions. Test 10/30/60 conversation tiers, startup bursts, slow tools, backgrounded pages, interruption, frozen video, unknown closure and fallback. Actual audio/first-frame/synchronization evidence remains `null/not_measured`.

[中文7-Card](../site/showroom-degradation-selection-cards.zh-CN.html) · [English](../site/showroom-degradation-selection-cards.html) · [Archived evidence](../experiments/voice-application-selection/showroom-degradation.report.json).

Reproduce: `node --test experiments/voice-application-selection/showroom-degradation.test.mjs`; regenerate: `node experiments/voice-application-selection/showroom-degradation-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Define avatar value through customer tasks, not video activation as a sales metric.
- [ ] Voice/text can independently complete authorized service workflows.
- [ ] Verify exact text/audio input, model, voice, avatar, language and region combinations.
- [ ] Check creation rate, session duration, model capacity and approved quotas separately.
- [ ] Maintain one active audio producer and cancel queued outputs on both sides.
- [ ] Keep the same business revision across presentation switches; never duplicate orders or payments.
- [ ] Expose degraded service clearly instead of displaying a silent face as healthy service.
- [ ] Obtain remote-close evidence; unknown closure does not release capacity or establish stopped billing.
- [ ] Check likeness/voice rights, notice and custom-asset eligibility.
- [ ] Include setup/hold, delivery, operations, people and bundle inclusions in TCO.

### Sources, freshness and limitations

1. [Azure real-time text-to-speech Avatar](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar): text input, browsers, lifecycle and closure.
2. [Voice Live integrated Avatar](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to#azure-text-to-speech-avatar): synchronized output and region caveat.
3. [Azure Speech quotas and limits](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits): separate Voice Live/avatar constraints.
4. [LiveAvatar official integration paths](https://docs.liveavatar.com/): FULL, LITE, connectors and plugins.

> **Verified 2026-12-22. High confidence in documented boundaries; customer quotas, prices, model experience and conversion are unverified.** Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor contracts before commitments. AI-assisted research requires architecture, brand, operations and procurement approval.
