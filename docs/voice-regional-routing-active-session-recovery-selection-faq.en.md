# Regional voice resilience FAQ: routing new calls does not migrate active conversations

> [中文](voice-regional-routing-active-session-recovery-selection-faq.md) | **English** · Verified 2026-12-24. Official region/session boundaries plus **synthetic** planning and an offline workbench; no real outage, telephone traffic or recovery-time measurements.

## 📌 ① Executive selection summary

**Design new-call routing, active-session recovery and business-result reconciliation separately.** DNS, gateways and agent-region routing address only part of new connection handling; they do not automatically move model context, played audio, identity or in-flight business.

Single-region suits bounded workloads that tolerate manual recovery. Warm standby suits organizations that prequalify an allowed backup and exercise it. Active-active requires continuously verified paths and stronger operational governance. None automatically guarantees zero interruption or duplicate-free actions.

This study keeps the same reviewed voice profile. **It covers regional routing and active-session recovery, not switching model/TTS components.** Actual RTO, RPO and first-audio latency remain `null`.

## 🎯 ② Customer and architect Q&A

### Q1: Why don't a cross-region gateway and backup model make conversation seamless?

A complete path needs access/media, agent, model, tools, identity, business state and storage. A same-named backup model does not establish matching version, voice, quota, connector authority or data.

Azure Realtime describes a new connection as starting a new session; that is not proof of arbitrary cross-resource/region migration.[5] Foundry's HA guide explicitly says Foundry itself supplies no automatic failover/DR and that dependencies need mode-specific design.[7] Gateway routing guidance is not active-audio, model-state or transaction migration.

Define interruption messaging, new connection establishment, permitted-summary recovery and business reconciliation. Use documented SDK session-resume capabilities only within their verified scope, not as a blanket regional-outage guarantee.

### Q2: Does region pinning provide both residency and automatic nearest-region failover?

Those goals can conflict. LiveKit network pinning is separate from agent deployment and project data region; pinning does not imply automatic routing to an unapproved nearby region.[1][2]

Its current EU guide independently covers media, agents, inference, observability data, telephony and external storage. Provider plugins and Cloud Inference do not share one control.[6] **One region label does not prove end-to-end processing compliance.**

Pipecat regional endpoints must match regional agents, with regional secret requirements; the application chooses the region.[3] Processing permission is a hard gate, not something to relax during an outage.

### Q3: If the user reconnects without hearing the last result, can we submit again?

No. Media recovery and business retry are distinct. Reconcile the original operation ID against its authoritative ledger. Unknown outcomes remain pending/unknown rather than becoming new replacement operations.

Old agents can return late or resume after recovery. Implement actual single-writer/lease or equivalent controls, output fencing, revision checks and idempotency. The local planner **implements none of those production mechanisms**; it makes the no-replay boundary explicit.

Failback should gradually move new traffic while healthy sessions drain in place, rather than interrupting customers again to restore a preferred topology.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  I["Persistent primary-region failure"] --> K{"New call or active session?"}
  K -- New --> P{"Allowed region, reviewed profile and complete capacity?"}
  P -- No --> H["Bounded wait / permitted callback / human process"]
  P -- Yes --> N["Create session only after atomic admission"]
  K -- Active --> R["Trusted identity and context recovery"]
  R --> B{"Original business outcome reconciled?"}
  B -- Unknown --> U["Keep original operation ID; reconcile, do not replay"]
  B -- Known --> A["Resume under current authority"]
  U --> A
```

```mermaid
flowchart LR
  C["Web / app / phone entry"] --> G["New-call routing and permitted regions"]
  G --> A["Primary complete path: media / agent / reviewed model"]
  G --> B["Backup complete path: media / agent / same reviewed model"]
  A --> T["Shared/recoverable business ledger: operation ID / owner / revision"]
  B --> T
  A --> E["Permitted summary, playback boundary and configuration evidence"]
  B --> E
  H["Health, quota, identity and processing-policy control plane"] --> G
  H --> A
  H --> B
  T --> R["Separate active-session recovery and reconciliation"]
  E --> R
```

Logical boxes are not vendor icons. Business replication, summaries, recordings and model state have distinct recovery responsibilities.

```mermaid
sequenceDiagram
  participant U as Customer
  participant O as Original session
  participant R as Routing/recovery
  participant N as Permitted backup
  participant B as Business ledger
  O->>B: Original submission; outcome may be unknown
  O--xU: Customer-visible interruption
  R->>R: Stop new primary admission; preserve healthy sessions
  R->>N: Check permission, reviewed profile and whole-path capacity
  U->>R: Reconnect through trusted recovery
  R->>B: Reconcile original operation and old writer
  B-->>R: Known outcome / still unknown
  R->>N: Restore permitted context without replaying unknown writes
  N-->>U: Explicit recovery message and truthful business state
```

## 📊 ④ Cross-option decision matrix

| Dimension | Single region | Warm standby | Active-active |
| --- | --- | --- | --- |
| Audio/recovery latency | Normal audio unmeasured; separate outage recovery | Measure startup/admission/recovery | Measure both normal paths and recovery |
| Naturalness | Fixed-profile listening | Same profile still needs backup validation | Continuously check drift |
| Wording control | Common business gate | Recovery/unknown-outcome templates | Regional policy/revision consistency |
| Tools/in-flight work | Regional dependencies may also fail | Reconcile original operation and fence old writer | Explicit multi-writer governance |
| Per-minute economics | Voice + regional fixed + exercises | Normal voice + spare capacity/state/exercises | Shared voice + two-region capacity/state/exercises |
| Operations | Fewer deployments, recovery still needed | Periodically prove backup readiness | More complex, both paths continuously exercised |

| Platform capability | Documented boundary | Does not establish |
| --- | --- | --- |
| LiveKit network pinning | Separate from agent/project data regions | Full-stack residency or arbitrary regional failover |
| LiveKit multiregion agents | Regional deployments/explicit dispatch; default choice can depend on capacity | Seamless active-session movement |
| Pipecat regions | Matching application/agent/endpoint/secrets | Complete DR by changing one URL |
| Azure Speech custom-resource recovery | Prepare secondary resources/models/endpoints/quotas | A Voice Live/Realtime active-session guarantee |
| Foundry HA guide | Design by deployment and dependencies | Unified automatic agent/database/audio recovery |

Azure Speech's recovery guide covers specific Speech resources/custom models; do not promote its illustrative recovery timings or redirection language into a whole-agent RTO.[4]

## 🧪 ⑤ TCO per 10,000 minutes, backup capacity and seven cards

**Synthetic monthly scenario:** 10,000 total production minutes at USD0.08/minute=$800. Two regions do not double-count the same production minute.

| Synthetic USD/month | Single | Warm standby | Active-active |
| --- | ---: | ---: | ---: |
| Production voice | 800 | 800 | 800 |
| Primary fixed | 200 | 200 | 200 |
| Backup fixed/capacity | 0 | 200 | 200 |
| Replicated/coordinated state | 0 | 100 | 150 |
| Period exercise allocation | 100 | 150 | 200 |
| **Total / 10,000 production minutes** | **1,100** | **1,450** | **1,550** |

No profile represents a vendor. Telephony/numbers, cross-region transfer, model reservations, custom-voice endpoints, identity, storage, labor, support, tax and business loss remain to quote. Additional incident processing/context reconstruction must not disappear into normal production minutes.

Synthetic backup budgets of80 media,60 agents,40 model sessions and50 new starts allow at most40 complete paths in the same planning burst. Of100 new requests,60 still need other compliant handling. **This is static planning, not atomic reservation, connected calls or measured concurrency.**

The [offline interactive workbench](../site/economics/regional-workbench.html) changes primary failure, region permission, profile, model quota, recovery and unknown-business state without making external requests.

[Model](../experiments/voice-economics/regional.mjs) · [Sealed assumptions](../experiments/voice-economics/regional.en.report.json) · [English seven cards](../site/economics/regional-cards.html) · [中文](../site/economics/regional-cards.zh-CN.html).

## 🛠️ ⑥ Presales and release checklist

- [ ] Define new-call, active-session and business-result RTO/RPO separately.
- [ ] Approve media, agents, inference, tools, identity, storage and telephony regions.
- [ ] Prequalify backup model/voice/policy/tool versions and authority.
- [ ] Verify remaining connection-rate, session, model and business API budgets.
- [ ] Atomically admit after candidate planning; health is not reservation.
- [ ] Recover trusted identity, minimal context and interruption messaging.
- [ ] Reconcile original operations, unknown outcomes, old writers and late output.
- [ ] Gradually fail back new traffic without disrupting healthy sessions.
- [ ] Exercise depleted quotas, permission failures, data dependencies and failed recovery.
- [ ] Keep unmeasured RTO/RPO/audio metrics null; no zero-interruption claims.

### Sources, freshness and daily capability observation

1. [LiveKit pinning and failover limits](https://docs.livekit.io/deploy/admin/regions/region-pinning/).
2. [LiveKit multiregion agent deployment/dispatch](https://docs.livekit.io/deploy/admin/regions/agent-deployment/).
3. [Pipecat regional endpoint/deployment requirements](https://docs.pipecat.ai/pipecat-cloud/guides/regions).
4. [Azure Speech resource backup/recovery](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/resiliency-and-recovery-plan).
5. [Azure Realtime session establishment](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/realtime-audio-websockets).
6. [LiveKit layered EU configuration](https://docs.livekit.io/deploy/admin/regions/data-residency.md).
7. [Foundry/dependency HA/DR ownership](https://learn.microsoft.com/en-us/azure/foundry/how-to/high-availability-resiliency).

**Observed this round:** current LiveKit documentation separates project data, agent, network, inference and direct-plugin geography; Cloud inference restrictions do not automatically cover self-operated agents. Architecture reviews need per-layer evidence rather than a deployment map. No launch-today claim is made.

> **Verified 2026-12-24.** Official mechanisms/limits are supported; tenant configuration, end-to-end geography, capacity, RTO/RPO and pricing remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/), contracts and enterprise compliance requirements. AI-assisted; architecture, operations and business owners should review together.
