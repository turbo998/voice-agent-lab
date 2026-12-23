# Enterprise voice-mode migration FAQ: Custom to Realtime is more than changing a model name

> [中文](voice-realtime-mode-settings-transfer-selection-faq.md) | **English** · Verified 2026-12-24. Current ElevenAgents/Foundry documentation; **synthetic** checks and budget, no model calls or agent publication.

## 📌 ① Executive selection summary

**Review effective settings, transfer graph, workspace eligibility, processing requirements and billing together.** Saving a draft, publishing one agent or using a compatible SDK does not establish a migrated enterprise journey.

ElevenAgents currently offers Custom/Realtime Voice modes. Realtime manages selected LLM/TTS/ASR settings; ignored stored values reactivate when switching back to Custom. Mini/Max, workflow overrides and cross-mode transfers have explicit constraints.[1]

Foundry's migration creates a new voice-agent definition and reconnects tools rather than directly changing an existing text agent to voice.[3] **These are different migration operations, not interchangeable procedures.**

## 🎯 ② Customer and architect Q&A

### Q1: Are old LLM/TTS settings deleted when Realtime takes over?

No. Selected stored LLM, reasoning, TTS and ASR values are ignored in Realtime and reused in Custom; other settings continue to apply.[1] Review retained values against current voice, knowledge, tools and regional policy before rollback. Returning to Custom does not freeze the surrounding environment in time.

Current guidance retains Custom or requires changes for custom LLM/Bedrock, specific component needs and managed-setting workflow overrides. Realtime rollout is gradual: public documentation does not prove a particular workspace can publish it.[1]

### Q2: Why can transfer fail after the reception agent publishes successfully?

Transfer is a graph, not a single-node switch. Current ElevenAgents restricts transfers between Custom and Realtime; supported Mini/Max transfers remain within Realtime.[1]

Inspect **incoming edges** too. ElevenLabs warns that publication validates the edited agent's outgoing transfers, while another Custom agent's incoming edge can remain until that source is republished, causing a runtime transfer refusal.[1]

The local model checks the planned graph in both directions as an additional enterprise safeguard. **It does not reproduce every provider schema, compliance or regional check.**

### Q3: Why aren't SDK compatibility or a successful model change enough?

ElevenLabs' compatibility guide concerns existing Realtime clients/events reaching its Realtime API. It does not automatically migrate enterprise workflows, tool authority, transfer relationships, recording policy or business receipts.[4]

Foundry requires a new definition/version and reconnected tools/connections; creating it does not automatically copy conversation history or telephony publishing configuration.[3] Supported text models remain possible, so migration does not force `gpt-realtime`. An existing text agent can remain an authorized specialist.

Send limited new sessions to the tested version and let old calls finish on their original configuration. Do not change endpoints halfway through a call just to report complete upgrade coverage.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  A["Plan a voice-mode change"] --> W{"Workspace/region/governance verified?"}
  W -- No --> H["Verify eligibility, not inferred from documentation"]
  W -- Yes --> C{"Specific components or restricted overrides still needed?"}
  C -- Yes --> K["Keep Custom or adjust design"]
  C -- No --> R["Validate Realtime for required conversation/tools"]
  R --> G["Review incoming/outgoing graph and effective settings"]
  G --> P["Provider validation + target journey PoC + billing reconciliation"]
  P --> N["New sessions only; drain old calls and retain controlled rollback"]
```

```mermaid
flowchart LR
  S["Stored configuration / workflows / transfer graph"] --> D["Prospective versioned definition"]
  D --> E["Effective view: used / ignored but retained"]
  D --> G["Whole-graph incoming/outgoing checks"]
  E --> V["Provider publication and actual eligibility"]
  G --> V
  V --> C["Limited new sessions"]
  C --> B["Enterprise tool authority and business receipts"]
  C --> M["Platform-minute and token-usage ledger"]
  D --> R["Revalidate retained rollback settings"]
```

Boxes represent responsibilities, not vendor icons. Mode publication forms the control plane; speech/tool data flows retain separate authority, evidence and metering.

```mermaid
sequenceDiagram
  participant A as Architecture/release
  participant S as Configuration/graph
  participant P as Provider validation
  participant N as New-version sessions
  participant O as Old-version sessions
  A->>S: Inventory effective/retained values and related graph edges
  A->>S: Build prospective version without copying credentials
  S-->>A: Local issues and pending evidence
  A->>P: Validate/publish in an authorized workspace
  P-->>A: Actual acceptance or rejection
  A->>N: Limited traffic and business acceptance
  O->>O: Finish on original version
  N-->>A: Language, tool, transfer and actual-cost evidence
```

## 📊 ④ Mode and migration comparison

| Dimension | ElevenAgents Custom | Realtime Mini/Max | Foundry voice-agent migration |
| --- | --- | --- | --- |
| Audio/task latency | Unmeasured; actual components | Unmeasured; name is not SLA | Unmeasured; target model/channel |
| Naturalness | Selected component/voice combination | Actual voice/mode listening | Actual native/cascaded combination |
| Wording control | Configurable components, not business certainty | Managed settings plus retained-value audit | Versioned voice/tools still need business gates |
| Tools/transfers | Current mode/workflow rules | Both graph directions, overrides, model limits | Reconnect tools/toolboxes/optional specialists |
| Per-minute economics | Platform/components/tools by contract | Platform minutes + input/cached/output tokens | Hosting, audio, tools and optional storage |
| Operations | More choices/combinations | Fewer managed settings, migration constraints remain | New definition/tools/channel migration, not renaming |

ElevenLabs describes its Realtime models as speech-to-speech products. The word alone still does not establish identical regional backends, configurable fields or charges.[1][2] Internal computation was not inspected; no quality ranking is made.

## 🧪 ⑤ TCO per 10,000 minutes, token deduplication and seven cards

**Synthetic normalized meter:** 10,000 minutes at assumed USD0.09/minute=$900. Total input20M tokens including4M cached; output4M. Assume uncached$10/M, cached$2/M, output$40/M.

| Assumed charge | Calculation | USD |
| --- | --- | ---: |
| Platform time | 10,000×0.09 | 900 |
| Uncached input | (20M−4M)×10/M | 160 |
| Cached input | 4M×2/M | 8 |
| Output | 4M×40/M | 160 |
| **Total / 10,000 minutes** | **Sum** | **1,228** |

Rates/counters are assumptions, not ElevenLabs/Azure quotes. First normalize actual usage into a contract where cached input is a subset of total input; do not subtract raw vendor fields without checking semantics. Split audio/text/image categories when priced separately and deduplicate included platform components. Telephone, concurrency, support, tax and implementation are excluded.

The local model checks a Max limit of1,023 as blocked and1,024 as passing only that subset rule. One threshold does not establish full publication. Sixty concurrent calls require workspace, model, access, tools and transfer capacity; a mode name or monthly budget proves none.

[Local checks](../experiments/voice-economics/realtime-mode.mjs) · [Sealed assumptions](../experiments/voice-economics/realtime-mode.en.report.json) · [English seven cards](../site/economics/realtime-mode-cards.html) · [中文](../site/economics/realtime-mode-cards.zh-CN.html).

Of six synthetic plans, five are blocked/pending and one passes local checks. **All still require provider validation.** No API update, workspace inspection, publication or cloud speech test occurred.

## 🛠️ ⑥ Presales and release checklist

- [ ] Verify exact product, workspace rollout, region and governance.
- [ ] Inventory stored, effective and ignored-but-retained settings.
- [ ] Revalidate retained values before rollback.
- [ ] Inspect all related incoming/outgoing transfer edges and versions.
- [ ] Check workflow overrides of managed settings/output limits.
- [ ] Separate draft save, local checks, publication and journey success.
- [ ] Migrate tools/knowledge/identity, telephony and recording independently.
- [ ] Deduplicate platform time, usage categories and cached subsets.
- [ ] Gradually route new sessions; drain old calls and exercise rollback.
- [ ] Measure latency/quality/transfers/cost before vendor ranking.

### Sources, freshness and daily capability observation

1. [ElevenAgents Realtime modes, limits, regions and billing](https://elevenlabs.io/docs/eleven-agents/customization/realtime-models).
2. [ElevenAgents, Realtime and Speech Engine layers](https://elevenlabs.io/docs/eleven-agents/overview).
3. [Foundry migration from text-agent Voice Live integration, updated December18](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/migrate-from-voice-live).
4. [ElevenLabs Realtime client compatibility](https://elevenlabs.io/docs/eleven-agents/guides/openai-realtime-compatibility).

**Observed this round:** current December18 documentation makes managed settings, transfer-mode restrictions and layered billing explicit; Foundry's updated guide separates new voice-agent ownership from the previous text-agent integration. Review application contracts rather than assuming equivalent branding. This is not a claim of a launch today.

> **Verified 2026-12-24.** Official mechanisms are supported; workspace/region/compliance eligibility, publication, prices and efficacy remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor terms. AI-assisted; architecture, release and procurement should review together.
