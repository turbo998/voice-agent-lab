# Smart-device voice support FAQ: a successful cloud update does not mean the device changed

> [中文](smart-device-voice-reported-state-evidence-selection-faq.md) | **English** · Verified 2026-12-24. Official IoT state semantics and a **synthetic** read-only support contract; no device connections, commands or physical repair instructions.

## 📌 ① Executive selection summary

**Distinguish requested state, last-reported state and what can be verified now.** Consumer hardware support and enterprise display assistants must not announce “fixed” merely because a cloud API succeeded.

Native speech suits natural questions; a cascade exposes controlled model/firmware/state readback; managed voice reduces orchestration operation. All require the **same user-authorized, configuration-compatible evidence service with source and time**. This example only reads a notification preference.

Azure twins and AWS shadows both separate desired/reported state, but versions, timestamps, naming and authority are not interchangeable.[1][4][5] Reading the latest cloud document still does not establish physical truth now.

## 🎯 ② Customer and architect Q&A

### Q1: If desired=true and the API succeeded, why not say notifications are enabled?

Desired expresses a request. Reported expresses a reported value. A device can be offline, reject configuration, still apply it or not yet report. Azure uses desired/reported together for synchronization; AWS delta describes their difference, not completion.[1][4][5]

Say “the request is recorded; matching device confirmation is not available.” Even matching values require the same device, configuration, operation association and evidence time. Independent version counters are not business receipts.

### Q2: Doesn't a freshly updated cloud document or connected state prove freshness?

No. Property update, cloud receipt, device observation and query time differ. A new upload can contain an old observation; an unchanged property does not necessarily mean a silent device. Define freshness per product and property semantics.

Azure describes reported state as last-known values; timestamped events serve time-series needs.[1] Queries/search may be eventually consistent. Direct Get Twin for a known device avoids stale search-index results, but does not refresh the device itself.[2]

Microsoft also advises against production runtime use of twin `connectionState`; connection events and heartbeats have separate frequency, delay, quota and cost limits.[3] **Online is not proof of a notification setting, firmware installation or another specific business property.**

### Q3: Why bind model and firmware for a whole product family?

An identically named property can be absent, differently typed or semantically different across model/firmware combinations. Maintain an approved compatibility catalog and retrieve applicable documentation for the actual device, not a similar product name.

The local example consumes upstream authorized scope, approved configuration and observation-clock trust; it does not authenticate hardware. Unknown configuration, missing observation time, untrusted clocks and stale evidence return explicit `unverified` reasons, not false. Passing the assumed age limit permits only a **time-qualified last-reported snapshot**, never a guarantee of physical now.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  Q["User asks about device state"] --> A{"Authorized exact device and property?"}
  A -- No --> H["Establish scope without disclosing device data"]
  A -- Yes --> C{"Model/firmware capability verified?"}
  C -- No --> U["Unknown; authorized review/read"]
  C -- Yes --> S{"Desired or reported source?"}
  S -- Desired --> P["Describe request, not completion"]
  S -- Reported --> F{"Observation time, clock and freshness usable?"}
  F -- No --> U
  F -- Yes --> R["Quote time-qualified last reported value"]
```

```mermaid
flowchart LR
  U["Voice / app / phone"] --> O["Sessions: interruption, clarification, slow-tool reassurance"]
  O --> V["Native / controlled cascade / managed agent"]
  V --> E["Read-only device evidence service"]
  E --> A["User-device authorization"]
  E --> C["Model/firmware catalog and applicable knowledge"]
  E --> S["Twin / shadow / observation events"]
  S --> T["Source, observation/receipt time and operation association"]
  T --> R["Last reported / requested pending / unverified"]
  R --> V
  E --> H["Minimal audit and human reconciliation"]
```

Logical boxes are not vendor icons. Device/audio data planes remain distinct from authorization, compatibility catalog, retention and release control planes.

```mermaid
sequenceDiagram
  participant U as User
  participant V as Voice support
  participant E as Evidence service
  participant C as Cloud state/events
  U->>V: Did the notification preference change?
  V->>E: Authorized device and exact property
  E->>C: Read-only source, configuration and time
  C-->>E: Desired / reported / observation evidence
  alt Recent reported evidence with verified configuration
    E-->>V: Value, observation time and caveat
  else Desired only or insufficient evidence
    E-->>V: Requested pending / unverified with reason
  end
  V-->>U: Truthful readback, not request-as-completion
```

## 📊 ④ Cross-option decision matrix

| Dimension | Native speech + read-only tools | Cascade + controlled state readback | Managed voice support |
| --- | --- | --- | --- |
| Meaningful-answer latency | Unmeasured; evidence query remains necessary | Unmeasured; reassurance is not factual readback | Comparable exported traces required |
| Naturalness | Actual languages/device scenarios | Selected TTS; model numbers separately checked | Actual model/voice |
| Wording control | Evidence-constrained speech, not prompt-created facts | Reviewable templates plus playback verification | Fixed unknown/pending wording |
| Tools | Read-only, explicit timeouts/provenance | Typed readback, no implicit control escalation | Backend scopes device, configuration, minimal data |
| Per-minute economics | Models/media + state/catalog queries | STT/LLM/TTS + queries + maintenance | Platform/models/access + device integration + review |
| Operations | Fewer speech seams; evidence service remains | More seams, clearer attribution | Less runtime, same device semantics responsibility |

Azure twins/AWS shadows are state infrastructure, not speech models or complete contact centers. Select state and speech layers separately and preserve each platform's authority, time and consistency semantics.[1][4]

## 🧪 ⑤ TCO per 10,000 support minutes, queries and seven cards

**Synthetic budget:** voice `10,000×USD0.08=$800`; five minutes/case gives2,000 cases; state query `$0.02/case=$40`; compatibility/applicable-knowledge query `$0.005/case=$10`; assumed10% unknown at three human minutes and `$0.50/minute=$300`; period fixed allocation `$150`. **Total: USD1,300 per 10,000 support minutes.**

Rates are not Azure IoT/AWS/speech quotes. Quote fleet size, reporting frequency, message volume, twin/shadow operations, indexes, storage, telephony, licenses, support, tax and implementation separately. The documented Azure twin capability requires its supported tier; basic SKUs are not automatically equivalent.[1][2]

Fifty support sessions polling every second cost money without making old observations new. Use product-specific freshness, caching/events, coalesced authorized reads and bounded timeouts. Preserve observation events for historical properties rather than only the last value. **Query reduction must never bypass user-device authorization.**

The local assumed120-second policy explicitly tests120 seconds as quotable and120.001 seconds as stale. A fresh receipt cannot refresh an old observation; missing time/unknown firmware cannot support a current-state claim. This threshold is not a vendor SLA. Only notification preferences are modeled, not safety-critical control.

[Model](../experiments/voice-economics/device-evidence.mjs) · [Sealed assumptions/results](../experiments/voice-economics/device-evidence.en.report.json) · [English seven cards](../site/economics/device-evidence-cards.html) · [中文](../site/economics/device-evidence-cards.zh-CN.html).

## 🛠️ ⑥ Presales and release checklist

- [ ] Bind every read to authorized exact device/property.
- [ ] Match capability and knowledge to model/firmware.
- [ ] Separate desired, reported, observation and business receipts.
- [ ] Distinguish property update, observation, receipt and query time.
- [ ] Define clock trust, missingness and product freshness policy.
- [ ] Explain eventual query consistency versus direct cloud reads.
- [ ] Never use connected as proof a property took effect.
- [ ] Reassure truthfully on slow tools; unknown escalates without premature success.
- [ ] Keep device IDs, household/employee data and credentials out of public audit.
- [ ] Separate read-only support from physical control and professional safety workflows.

### Sources, freshness and daily capability observation

1. [Azure twins: desired/reported, last-known values and metadata](https://learn.microsoft.com/en-us/azure/iot-hub/iot-hub-devguide-device-twins).
2. [Azure management and eventually consistent queries](https://learn.microsoft.com/en-us/azure/iot-hub/manage-device-twins).
3. [Azure connectivity monitoring limits](https://learn.microsoft.com/en-us/azure/iot-hub/monitor-device-connection-state).
4. [AWS Device Shadow roles and offline semantics](https://docs.aws.amazon.com/iot/latest/developerguide/iot-device-shadows.html).
5. [AWS shadow documents, property time and versions](https://docs.aws.amazon.com/iot/latest/developerguide/device-shadow-document.html).

**Observed this round:** Azure management documentation updated November24 explicitly distinguishes eventually consistent queries from direct Get Twin for known devices. Voice support should separate “found in search,” “latest cloud record” and “fresh enough observation.” This is application evidence design, not protocol research or a claimed launch today.

> **Verified 2026-12-24.** Official state semantics are supported; device implementation, authorization, clocks, actual pricing and speech efficacy remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and AWS/speech terms. AI-assisted; device and support owners must review together.
