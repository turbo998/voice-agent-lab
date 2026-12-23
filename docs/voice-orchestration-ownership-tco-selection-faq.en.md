# Voice orchestration FAQ: which engineering work do LiveKit, Pipecat, ACS, Twilio, Vapi and Retell actually remove?

> [中文](voice-orchestration-ownership-tco-selection-faq.md) | **English** · Verified 2026-12-24. Official responsibility, billing and lifecycle facts; **synthetic** ownership TCO, not a vendor performance/price ranking.

## 📌 ① Executive selection summary

**Choose ownership boundaries, then compare total cost under the same acceptance contract.** Native/cascaded describes the model path; framework/managed runtime/commercial voice platform describes operational ownership. These are separate axes.

Compare LiveKit Agents and Pipecat for deep session/tool/media control with operating capability. Compare their managed runtimes and Vapi/Retell when purchasing runtime, telephony workflows and observability. An existing Twilio telephone/text-LLM application can assess Conversation Relay. Evaluate ACS only against current documented Teams scenarios, not as the unqualified default shown in an old standalone architecture.

This scenario's lower build platform rate only offsets retained setup/operations at roughly **130,889 minutes/month over a 12-month horizon**. **That is not any supplier's actual break-even point.**

## 🎯 ② Customer and architect Q&A

### Q1: Why does an open-source framework still cost money?

A license supplies neither media, models, compute, monitoring nor on-call. Repository license checks returned Apache-2.0 for LiveKit Agents and BSD-2-Clause for Pipecat; cloud services and connected models have separate charges and terms.[8][9]

LiveKit separately meters agents, media, inference and observability. Pipecat Cloud separates active and warm instances; warm instances may cost money without sessions.[1][2] Using open source does not mean self-hosting all media/models, and self-operated agents can still use paid managed inference or transport.

### Q2: Does fully managed mean no engineers and a platform fee equal to all TCO?

No. Enterprises still own identity/authority, CRM/RAG quality, tool timeouts and unknown outcomes, retention, human operations and business acceptance. Managed operation removes some runtime work, not the obligation to prove orders or resolution.

Vapi separates hosting, model, transcription, voice and telephony. Its displayed model-minute estimates include request/cache/output assumptions rather than exact quotes.[3][4] Retell separates voice infrastructure, model, telephony, extras and purchased concurrency.[5] Support, retention, region and governance cannot be inferred merely from “enterprise.”

### Q3: If we already use Microsoft or Twilio, can we skip selection?

Twilio Conversation Relay handles recognition/synthesis and exchanges text with the application; the application supplies LLM and business logic. Its December 2026 public page lists USD0.07/minute, with Voice charges separate.[6] **That sourced price is not a full-call price and is not an input to the synthetic model.**

Standalone ACS faces retirement/support changes on 2028-09-30. Call Automation is in the breaking-change category; subsequent support is limited to documented Teams-aligned configurations, with SDK, license, resource-account and telephony requirements. Restrictions beginning 2026-10-23 target retiring services, not every ACS capability immediately.[7]

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  A["Enterprise voice requirements"] --> B{"Documented supported Teams integration?"}
  B -- Yes --> T["Validate ACS/TPE licenses, SDK and lifecycle"]
  B -- No --> C{"Existing Twilio telephone and text-LLM app?"}
  C -- Yes --> R["Assess Conversation Relay plus business orchestration"]
  C -- No --> D{"Custom media/processors/roles and an operating team?"}
  D -- Yes --> F["LiveKit Agents / Pipecat: own or managed runtime"]
  D -- No --> M["Managed voice platforms such as Vapi / Retell"]
  T --> E["Equal scenarios, evidence export, authorization, fallback and quote"]
  R --> E
  F --> E
  M --> E
```

```mermaid
flowchart LR
  U["Web / app / phone"] --> P["Own framework / managed runtime / commercial platform"]
  P --> V["Native realtime or STT+LLM+TTS"]
  P --> O["Sessions, interruptions, slow-tool reassurance and handoff"]
  O --> B["Enterprise identity, business authority, CRM/RAG and receipts"]
  P --> E["Metering, trace export, recording and retention ownership"]
  B --> A["Business acceptance and human fallback"]
  E --> A
```

Boxes represent logical responsibilities, not substitute vendor icons. Distinguish application/vendor data planes from configuration, authorization, release and audit control planes.

```mermaid
sequenceDiagram
  participant A as Architect
  participant P as Candidate platform
  participant B as Business team
  participant O as Operations/procurement
  A->>P: Equal scenario/language/load/failure acceptance contract
  P-->>A: Supported operations, export, ownership and quote gaps
  A->>B: Identify retained connectors and business evidence
  B-->>O: Setup hours, monthly retained work and risks
  O->>O: Same-horizon TCO and sensitivity
  O-->>A: Capability eligibility first, cost second
```

## 📊 ④ Cross-platform decision matrix

| Option | Main reusable/purchased layer | Enterprise responsibility remains | Verify |
| --- | --- | --- | --- |
| LiveKit Agents | Open framework; Cloud runtime/media/inference options | Business state, authority, integration, acceptance | Separate own/Cloud meters and quotas |
| Pipecat | Programmable audio pipeline; Cloud instances | Processor logic, business evidence, provider mix | One active session/instance, warm pools, transport |
| ACS Call Automation | Supported communication workflows | AI business logic and context/action correctness | Teams operations, licenses, SDK, lifecycle |
| Twilio Conversation Relay | Speech recognition/synthesis to application text | LLM, business services, customer authority | Separate Voice charges, voices/languages, inclusion |
| Vapi | Managed voice orchestration and component integration | Tool backends, knowledge, acceptance | Usage/package/add-on, support, region |
| Retell | Managed conversation engine and provider/telephony options | Business facts, authority, human operations | Workspace platform/model/phone/concurrency billing |

| Acceptance dimension | Self-operated framework | Managed framework runtime | Commercial voice platform |
| --- | --- | --- | --- |
| Audible/meaningful answer latency | Unmeasured; common client clock | Unmeasured; include queues/startup | Unmeasured; require comparable trace export |
| Naturalness | Actual model/voice listening | Deployment does not determine it | Actual available combination, not demo audio |
| Wording control | Own text/playback/business gates | Application still owns policy | Verify approved wording versus actions |
| Tools | Own slow-tool and reconciliation work | Runtime is not a business receipt | Timeouts, late results, retries, human handoff |
| Per-minute economics | Models/media/runtime + labor | Models/media/runtime + retained work | Plan/platform/models/phone/extras + work |
| Operations | Most ownership and control | Less runtime, integration remains | Less platform operation, contract/export diligence |

A component SLA does not extend automatically to the complete business journey; package-specific support is not the default.[3]

## 🧪 ⑤ TCO per 10,000 minutes, scale crossover and seven cards

**Synthetic inputs:** 10,000 minutes/month for 12 months; USD80/hour engineering; assumed common model/speech/access rate USD0.06/minute, counted once on each path. Profiles represent no vendor.

| Synthetic input/result | Build profile | Managed profile |
| --- | ---: | ---: |
| Platform/runtime USD/minute | 0.02 | 0.05 |
| Setup engineering hours | 200 | 40 |
| Retained operations/integration hours/month | 40 | 8 |
| Fixed USD/month | 500 | 200 |
| Setup USD | 16,000 | 3,200 |
| 12-month total USD | **70,000** | **26,480** |
| USD/10,000 minutes including setup allocation | **5,833.33** | **2,206.67** |

`Horizon cost = setup + months × (minutes×complete variable rate + monthly labor + monthly fixed)`. Allocation is not invoice timing; implementation remains separately visible.

The monthly fixed premium including setup allocation is USD3,926.67. At a $0.03 variable advantage, crossover is 130,888.89 minutes/month. Changing build operations from 40 to 20 or 60 hours moves it to approximately 77,556 or 184,222 minutes/month. **Without this higher-fixed/lower-variable shape, the model returns null with an explicit status instead of inventing a positive crossover.**

This is not native/cascaded performance comparison and assumes equal common speech/model quality. Remove already included STT/TTS/media from real bundles before adding charges. Quote implementation, incidents, support, tax, licenses, exit and business-loss risks. Fifty long-lived connections, fifty simultaneous speaking turns and fifty slow tools differ; monthly volume never proves peak capacity.

[Model](../experiments/voice-economics/ownership.mjs) · [Sealed assumptions](../experiments/voice-economics/ownership.en.report.json) · [English seven cards](../site/economics/ownership-cards.html) · [中文](../site/economics/ownership-cards.zh-CN.html).

## 🛠️ ⑥ Presales and release checklist

- [ ] Separate model path from operational ownership.
- [ ] Assign media, model, tool, business, human and evidence owners.
- [ ] Pass operation, region, license, quota and lifecycle eligibility first.
- [ ] Compare audible answers under equal tasks/languages/noise/load.
- [ ] Keep authority, idempotency, unknown outcomes and handoff externally verified.
- [ ] Deduplicate included components and define meters/rounding/periods.
- [ ] Include setup, on-call, upgrades and business connector maintenance.
- [ ] Verify support, availability, retention and export per package.
- [ ] Test authorized configuration/evidence/recording export and rollback.
- [ ] Replace assumptions with measured work/usage and review uncertainty.

### Sources, freshness and daily capability observation

1. [LiveKit Cloud meters](https://docs.livekit.io/deploy/admin/billing/).
2. [Pipecat Cloud instances, warm pools and concurrency](https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling).
3. [Vapi Usage, Success Packages and governance/support](https://docs.vapi.ai/billing/pricing-and-success-packages).
4. [Vapi estimate units and assumptions](https://docs.vapi.ai/assistants/model-intelligence/understanding-cost).
5. [Retell cost categories and purchased concurrency](https://docs.retellai.com/accounts/usage).
6. [Twilio Relay responsibility](https://www.twilio.com/docs/voice/conversationrelay) · [December 2026 pricing](https://www.twilio.com/en-us/products/conversational-ai/pricing).
7. [ACS lifecycle guide, updated December 9](https://learn.microsoft.com/en-us/azure/communication-services/acs-retirement-and-breaking-changes-guide).
8. [LiveKit Agents license](https://github.com/livekit/agents/blob/main/LICENSE).
9. [Pipecat license](https://github.com/pipecat-ai/pipecat/blob/main/LICENSE).

**Observed this round:** Vapi separates runtime usage from support/governance/capacity packages. Twilio independently meters Relay, Memory and Knowledge. Split “voice runs” from “enterprise support/governance is available” rather than reusing a one-fee model. Current documentation is not proof of a launch today.

> **Verified 2026-12-24.** High confidence in documented roles, licenses and lifecycle; contracts, tenant eligibility, actual labor and end-to-end outcomes remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor terms. AI-assisted; human architecture/procurement review required.
