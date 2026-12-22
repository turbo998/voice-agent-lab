# Enterprise voice data boundaries: a European resource does not place the entire conversation in Europe

> [中文](enterprise-voice-processing-boundary-selection-faq.md) | **English** · Checked 2026-12-23. Architecture/privacy-review preparation, not legal advice or certification. Local flows and costs are **synthetic**; no customer data or provider inference.

## 📌 ① Executive selection summary

**Ask separately where ingress, inference and storage occur, who processes data and how long it remains.** Resource location, model scope, recording location and third-party terms cannot substitute for one another.

| Requirement | Verify first | Do not assume |
| --- | --- | --- |
| Processing within a defined region/jurisdiction | Exact model, speech feature, endpoint and capability tables | A region string covers all inference |
| Native speech plus brand avatar | Audio model, HD voice, avatar and custom-asset scope | One Voice Live resource implies one processing scope |
| No recording or minimal retention | Persistence, memory, debugging, agents, tools and application logs | No recording means no personal-data processing |
| Availability without leaving approved scope | Qualified alternatives and capacity within the boundary | Failures permit a silent global fallback |

Azure explicitly separates Voice Live speech-feature and LLM availability/processing scopes. Google Cloud distinguishes storage at rest from ML processing and requires model/capability-specific endpoint checks.[1]–[4]

## 🎯 ② Customer and architect Q&A

### Q1: Doesn't creating a European resource establish European processing?

Check the product. Azure identifies Voice Live as an exception to judging processing solely from the resource region; HD voices, transcription and models have separate scopes.[1]

In the checked table, some Canada Central speech features are Regional while `gpt-realtime-2.1` is Global. Germany West Central's standard-avatar cell is Global. These are **independent table cells**, not a claim that every combination is deployable or that native audio always adds HD TTS. BYOM/Agent LLM requests go to the specified deployment/agent, but that does not establish other speech-feature scopes.[1]

Google Cloud similarly says global endpoints lack regional-isolation guarantees; some locational endpoints provide broader jurisdictional rather than in-country processing, depending on the exact model. Its `eu` multi-region excludes the UK and Switzerland.[3][4] Do not equate Europe, EU, data zones and vendor geography labels.

### Q2: Does disabling recording or setting store=false remove the concern?

**Real-time processing remains processing.** Disabling application recordings does not mean audio never reaches a model, or that RAG, tools, telemetry, support or other features retain nothing.

Azure's Voice Live privacy page distinguishes the service itself from custom voice/avatar, Agent and model features. It also describes opt-in support-debugging logs stored in the resource region and automatically removed after 30 days under the stated conditions.[2] That is not a universal retention period.

Likewise, interpret `store=false` only through that API's persistence/resumption contract, not as “every component stores nothing or processes in one country.” Redacted identifiers are not automatically anonymous. Minimize necessary tool/log fields and have privacy specialists assess actual categories, purposes, sharing and retention.

### Q3: Can we fail over globally for availability and seek approval afterward?

An unapproved route cannot be promised as automatic fallback. Prepare reviewed in-boundary candidates, approved text/human alternatives, explicit unavailability messages and retry policies. Availability goals must not silently change processing scope.

The local JSON checker does not replace vendors or counsel. It checks **explicit fixture labels, inventory coverage and candidate binding** only. It never calls cloud inference, changes deployments or certifies compliance. Production still requires configuration, contract, traffic and organizational review.

### Capability radar

The useful observation is that **Voice Live's current region page separates speech-feature and LLM scope, while Google Cloud separates endpoint support and ML-processing tables**.[1][3][4] This can change native/cascade/avatar procurement, but is not a December 23 launch claim or proof of interoperability here.

## 🧭 ③ Decision tree, control/data planes and sequence

```mermaid
flowchart TD
  A["Customer voice-data requirements"] --> B["Declare categories, purposes, processing and storage boundaries"]
  B --> C{"Exact scope evidence for every actual component?"}
  C -- No_or_unknown --> X["Review pending; do not infer from region or hostname"]
  C -- Yes --> D{"Media, model, voice, tools, logs and backups all fit?"}
  D -- No --> Y["Change components or explicitly revise the design"]
  D -- Yes --> F{"Fallback passes the same review?"}
  F -- No --> Z["Add qualified capacity or approved human/text fallback"]
  F -- Yes --> H["Architecture, privacy, procurement and business review"]
```

```mermaid
flowchart LR
  subgraph CP["Control plane: configuration and evidence"]
    P["Approved policy, candidate, purpose, fields and retention"]
    R["Source/contract/configuration evidence; not certification"]
    P --> R
  end
  subgraph DP["Data plane: review each actual route"]
    U["Customer media"] --> M["Media ingress"]
    M --> N["Native speech model"]
    M --> S["STT → text LLM → TTS"]
    N --> O["Actual playback"]
    S --> O
    N --> T["Business tools / RAG"]
    S --> T
    M --> A["Optional avatar and custom assets"]
    M --> L["Recordings, telemetry, support and backups"]
  end
  R -. "Separate processing/storage/fallback constraints" .-> DP
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant A as Application
  participant V as Approved path
  participant F as Fallback
  participant E as Evidence
  U->>A: Start authorized voice session
  A->>E: Check model/features/tools/logging candidate
  A->>V: Process only within reviewed scope
  V-->>A: Unavailable
  A->>E: Is fallback approved within the boundary?
  E-->>A: Global fallback not approved
  A-->>U: Approved human/text service or explicit unavailability
  Note over A,F: Cheaper or faster does not authorize global audio transfer
```

Text rectangles describe application roles rather than substitute product icons.

## 📊 ④ Cross-option matrix

| Dimension | Global native/managed route | Qualified data-zone/regional components | Self-operated/built cascade |
| --- | --- | --- | --- |
| First audio/E2E latency | Unmeasured; global does not establish speed | Unmeasured; nearby ingress is not an entirely nearby chain | Unmeasured; self-operation does not guarantee low latency |
| Naturalness/voice | Exact model, voice and language | Limited by qualified component availability; still test | Exact weights, materials and serving settings |
| Script control | External business evidence and controlled playback | Geography does not replace business control | Text seams are not automatic compliance |
| Tools | Review each third party | Tools/agents/logs must preserve reviewed boundaries | Own external calls, logs and dependency flows |
| Minute cost | Exact meters and complete contract | Do not borrow another endpoint's price | Compute, redundancy, governance, storage and operations |
| Operations | Multi-component/contract inventory remains | Add in-boundary capacity and alternatives | More full-stack and data-flow responsibility |
| Fit | Only where customer policy allows this scope | After exact model/feature/endpoint review | Self-hosting does not waive privacy/supply-chain review |

Data zones, regional endpoints, private connections and “not used for training” answer different questions. None substitutes for the others or independently certifies legal compliance.

## 🧪 ⑤ TCO per 10,000 minutes, retention sensitivity and seven cards

**Every USD rate and data volume is hypothetical.** At 10,000 minutes/billing month and two MB of archive/minute, new storage is 20 GB. Three equal billing-month cohorts and two approved copies yield 120 GB steady storage. Decimal GB and simplified billing months are accounting assumptions, not encoding specifications or statutory retention periods.

| Synthetic operating item | Calculation | Amount |
| --- | --- | --- |
| Model/speech | 10,000×$0.10 | $1,000 |
| Ingress/media | 10,000×$0.015 | $150 |
| Observability | 10,000×$0.01 | $100 |
| Storage | 120 GB×$0.02/GB-month | $2.40 |
| Private connectivity | Explicit allocation | $200 |
| Governance operations | Explicit allocation | $600 |
| Human review | Explicit allocation | $500 |
| Operating example | Sum | **$2,552.40** |

These are not Azure or Google Cloud quotes. Do not copy the other guide's Developer API $0.09/minute into a regional/Cloud route. Actual complete contract TCO remains `null`: exact models, connections, rights, retention, support and one-time delivery require quotes.

Changing the archive scenario to zero retention removes $2.40, but **the global-inference fixture still fails the same approved-boundary policy**. It does not prove deletion elsewhere. Choose retention through purpose and necessity, not cheap storage or blanket data collection.

Of five local inventory fixtures, the complete one is only eligible for architecture review. Global model, global telemetry, missing output and unapproved global fallback are blocked independently. Fixture labels are not tests of provider violations. Actual routes, audio timing and failover at 1/10/40 sessions remain unmeasured.

[中文7-Card](../site/processing-scope-selection-cards.zh-CN.html) · [English](../site/processing-scope-selection-cards.html) · [Archived inventory and budget](../experiments/voice-application-selection/processing-scope.report.json).

Reproduce: `node --test experiments/voice-application-selection/processing-scope.test.mjs`; regenerate: `node experiments/voice-application-selection/processing-scope-reports.mjs`.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Define categories and business purpose, not just one region value.
- [ ] Obtain current model, speech, avatar, agent and BYOM availability/scope evidence.
- [ ] Separate ingress, processing, storage, sharing, retention and deletion.
- [ ] Inventory recordings, telemetry, support, backups and third-party tools.
- [ ] Review custom voice/likeness separately from prebuilt-avatar tables.
- [ ] Minimize tool/log fields; redacted IDs are not automatically anonymous.
- [ ] Qualify primary and fallback routes equally; no silent unapproved global switch.
- [ ] Bind evidence to this candidate; missing/unknown does not pass.
- [ ] Verify actual configuration/traffic/deletion; ask privacy specialists about deeper review or DPIA.
- [ ] Treat local preflight as neither vendor attestation nor legal/production certification.

### Sources, freshness and limitations

1. [Azure Speech/Voice Live regions and separate processing scopes](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions?tabs=voice-live).
2. [Voice Live data, other features, storage and support debugging](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/speech-service/voice-live/data-privacy-security).
3. [Google Cloud Gemini platform storage and ML processing](https://docs.cloud.google.com/gemini/platform/resources/data-residency).
4. [Google Cloud endpoints and model/capability support](https://docs.cloud.google.com/gemini/platform/resources/locations).

> **Verified 2026-12-23. High confidence in documented scope; customer configuration, traffic, contracts, legal qualification and performance are unverified.** Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and exact terms before commitments. AI-assisted research requires architecture, privacy, legal, procurement and business review.
