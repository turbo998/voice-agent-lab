# Enterprise voice platform exit: what really moves after exporting agent JSON?

> [中文](voice-platform-exit-assets-selection-faq.md) | **English** · Checked 2026-12-23. Contact-center and branded-assistant selection/exit planning. No account login, customer export, voice-model extraction or traffic migration. All budgets are **synthetic**.

## 📌 ① Executive selection summary

**Readable configuration, reusable APIs and independently runnable assets are different levels.** Review approved content, references, rights and target behavior—not just an export button.

| Asset | Preserve | Do not assume |
| --- | --- | --- |
| Prompts/policy | Authorized originals, responsibilities, versions and acceptance tasks | One system prompt reconstructs the whole business |
| Agent configuration | Resolved versions, engines, runtime settings and variable scope | Source IDs are target objects |
| Knowledge | Authorized original sources, provenance and access rules | Same files reproduce chunking/index/retrieval behavior |
| Brand voice | Actual access, rights and permitted original-material retention | Voice ID/output audio is an independently runnable model |
| Business interfaces | Contracts, authorization, outcomes and unknown-state handling | Same function name means same side effects/success |

This adds **asset portability and exit economics**. See [lifecycle/cutover](voice-platform-lifecycle-cutover-selection-faq.en.md) for carriers/ACS, in-flight work and operational switching.

## 🎯 ② Customer and architect Q&A

### Q1: Why isn't one agent JSON enough?

It may only be the dependency-graph entry point. Retell Get Voice Agent says conversation prompts/tools live in the referenced Retell LLM or Conversation Flow and must be read at the **matching response-engine version**, not independently fetched as latest.[1][2]

Its current duplex contract also separates `voice_prompt` for voice persona/style and backend handoff from `general_prompt` for backend procedures, tool rules and business facts.[2] One “master prompt” can omit another layer.

Record numeric versions, publication status and environment tags separately. Retell published versions are read-only; tags can move and carry dynamic variables, whose scope also needs checking during restoration.[3] This is a documented contract, not an account backup or SDK interoperability test performed here.

Vapi Get Assistant likewise exposes separate model, voice, transcriber, server and credential configurations/references.[4] That supports itemized inventory, **not an inference that Vapi and Retell JSON import into each other after renaming fields**.

### Q2: Can't a paid cloned brand voice move like an MP3?

Generated audio and an independently runnable voice model differ. ElevenLabs' public FAQ says clones cannot be downloaded/exported as standalone files. Authorized APIs can use account voices in other applications, but the service dependency remains.[5]

**Changing orchestration while continuing the same voice API does not exit the voice provider.** A voice ID in an orchestration platform does not establish access/rights in your separate provider account. Check original recordings, model access, output purposes, cross-platform use and brand listening acceptance separately.

Rebuilding is only considered with independent rights, contract and actual eligibility approval; no hosted-model extraction or restriction bypass is proposed. Even authorized reuse of the same original material does not guarantee identical voice behavior.[5] See [brand-voice qualification](enterprise-brand-voice-qualification-selection-faq.en.md).

### Q3: Do open LiveKit/Pipecat code and lower minute prices eliminate lock-in?

Owning authorized source, interfaces and tests helps reconstruction but does not confer third-party voice weights, training material, hosted indexes or equivalent behavior. Requalify selected plugins/models/languages, tool timing and data boundaries. This compares **responsibility and asset scope**, not a promised one-click framework converter.

Minute price is only one recurring component. Migration can require knowledge rebuilding, tool adapters, voice/business acceptance, parallel operation and greater ongoing operational allocations. Calculate net changes at the actual planned volume, then transition investment. Lower cost never substitutes for target qualification.

### Capability radar

The checked Retell documentation bears spec revision `2026-12-21-6967f3e`; layered prompts and versioned references directly change the exit inventory.[1][2] **This is a specification snapshot, not a December 23 launch, universal account availability or successful migration.** Actual export, conversion and listening equivalence remain untested.

## 🧭 ③ Decision tree, asset architecture and sequence

```mermaid
flowchart TD
  A["Enterprise voice platform exit"] --> B["Inventory authorized originals, versions and references"]
  B --> C{"Orchestration only, or also exit voice/knowledge providers?"}
  C -- Orchestration --> O["Verify continued API access and contracts"]
  C -- Complete exit --> R["Check exportability, rebuilding rights and target eligibility"]
  O --> T["Rebuild target objects, business interfaces and acceptance"]
  R --> T
  T --> Q{"Business behavior, voice and data boundaries qualified?"}
  Q -- No or unknown --> H["Continue pilot; no cutover approval"]
  Q -- Yes --> F["Review full transition/recurring economics and operational cutover"]
```

```mermaid
flowchart LR
  A["Source agent / resolved version"] --> E["Matching response engine / flow"]
  E --> P["Voice persona and backend prompts"]
  E --> K["Knowledge references"]
  A --> V["Voice / model references"]
  E --> T["Business interfaces / authorization"]
  P --> N["Provider-neutral authorized content / contract inventory"]
  K --> N
  V --> R["Separate voice rights/access review"]
  T --> N
  N --> B["Rebuild target objects / interfaces"]
  R --> B
  B --> X["Independent task acceptance, not import equals equivalence"]
```

```mermaid
sequenceDiagram
  participant O as Authorized asset owner
  participant S as Source configuration/assets
  participant R as Rights/business review
  participant T as Target design
  O->>S: Plan matched-version/reference reads, no account export here
  S-->>O: Separate config, knowledge, voice, interfaces and historical records
  O->>R: Review movable content, continued APIs or rebuilding rights
  R-->>T: Include only authorized material and contracts
  T->>T: Independently qualify business, voice, data and capacity
  T-->>O: Gaps, complete quotes and conditional economics
  O->>O: Separately approve cutover; no automatic source deletion
```

Rectangles describe application assets, not vendor icons. Real backups containing credentials, internal endpoints or customer data must not enter public Git. This report contains only synthetic inputs and public sources.

## 📊 ④ Cross-option decision matrix

| Dimension | Keep managed platform | Change orchestration, retain qualified voice/knowledge APIs | Rebuild own/other-provider solution |
| --- | --- | --- | --- |
| First speech/interruption | Unmeasured here | Unmeasured; altered integration needs acceptance | Unmeasured; migration is not performance equivalence |
| Naturalness | Current models/voices/contracts | Check cross-application API rights; listening path can differ | Independently assess authorized rebuild, no identical-voice promise |
| Script control | Current available controls | Preserve persona/backend separation; retest prompts/tools | More ownership and full behavioral regression |
| Tools/knowledge | Existing integration and dependencies | Rebind permissions, interfaces and index scope | Own semantics, retrieval and operation |
| Per-minute economics | Full platform/model/channel/operations | Original API fees remain plus new orchestration | Include rebuilding, overlap, rights and sustained operations |
| Operations | Less self-operation, lifecycle exposure remains | More provider boundaries and diagnosis | Most autonomy/integration/qualification responsibility |
| Fit | Qualified service, unclear exit benefit | Need orchestration control, retain suitable specialty services | Clear rights, target qualification and operating ability |

Readable agent configuration does not transfer recordings/consent, bills, in-flight business work or retention/deletion obligations. Inventory and approve them separately.

## 🧪 ⑤ Per 10,000 minutes and transition investment: cheaper minutes need not pay back

**Every rate, operation and transition allocation is hypothetical**, not platform pricing. Old: $0.10/minute+$1,000/month operations. New: $0.07/minute+$2,000/month operations.

| Synthetic monthly minutes | Old monthly plan | New monthly plan | Declared monthly savings | Simple conditional payback |
| --- | --- | --- | --- | --- |
| 10,000 | $2,000 | $2,700 | **-$700** | `null`: no positive savings |
| 20,000 | $3,000 | $3,400 | **-$400** | `null`: no positive savings |
| 100,000 | $11,000 | $9,000 | **$2,000** | Declared $9,000/2,000 = **4.5 months** |
| Target minute unquoted | $11,000 | `null` | `null` | `null`, not free |

Declared transition: inventory/version review $1,500; tool rebuilding $2,500; voice/knowledge qualification $2,000; independent acceptance $1,500; parallel operation $1,500. Total **$9,000**—not a refundable deposit or a minute price.

4.5 months is simple payback of **these declared assumptions** at stable 100,000 minutes/month. It excludes discounting, growth, unquoted exit obligations and extra scope, and is not a financial forecast. Target voice rights, migration qualification and actual contract TCO remain `null`. Unknown transition work keeps payback `null` even when recurring savings are calculable.

First speech, interruption, business completion, brand-voice consistency and parallel capacity at 1/10/40 sessions are all unmeasured. Qualify target business behavior before claiming savings; a positive budget simulation never authorizes migration.

[English 7-card](../site/migration-assets-selection-cards.html) · [中文](../site/migration-assets-selection-cards.zh-CN.html) · [Archived assumptions/calculations](../experiments/voice-application-selection/migration-assets.report.json).

Reproduce: `node --test experiments/voice-application-selection/migration-assets.test.mjs`; regenerate: `node experiments/voice-application-selection/migration-assets-reports.mjs`.

## 🛠️ ⑥ Presales and exit acceptance checklist

- [ ] Define whether orchestration, voice providers and knowledge services each change.
- [ ] Inventory authorized originals, resolved agent and matching engine/flow versions.
- [ ] Preserve voice-persona/backend prompts separately, not one system prompt only.
- [ ] Rebind tags/variables, knowledge references, voice IDs and business interfaces explicitly.
- [ ] Review original-material, model/API access, output and cross-platform rights separately.
- [ ] No hosted-model extraction or treating audio examples as voice weights.
- [ ] Rebuild knowledge/permissions/tools and independently test business semantics/unknown outcomes.
- [ ] Separate actual backups from public research; no credentials/customer data in public Git.
- [ ] Calculate volume-sensitive recurring changes plus migration, overlap and exit scope.
- [ ] Approve cutover, historical records and source deletion separately from export success.

### Sources, freshness and limitations

1. [Retell Get Voice Agent: referenced response engine/version](https://docs.retellai.com/api-references/get-agent).
2. [Retell Get LLM: matching versions, layered prompts, knowledge and interfaces](https://docs.retellai.com/api-references/get-retell-llm).
3. [Retell published versions/environment tags](https://docs.retellai.com/agent/version).
4. [Vapi Get Assistant: component configurations/references](https://docs.vapi.ai/api-reference/assistants/get).
5. [ElevenLabs: standalone clone export versus API use](https://elevenlabs.io/docs/help-center/product/voices/voice-cloning/can-i-export-my-voice-clones.md).

> **Checked 2026-12-23.** Public schemas do not establish your account rights, special contract, SDK support, portability or listening equivalence. No actual export, account access, model rebuild or performance test. AI-assisted research requires business, brand-rights, data, platform, procurement and qualified legal review.
