# Voice orchestration selection: normalize responsibilities and billing before minute prices

> [中文](voice-platform-quote-normalization-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted architecture research. Public prices are page snapshots; workloads/budgets are synthetic. No provider performance or SLA tests.

## 📌 ① Executive selection summary

**These products occupy different layers.** LiveKit Agents/Pipecat are programmable frameworks with hosting options; ACS is scope-constrained communication control; Twilio ConversationRelay manages STT/TTS while your app supplies business responses; Retell/Vapi offer more managed call/agent configuration.[1–6]

Assign ownership for ingress, speech/model, business state, tool authorization, human handoff, recording and recovery before comparing quotes. Evaluate frameworks for custom multichannel/multimodel state. Evaluate managed platforms for small teams prioritizing phone deployment speed. Existing systems and data boundaries—not one unit price—determine fit.

**Current checks:** Retell lists $0.055/min Voice Infra; Vapi $0.05/min hosting. Neither is total cost.[4][5] LiveKit Ship allowances affect incremental 10,000-minute costs.[6] ACS retirement/Teams scope and Vapi GPT-Live warm-transfer restrictions are eligibility gates.[3][7]

## 🎯 ② Customer and architect Q&A

### Q1: Is open source always cheaper?

No. Free framework licensing excludes media, inference, operations and on-call engineering. Framework value is often replaceable providers, owned state and auditable evidence. Measure real workloads and engineering effort before claiming savings.

Managed framework hosting reduces runtime duties, not CRM idempotency, authorization or compliance review. Managed agents likewise cannot authorize refunds on behalf of the enterprise. Apply identical interruption, slow-tool, queue-failure and context-transfer tests.

### Q2: Can a “99.9% SLA” or “300ms latency” go directly into a proposal?

Verify product, plan, region, exclusions, measurement window and remedies. Support-response SLA differs from service availability. Vapi distinguishes response and uptime commitments by package.[5] Do not apply enterprise-plan claims to usage-only service.

Measure actual user speech end to audible output. Instrument endpointing, model audio, tools and playback separately. Adding component P95 values does not produce end-to-end P95. This research has no provider latency measurements.

### Q3: How can a quote avoid omissions and double counting?

Separate connected AI minutes, recognized audio, synthesized audio/characters, input/output tokens, phone legs, recording, agent assist and monthly fees. Do not add independent STT/TTS to native speech unless a real side channel exists.

Confirm silence/hold billing, post-transfer billing, minimum fees, concurrency add-ons and geography. Retell documents continued silence/hold billing and telephony charges after AI transfer.[4] Do not assume identical rules elsewhere.

## 🧭 ③ Decision tree, ownership architecture and quoting workflow

```mermaid
flowchart TD
  A["Enterprise voice project"] --> B{"Custom multichannel/multimodel behavior?"}
  B -- Yes --> C["LiveKit Agents / Pipecat plus hosting choice"]
  B -- No --> D{"Small team, fast phone deployment?"}
  D -- Yes --> E["Evaluate Retell / Vapi"]
  D -- No --> F["Communication service plus business app, e.g. Relay"]
  C --> G["Same models, languages, channels, load and acceptance cases"]
  E --> G
  F --> G
  G --> H["Verify scope, permissions, handoff, SLA and full cost"]
```

```mermaid
flowchart LR
  U["Browser / app / phone"] --> M["Chosen media ingress"]
  M --> O["Framework or managed agent: turns/interruption"]
  O --> N["Native speech or STT+LLM+TTS"]
  O --> B["Enterprise state, identity, authorization, idempotency"]
  B --> S["CRM / RAG / human agents"]
  M --> R["Recording and media metering"]
  N --> T["Model/audio/token metering"]
  B --> A["Business audit and cost ledger"]
  R --> A
  T --> A
```

```mermaid
sequenceDiagram
  participant SA as Architect
  participant V as Vendor
  participant B as Business/procurement
  SA->>V: Same channel, model, load and acceptance cases
  V->>SA: Supported scope, units, plans and SLA
  SA->>SA: Exclude unsupported paths; separate component fees
  SA->>B: Itemized TCO and unquoted items
  B->>SA: Confirm contract/data/operational responsibility
  SA->>V: Customer PoC; collect P50/P95 and quality
```

## 📊 ④ Selection matrix

| Dimension | LiveKit Agents | Pipecat | ACS | Twilio ConversationRelay | Retell / Vapi |
| --- | --- | --- | --- | --- | --- |
| Main layer | Agent/media ecosystem, hosting available | Python pipeline, hosting optional | Communication control; scope check required | Managed STT/TTS plus your responses | Managed voice-agent platform |
| First audio | Unmeasured | Unmeasured | Unmeasured | Unmeasured | Unmeasured |
| Naturalness | Selected model/TTS | Selected model/TTS | Speech configuration | Provider/voice choice | Model/voice choice |
| Script control | Explicit text gate possible | Explicit text gate possible | Application text/control | Application-supplied text | Validate supported controlled path |
| Tools | Enterprise state/permissions | Enterprise state/permissions | Custom business state | Custom LLM/tools | Faster integration, enterprise permissions/idempotency |
| Human handoff | Verify ingress/context layer | Verify provider/workflow | Scoped platform events | Supported phone flow | Model/provider restrictions |
| Minute cost | Hosting/media/model/observability | Compute/media/model | Actual supported contract | Relay/phone/business LLM | Platform/models/voice/phone/package |
| Operations | High responsibility/control | Pipeline engineering | Scope and integration constraints | App and phone ownership | Managed runtime, enterprise business/data responsibility |

Framework handoff is not automatically human phone warm transfer. See [context receipt acceptance](contact-center-context-receipt-selection-faq.en.md).

## 🧪 ⑤ 10,000-minute TCO, concurrency and 7-card evidence

Published component snapshots—not complete or directly comparable quotes:

| Component/condition | Public unit price | Synthetic 10,000-minute subtotal | Additional scope |
| --- | ---: | ---: | --- |
| Retell Voice Infra | $0.055/min | $550 | Models/voice, phone, features, concurrency/support |
| Vapi usage-only hosting | $0.05/min | $500 | STT/LLM/TTS, phone, packages |
| LiveKit Ship agent sessions | $50/mo; 5,000 included; $0.01/min excess | $100 (monthly fee plus excess) | Media/phone, models, recording/observability |

Allowances apply to their line item, not the entire stack.[6] Capability scope differs, so these subtotals cannot establish cheapest total cost. Twilio/Pipecat remain unquoted rather than guessed.

Uniform **synthetic** cascade example: speech/model $0.06/min, channel $0.015/min, hosting/observability $0.02/min, $300 fixed, 3,000 human minutes at $0.50. `10,000×0.095+300+1,500=$2,750`. This is not any vendor's quote. Recalculate native/hybrid units and real side channels.

Fifty required peak calls do not mean a plan provides fifty approved slots. Included, starting and maximum limits differ. Verify approved sessions, burst scaling, phone/CPS limits, regions and overflow. Arrival rate times mean duration is only mean concurrency.

[Sealed report](../experiments/voice-application-selection/platform.report.json) · [English 7-card](../site/platform-selection-cards.html) · [中文](../site/platform-selection-cards.zh-CN.html). Published component fees, synthetic budgets and unmeasured latency are separated.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Gate unsupported paths, including ACS scope and Vapi model-specific warm transfer.
- [ ] Pin identical model, voice, language, channel and load across PoCs.
- [ ] Itemize component rates, allowances, minimums, third parties and add-ons.
- [ ] Verify billing boundaries for silence, waiting, legs, transfer and assist.
- [ ] Separate support response, availability and model-quality commitments.
- [ ] Verify approved concurrency, burst scaling, regions and fallback.
- [ ] Inject interruption, slow APIs, duplicate callbacks, expired identity and receipt failures.
- [ ] Authorize risky writes with enterprise policy/idempotency, not prompts.
- [ ] Review consent, retention/deletion, residency and subprocessors.
- [ ] Leave unquoted/unmeasured items pending/null until the customer PoC.

### Official sources

1. [LiveKit Agents](https://docs.livekit.io/agents/).
2. [Pipecat ecosystem](https://docs.pipecat.ai/overview/introduction).
3. [ACS Call Automation](https://learn.microsoft.com/azure/communication-services/concepts/call-automation/call-automation).
4. [Retell pricing](https://www.retellai.com/pricing).
5. [Vapi pricing](https://vapi.ai/pricing).
6. [LiveKit pricing table](https://livekit.com/pricing.md).
7. [Vapi warm transfer](https://docs.vapi.ai/calls/assistant-based-warm-transfer).
8. [Twilio ConversationRelay](https://www.twilio.com/docs/voice/conversationrelay).

> Checked 2026-12-20/21. High confidence in cited public component scope/prices; customer full quotes, performance and SLA are unverified. Recheck Azure [pricing](https://azure.microsoft.com/pricing/calculator/) and current terms before procurement.
