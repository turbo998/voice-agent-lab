# Device voice continuity: offline assistance does not authorize offline business actions

> [中文](device-voice-offline-continuity-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted architecture research for device help, queries and service continuity—not driving, safety-critical control or emergency execution. Workloads/budgets are synthetic; hardware/models are untested.

## 📌 ① Executive selection summary

**Cloud handles open conversation and current business facts; offline capability is explicitly restricted.** Approved manuals, local read-only state and help prompts can remain available. Offline service cannot pretend it verified current warranty, orders or authorization. Reconnect must refresh identity/facts and obtain current confirmation for business writes.

Embedded Speech, ordinary Speech containers and approved disconnected containers differ.[1–3] Embedded access/platform support is limited; ordinary containers still require metering connectivity; disconnected use needs separate approval/commitment licensing. Whisper is recognition, not a complete realtime agent or identity service.[4]

Current Embedded Speech documentation lists Python/Go support but excludes their `HybridSpeechConfig` support.[1] Embedded support does not imply automatic hybrid switching in every SDK. Gemini resumption/compression also depends on API/model,[5] not automatic business-transaction recovery.

## 🎯 ② Customer and architect Q&A

### Q1: How can offline speech avoid presenting stale information as current?

Version local knowledge/state with synchronization time and device scope. Say “based on the last synchronized information.” Warranty eligibility, orders, remote permissions and current prices require online verification. Expired identity proofs cannot remain authorization.

Allow only reviewed help/read-only intents locally. Unknown demands receive explicit limits. Keep safety-critical execution outside an open voice model and retain established official/human channels.

### Q2: Can reconnect automatically replay unfinished requests?

No. Audio replay is not transaction recovery. Retain minimal pending intent and a request ID, not durable credentials. Refresh session/authorization; read current state before proceeding. Reconfirm writes and use business idempotency keys.

Changed intent/account invalidates pending work. If prior execution is uncertain, query its status rather than retrying irreversible operations. Model context recovery cannot reconstruct missing compliance recording.

### Q3: Edge model, container or cloud—how should value be assessed?

Define offline functions, memory/power and language needs first. Restricted manuals can be local; open multimodal reasoning, current RAG and business systems favor cloud. Reduced functionality is not equivalent performance at lower cost.

Whisper/CosyVoice are component candidates, not complete state/authorization solutions. Desktop GPU real-time factors do not establish device end-to-end latency or capacity. Test cold start, power, noise and long operation.

## 🧭 ③ Decision, edge/cloud architecture and recovery

```mermaid
flowchart TD
  A["Device voice requirement"] --> B{"What must remain offline?"}
  B -- Manuals/read-only --> C["Restricted offline help with versions"]
  B -- Current business/open conversation --> D["Cloud with explicit offline fallback"]
  B -- Fully disconnected deployment --> E["Verify embedded/disconnected access and platform"]
  C --> F["No automatic cloud business writes"]
  E --> F
  D --> G["Refresh identity/facts on reconnect"]
  F --> G
  G --> H["Current confirmation, idempotency and explicit result"]
```

```mermaid
flowchart LR
  U["Device user"] <--> R["Local router: connectivity/version/authority"]
  R --> L["Offline recognition/TTS and approved help"]
  R --> C["Cloud native/cascade"]
  C --> B["Current identity, business RAG and CRM"]
  R --> P["Minimal pending intent and request ID"]
  P --> G["Reconnect gate: refresh and reconfirm"]
  G --> B
  L --> S["Read-only local state; no actuator control"]
  R --> A["Consent, retention/deletion and audit"]
```

```mermaid
sequenceDiagram
  participant U as User
  participant D as Device
  participant C as Cloud
  participant B as Business system
  U->>D: Check warranty and request support ticket
  D->>C: Authorized current request
  C--xD: Connectivity fails; execution uncertain
  D-->>U: Explain limits and offer approved help
  D->>D: Retain pending intent, no write replay
  D->>C: Reconnect; refresh authority and request status
  C->>B: Query prior execution by request ID
  C-->>U: Explain current result; reconfirm if needed
```

## 📊 ④ Selection matrix

| Dimension | Cloud native/cascade | Azure Embedded / approved disconnected | Custom edge recognition/TTS/help |
| --- | --- | --- | --- |
| First audio | Unmeasured; network/tools | Unmeasured; SDK/hardware | Unmeasured; cold start/power/noise |
| Naturalness | Selected service/language | Local voice/support/license | Weights, voice rights and device |
| Wording control | Approved text/business plan | Reviewed local help | Custom knowledge/intent limits |
| Tools | Current facts under authorization | Offline is not current cloud authority | Restricted reads; no automatic write recovery |
| Cost | Audio/token/channel/operations | License/commitment/device/maintenance | Hardware, licenses and operations |
| Operations | Cloud governance/recovery | SDK/platform/distribution | Model/hardware/OTA/business controls |
| Fit | Open dialogue/current RAG | Approved offline/device scenarios | Restricted functionality with engineering ownership |

Ordinary metered containers cannot be quoted as fully disconnected capability.[2][3]

## 🧪 ⑤ 10,000-minute cost, concurrency and 7-card evidence

**Synthetic:** 10,000 interaction minutes; cloud speech $0.09/min, runtime $0.015/min, $300 fixed gives `900+150+300=$1,350`.

Hybrid assumes 60% cloud and 40% restricted offline help, local amortization $0.005/offline minute and $500 fixed: `540+20+150+500=$1,210`. The $140 difference does not prove equivalent capability: offline functions are reduced. Higher local fixed cost/cloud share can remove the advantage.

Rates are not Azure/hardware quotes. Device procurement, power, OTA, licensing and data operations are additional. Disconnected commitment pricing cannot be replaced by this per-minute assumption.

1,000 devices at 5% mean activity give fifty interactions; 60% cloud share gives thirty mean cloud sessions. These are not peaks. Concentrated reconnects require admission control, queues and explicit fallback.

[Sealed synthetic report](../experiments/voice-application-selection/device.report.json) · [English 7-card](../site/device-selection-cards.html) · [中文](../site/device-selection-cards.zh-CN.html). Edge latency, naturalness and recovery rates remain unmeasured.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Approve offline functions; no claims of current cloud facts/authority offline.
- [ ] Verify Embedded access, SDK/platform, distribution and disconnected licenses.
- [ ] Preserve ordinary-container metering requirements.
- [ ] Version and timestamp local data; explain stale information.
- [ ] Refresh identity/facts; do not reuse obsolete confirmations.
- [ ] Query uncertain execution by request ID; reconfirm idempotent writes.
- [ ] Invalidate pending work on changed intent/account; no audio replay as execution.
- [ ] Keep safety-critical controls outside open models; retain official/human channels.
- [ ] Measure cold start, noise, power, endurance and reconnect bursts.
- [ ] Itemize functionality differences, hardware, maintenance and recovery load.

### Official sources

1. [Azure Embedded Speech](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/embedded-speech).
2. [Speech containers](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-container-howto).
3. [Disconnected containers](https://learn.microsoft.com/en-us/azure/ai-services/containers/disconnected-containers).
4. [OpenAI Whisper](https://github.com/openai/whisper).
5. [Gemini Live session management](https://aistudio.google.com/docs/live-api/session-management).

> Checked 2026-12-20/21. Cited support scope is sourced; hardware, cost and recovery behavior are untested. Recheck Azure pricing/regions/licenses and the [Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before procurement.
