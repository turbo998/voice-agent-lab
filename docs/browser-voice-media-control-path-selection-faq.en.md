# Enterprise browser voice: provider-direct media, session proxy or an application media relay?

> [中文](browser-voice-media-control-path-selection-faq.md) | **English** · Checked 2026-12-23. Website support, in-product assistants and showroom web clients. Budgets/control states are **synthetic**; no microphones, real calls, token issuance or model requests.

## 📌 ① Executive selection summary

**Backend-assisted setup does not mean audio passes through your backend.** Draw media, trusted control and observation separately before accepting media-relay responsibility.

| Design | Own backend responsibility | Fit |
| --- | --- | --- |
| Azure Realtime short-lived client access, direct media | Application identity/admission, business tools, optional server control | Custom UI without owning audio processing |
| Azure Realtime session proxy plus sideband | Session setup, control/observation; **not audio forwarding by that proxy** | Backend ownership of setup and trusted control |
| Own media relay/agent process | Receive/process media as designed, plus capacity and operations | A justified media-processing/orchestration need |
| Managed browser SDK | Managed call runtime; enterprise still owns business authority | Fast productization within platform/API/commercial constraints |

“Direct” means **not through your own application media relay**, not physically relay-free networking, no provider processing or no retention. See [processing boundaries](enterprise-voice-processing-boundary-selection-faq.en.md) for regional/storage qualification.

## 🎯 ② Customer and architect Q&A

### Q1: Must we forward all audio to keep service credentials and business tools on the backend?

No. Azure documents short-lived client access and session-proxy WebRTC setup. The proxy handles setup while audio still flows between browser and Azure. A separate trusted server-side sideband can observe events/change session settings.[1]

**Session proxy, sideband and media relay are different responsibilities.** That sideband excludes input/output audio payloads; do not draw it as an existing raw-recording collection layer. If you genuinely need own media processing, qualify its entire path, processing, storage and capacity rather than adding a relay merely to obtain server control.

Event filtering is not audio filtering. Enabled filters can hide certain error/completion events from the browser, so its event list is not the full server state. Capture required control/audit evidence through an appropriate trusted path.[1] Do not transplant this contract to GPT-Live, Voice Live or another Gemini API.

### Q2: Why can the customer hear the agent while the supervisor's transcript is unavailable?

Media, trusted control and transcript are separate states. Retell's current Web Call documentation describes live transcripts as disabled by default and using a separate monitoring connection. Failure of that optional connection can leave audio running without firing call `onError`.[2] No call-error callback does not establish complete required evidence.

The fixture **holds controlled business review requiring a transcript** when that channel is lost, while preserving observed live audio. Optional-caption loss remains a warning rather than fabricated audio failure or a blanket requirement to stop every business process. This is a declared application policy, **not a promise of vendor-enforced automatic suspension**.

Likewise, an SDK public key, allowed domain, room participant ID or client metadata is not enterprise customer identity. Business gateways still check trusted login, tenant, object scope and current confirmation. Do not copy a development token service into production identity design.

### Q3: Aren't LiveKit, Pipecat and managed SDKs all browser-direct?

The **destination** differs. LiveKit Session coordinates token fetching, room connection and agent dispatch, then frontend/agent media and data interaction; production authentication still needs an appropriate backend.[3][4] Pipecat clients connect to a running/deployed bot: static client hosting does not eliminate bot runtime cost. Its current React CLI template and new Pipecat UI also use different component APIs.[5]

Retell's Web SDK connects to a managed call runtime. Current docs allow public-key web call creation under domain/other configured policies while private API keys stay server-side.[2] Reduced self-operation does not remove enterprise tool authority, evidence states or commercial boundaries.

This repository pins `retell-client-js-sdk@3.0.2`. Its inspected exports include both `RetellClient` and legacy `RetellWebClient`.[6] The latest release at check was `v3.0.5`, published 2026-12-09—not today.[7] **Do not infer incompatibility from class names or automatically upgrade production dependencies.** Type-export inspection is not live-call interoperability.

### Capability radar

This round tracks current frontend Session/SDK, trusted sideband and independent-observation capabilities. They permit different control/media placement, not a measured latency/capacity claim. Verification is not a launch date. Historical fixed-recovery, zero-second identity or universal minimum-price claims are not evidence here.

## 🧭 ③ Decision tree, contrasting architecture and sequence

```mermaid
flowchart TD
  A["Enterprise web voice"] --> B{"Own raw-media processing required?"}
  B -- No --> C{"Exact product supports browser media access?"}
  C -- Yes --> D["Session-admission backend + direct provider media"]
  C -- No --> Q["Qualified managed SDK or requalify design"]
  B -- Yes --> R["Own media/agent runtime + capacity/data-flow acceptance"]
  D --> O["Separate trusted control and required observation"]
  Q --> O
  R --> O
  O --> G["Business identity, object scope and current confirmation"]
  G --> E["End-to-end business acceptance and complete fees"]
```

```mermaid
flowchart LR
  subgraph DIRECT["Direct media + application control"]
    B["Browser"] <--> P["Model / managed media service"]
    B --> C["Application admission / identity backend"]
    C <--> O["Product-supported trusted control / observation"]
    O <--> P
    C --> T["Business tool gateway"]
  end
  subgraph RELAY["Own media runtime"]
    B2["Browser"] <--> M["Own media / agent process"]
    M <--> P2["Model / speech service"]
    M --> T2["Business tool gateway"]
    M --> V["Media capacity, runtime and observation"]
  end
```

```mermaid
sequenceDiagram
  participant U as User
  participant B as Browser
  participant C as Application control
  participant P as Qualified speech service
  participant O as Required observation
  U->>B: Explicitly start
  B->>C: Request admission through trusted application session
  C->>P: Set up the exact qualified product contract
  P-->>B: Connect media
  C->>O: Check required control/evidence paths
  P-->>B: Audio continues
  O-->>C: Required transcript lost/unknown
  C-->>B: Show audio state and evidence gap separately
  C-->>C: Apply declared hold policy, no invented automatic recovery
```

Rectangles describe application responsibilities, not vendor icons. Products' session/control interfaces are not interchangeable.

## 📊 ④ Cross-option selection matrix

| Dimension | Direct provider media + backend control | Own media/agent process | Managed web SDK |
| --- | --- | --- | --- |
| First speech/interruption | Unmeasured; fewer application nodes alone do not prove speed | Unmeasured; do not add component P95s | Unmeasured; exact SDK/model/region |
| Naturalness | Selected model/voice | Not automatically improved by relay ownership | Platform's available models/voices |
| Script control | Trusted server policy/tool checks | Customizable processing with own correctness burden | Qualify platform controls/version/tools |
| Tools/observation | Product-specific sideband/transcript qualification | Media possession is not business-result confirmation | Audio, live transcript and final results can differ |
| Per-minute economics | Model/platform plus control plane | Add media runtime/egress, capacity headroom and operations | Explicit inclusions and extra model/channel fees |
| Operations | Admission, identity, tools, required observation | Additional media-process scaling | Less self-operation, platform/API/commercial constraints |
| Fit | Supported product, no own raw-media requirement | Justified media-processing/orchestration need | Fast productization with accepted managed boundaries |

Neither WebRTC nor WebSocket names alone establish fixed quality, price or eligibility. Compare the whole officially supported application design, not transport rankings.

## 🧪 ⑤ Own infrastructure per 10,000 minutes: specify the layer

**All rates/allocations below are hypothetical, not Azure, LiveKit, Pipecat or Retell quotes.** The fixture has 10,000 cloud minutes and an independently planned peak of 40 sessions. It compares an application setup/control backend with adding an own media relay—not complete provider TCO.

| Assumed component | No own media relay | With own media relay |
| --- | --- | --- |
| Setup/control runtime | $80 | $80 |
| Business-tool allocation | $150 | $150 |
| Control outbound | 2GB×$0.08 = $0.16 | $0.16 |
| Common operations | $300 | $300 |
| Own media outbound | Path disabled: $0 | Declared 20GB×$0.08 = $1.60 |
| Media runtime | Path disabled: $0 | 10,000×$0.015 = $150 |
| Extra media operations | Path disabled: $0 | $200 |
| Declared infrastructure plan | **$530.16** | **$881.76** |

20GB is a **synthetic aggregate own-media outbound allocation**, not a codec-derived estimate or provider bill. The $351.60 increment holds only for these assumptions. Direct media zeroes the **disabled own media relay**, not control traffic or external service processing.

Model quotes, actual managed-platform fees and complete contract TCO remain `null`, not free. Add the selected provider/model/governance scope to obtain a complete estimate. Even zero audio usage need not eliminate retained application/operations allocations.

First speech, interruption, control recovery and business completion at 1/10/40 sessions are unmeasured, as is relay capacity per worker. Measure end-to-end distributions, failures and coverage before sizing; see [procurement evidence](enterprise-voice-procurement-evidence-selection-faq.en.md).

[English 7-card](../site/browser-path-selection-cards.html) · [中文](../site/browser-path-selection-cards.zh-CN.html) · [Archived assumptions/state fixtures](../experiments/voice-application-selection/browser-path.report.json).

Reproduce: `node --test experiments/voice-application-selection/browser-path.test.mjs`; regenerate: `node experiments/voice-application-selection/browser-path-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Draw media, setup, trusted control, transcript and business results separately.
- [ ] Do not label a session proxy/sideband as own media forwarding or recording.
- [ ] Keep private service credentials in trusted backends; use exact official client mechanisms.
- [ ] Never infer business identity/object access from SDK public keys, metadata or room IDs.
- [ ] Separate development token services from production admission; qualify actual SDK/model/API.
- [ ] Define required versus optional observation-loss policy; live audio cannot erase unknown state.
- [ ] Check complete contracts when old/new SDK APIs coexist, not class names alone.
- [ ] Disabled paths may be zero; unknown provider fees may not.
- [ ] Size control, media and business workloads separately; monthly minutes are not peak capacity.
- [ ] Measure UX/recovery; no zero-second identity, fixed recovery or universal cheapest-price promise.

### Sources, freshness and limitations

1. [Microsoft: Realtime WebRTC setup, session proxy and sideband](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio-webrtc).
2. [Retell: Web Call, public keys and separate live transcript](https://docs.retellai.com/deploy/web-call).
3. [LiveKit: Session lifecycle, media and state](https://docs.livekit.io/frontends/build/sessions/).
4. [LiveKit: development/production authentication responsibilities](https://docs.livekit.io/frontends/build/authentication.md).
5. [Pipecat: client, bot and current CLI/UI boundaries](https://docs.pipecat.ai/client/get-started/quickstart).
6. [Repository dependency pin](../package.json); [Retell v3.0.2 exports](https://github.com/RetellAI/retell-client-js-sdk/blob/v3.0.2/src/index.ts), Git blob `a6f99620931d7a4be4f900c1e72ed95825178f2e`. Exports inspected, no SDK source copied.
7. [Latest Retell client release at check: v3.0.5](https://github.com/RetellAI/retell-client-js-sdk/releases/tag/v3.0.5).

> **Documentation confidence: medium, each product claim grounded in its official source; combined deployment/performance unverified.** Checked 2026-12-23, not a vendor SLA or model confidence score. Azure capabilities/prices change: check the [official calculator](https://azure.microsoft.com/pricing/calculator/) and contract before commitments. All example prices are hypothetical. AI-assisted research requires application, identity, network, operations and procurement review.
