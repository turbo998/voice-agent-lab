# Contact-center Copilot: separate private suggestions, supervision and customer speech

> [中文](contact-center-supervision-private-coaching-selection-faq.md) | **English** · Checked 2026-12-23. Authorized enterprise supervision with required organizational notice only; no covert monitoring. Actual calls, monitoring, takeover and model requests: 0. States/workloads and selected allocations are **synthetic**.

## 📌 ① Executive selection summary

**Observation, agent suggestions, customer speech and call takeover have different authority/output surfaces.** An LLM's “internal only” text cannot determine who hears audio.

| Need | Prefer | Do not assume |
| --- | --- | --- |
| Realtime agent suggestions | Current-conversation private desktop cards with evidence, ignore/edit controls | Injecting customer-conversation context makes a private human-agent message |
| Supervisor QA | Authorized observation and purpose-limited access | Monitoring permission is universally read-only/low privilege |
| Private voice coaching | Product-supported audience-specific media, separately tested | Monitoring/text steering implies voice whisper |
| Customer speech/takeover | Separately reviewed responses and explicit ownership receipts | Takeover is reversible or AI/transcript continues |

This adds **audience and intervention boundaries**. See [agent-assist evidence/ROI](contact-center-agent-assist-evidence-roi-selection-faq.en.md) and [handoff context receipts](contact-center-context-receipt-selection-faq.en.md) for existing content/continuity controls.

## 🎯 ② Customer and architect Q&A

### Q1: Why doesn't Retell monitoring/context update establish private voice coaching?

Current docs explicitly say voice whisper heard only by the agent is unsupported. Text steering exists but is not private audio or a human-agent-only message board; the agent can still use injected context in subsequent customer responses.[1]

Twilio Conference documents coaching heard by a designated participant rather than other participants.[2] That product capability does not automatically supply AI advice generation, enterprise permissions or interoperability with your orchestration.

LiveKit distinguishes media tracks from text/data/RPC.[3] Qualify private UI delivery and actual audio recipients separately. Sending text to someone does not prove only that person receives an audio track.

### Q2: Do the AI and agent Copilot automatically resume after supervisor Take Over?

Do not promise that. Retell says takeover **permanently stops the agent for that call**, does not resume it, and pauses the original live transcript. Microphone permission precedes stopping the agent; denial cancels takeover and preserves the agent. Only one person can take over.[1]

Post-takeover human-agent assistance therefore needs its own qualified authorized current data source and workspace capability. A paused transcript is not live input, and a requested takeover is not a successful takeover.

This fixture only reviews suggestion scope/epoch/audience/evidence. It does not invoke takeover APIs or change speakers; production needs official vendor SDKs and real control receipts.

### Q3: Is supervision free and compliant because listening adds no platform fee?

No. Retell says monitoring transcripts/listening/monitor connections add no charge by themselves, but the original call still bills and Retell-provided telephony can continue after takeover.[1] Staff, dedicated assistance models and operations remain.

Live monitoring can also show **raw, unredacted information**. Retell says PII scrubbing runs after calls, so it does not protect realtime views.[1] Apply platform roles, call-level organizational authority, purpose, notice and audit. Technical non-notification is not a selling point or consent.

Customer speech must be a separately reviewed customer response, not internal advice with a reviewed flag. The trusted application supplies purpose/scope/authority—not an LLM self-label.

### Capability radar

Checked Retell docs precisely distinguish irreversible takeover, paused transcription, text steering and unsupported voice whisper. Twilio's designated-participant coaching is another media path.[1][2] These are current verified boundaries, not launch announcements or tested cross-product interoperability.

## 🧭 ③ Decision tree, architecture and sequence

```mermaid
flowchart TD
  A["Realtime contact-center assistance"] --> B{"Observe, privately advise or speak to customer?"}
  B -- Observe --> O["Internal identity, call scope, notice and raw-data access"]
  B -- Private advice --> P["Default private desktop; audio needs separate qualified audience path"]
  B -- Customer speech --> C["Separate response review and qualified output"]
  P --> S["Bind current call, epoch, recipient and live evidence"]
  C --> S
  S --> T{"Takeover needed?"}
  T -- Yes --> H["Verify product ownership semantics, permission and receipts"]
  T -- No --> R["Human review through authorized channel"]
  H --> E["Update ownership/evidence, no presumed AI resumption"]
```

```mermaid
flowchart LR
  U["Customer"] <--> V["Customer voice / human service path"]
  V --> E["Authorized current evidence"]
  E --> A["Suggestion service: policy and business evidence"]
  A --> G["Delivery review: purpose, current scope/epoch, recipient"]
  G --> D["Private human-agent desktop"]
  G --> P["Separately qualified agent-only audio"]
  D --> H["Human review/edit"]
  H --> C["Separate customer response"]
  C --> V
  S["Authorized supervisor"] --> O["Independent observation/takeover control"]
  O --> V
  O --> R["Actual ownership, state and usage receipts"]
```

```mermaid
sequenceDiagram
  participant E as Current evidence
  participant A as Suggestion service
  participant G as Audience review
  participant H as Human agent
  participant C as Customer path
  E->>A: Current call and epoch
  A->>G: Internal suggestion/evidence, no output-policy override
  G->>G: Verify authority, notice, binding and live source
  G-->>H: Private desktop suggestion, ignore/edit allowed
  H->>C: Separately reviewed customer response
  E-->>G: Original source paused after takeover
  G-->>G: Stop treating it as live; no automatic old-agent restoration
```

Rectangles describe responsibilities, not product icons. No customer call, credential retrieval or internal content transmission occurred.

## 📊 ④ Cross-option matrix

| Dimension | Private desktop suggestion | Qualified private voice coaching | Takeover/customer speech |
| --- | --- | --- | --- |
| Latency | Unmeasured; include reading burden | Unmeasured; verify actual media recipients | Unmeasured to actual ownership/business receipts |
| Naturalness | Brief, readable, editable | Voice quality is not audience isolation | Clear customer experience/accountability |
| Wording | Advice does not auto-send | Internal speech never enters customer path | Separate customer review/current authority |
| Tools/evidence | Current conversation/version binding | Add supported media audience and actual testing | Takeover can stop AI/transcripts |
| Cost | Assistance model, UI, knowledge, operation | Add applicable media/connection/voice | Separate AI, line, staff and monitoring components |
| Operations | Clear private delivery is simpler | More audience/failure boundaries | Ownership, raw access and ending receipts |
| Product fit | Integrate appropriate agent workspace | Twilio supports designated coaching; Retell monitoring does not imply it | Do not generalize Retell takeover to every platform |

Post-call scrubbing alone does not protect realtime raw text. Scope desktop, supervisor, recording and audit access/retention separately. Unknown recipients, stale epochs or paused sources hold delivery, not “speak first, correct later.”

## 🧪 ⑤ Supervision components per 10,000 connected minutes

The fixture explicitly selects a **Retell standard US Twilio-number path**: 10,000 original caller minutes, 8,000 AI-active and 2,000 post-takeover minutes; one billed number and 1,200 monitoring-connection minutes. It is not universal country/carrier or Twilio Conference pricing.

| Component | Scope/rate | Amount |
| --- | --- | --- |
| Known voice infrastructure | 8,000×published $0.055/minute | $440 |
| Original caller telephony | 10,000×published US standard $0.015/minute | $150 |
| Number month | 1×published $2/month | $2 |
| Retell monitoring/listening increment | No extra charge in checked docs | $0 |
| Proposed private assistance allocation | **Assumed** 3,000×$0.03/minute | $90 |
| Staff work allocation | **Assumed** 3,200×$0.40/minute | $1,280 |
| Operations | **Assumed** period allocation | $200 |
| Declared components | Published components plus assumptions | **$2,162** |

The 2,000 post-takeover original-line minutes still contain $30 telephony. Stopping AI does not make the call free, and Retell's zero monitoring increment does not apply universally.

Staff work is an independent planning input, not salary/headcount savings inferred from connections. Private assistance is a separately qualified proposal, **not proof it can keep using Retell's paused post-takeover transcript**. LLM, voice, knowledge and extra routing are unresolved, not zero; full contract TCO stays `null`. Unreconciled takeover/usage keeps the final reconciled plan `null` despite enumerated components.

Advice usability, wrong-audience delivery, private audio, takeover latency and productivity at 1/10/40 calls are unmeasured. Documentation and local review cases are not production audience-isolation proof.

[English 7-card](../site/private-coaching-selection-cards.html) · [中文](../site/private-coaching-selection-cards.zh-CN.html) · [Archived synthetic delivery/budget](../experiments/voice-application-selection/private-coaching.report.json).

Reproduce: `node --test experiments/voice-application-selection/private-coaching.test.mjs`; regenerate: `node experiments/voice-application-selection/private-coaching-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Separate observation, private suggestions, customer speech and takeover authority.
- [ ] Provide required organizational/legal notice; no covert monitoring workflow.
- [ ] Keep privileged controls out of public customer UIs; authorize each call.
- [ ] Default advice to private desktop; independently qualify private audio.
- [ ] Bind current call, epoch, human recipient and actual destination from trusted state.
- [ ] Do not treat “internal only” or reviewed flags as delivery isolation.
- [ ] Verify irreversible takeover, microphone denial and competing-supervisor semantics.
- [ ] Paused sources are not live; post-takeover assistance needs qualified current input.
- [ ] Govern live raw access separately from post-call scrubbing with minimal retention.
- [ ] Reconcile AI, phone, number, staff and extras separately; no full-TCO/productivity promise.

### Sources, freshness and limitations

1. [Retell monitoring authority, takeover, paused transcripts, whisper and billing](https://docs.retellai.com/features/live-monitoring).
2. [Twilio Voice Conference: designated-participant coaching](https://www.twilio.com/docs/voice/conference).
3. [LiveKit: separate media, text/data and state](https://docs.livekit.io/frontends/build/media-data.md).
4. [Retell published Voice Infra, US standard telephony and number components](https://www.retellai.com/pricing).

> **Checked 2026-12-23.** Published components are not contract quotes; other allocations are hypothetical. Actual audiences, monitoring authority, interoperability, audio and productivity are untested. AI-assisted research requires contact-center, employee/customer notice, privacy, identity, platform and procurement review.
