# Enterprise voice knowledge: a platform-managed KB or shared enterprise retrieval?

> [中文](voice-knowledge-ownership-selection-faq.md) | **English** · Checked 2026-12-23. Knowledge-layer selection for web/phone support and employee assistants. Published component rates are separated from **synthetic** workload/own allocations. Actual queries, account access and model calls: 0.

## 📌 ① Executive selection summary

**Consider managed KBs for approved public FAQs; qualify user permission and update ownership before selecting retrieval for restricted enterprise data.** A OneDrive connector, relevant match or citation does not establish this caller's right to receive the content.

| Content | Consider | Independently establish |
| --- | --- | --- |
| Approved public product/returns FAQ | Managed voice KB, less integration | Publication scope, update/withdrawal and actual answer quality |
| Restricted material shared across voice/web/employee apps | Shared enterprise gateway and trusted-user permission path | Source permissions, chunk propagation, query identity and freshness |
| Balances, order status and current account facts | Authorized business APIs | Current identity, object scope and result semantics |
| Public help plus private account service | Layered hybrid | Keep public knowledge separate from restricted services |

This compares **knowledge ownership, permission paths and billing units**. See [policy publication](voice-rag-policy-publication-selection-faq.en.md) and [slow-tool promises](slow-tool-voice-promise-reconciliation-selection-faq.en.md) for existing version/wording controls.

## 🎯 ② Customer and architect Q&A

### Q1: Why review permissions and updates when a OneDrive connector already exists?

Connector access and end-user answer authorization differ. Retell's current connector covers the connected account's own OneDrive files, not a general SharePoint library, shared-with-me or OneNote connection.[2] Do not move restricted files to bypass source controls; use an approved supported retrieval/publication path.

Changes follow the enabled 24-hour refresh cycle. The documentation says content that cannot be fetched again—including deletion, lost permission or removed connection—can continue serving previously synchronized retrieval content.[1][2] **A connected source and enabled refresh are not withdrawal or real-time permission-revocation receipts.** Sensitive withdrawal needs explicit suspension/cleanup and review procedures.

This does not establish that managed platforms support no permission mechanisms. Qualify the exact version, source, user identity and product mechanism; unavailable evidence remains unknown rather than proving universal absence.

### Q2: Can't a KB Instruction say “only answer with documents this user may read”?

Not sufficiently. Retell describes Knowledge Base Instruction as guidance for pre-retrieval query rewriting, not filtering or rewriting returned chunks.[1] Query guidance, relevance thresholds and access authorization differ.

Azure likewise distinguishes application-managed security filters from native permission filtering. String filtering depends on trusted application identity/group retrieval and filter construction; writing a user's ID string does not authenticate it. Native filtering still needs supported source permissions, ingestion propagation and an actual user-identity path.[3] **An application authorized to query Search is not proof its business user may read every document.**

Do not label all capabilities preview. Current documentation lists SharePoint ACLs, ADLS Gen2 ACL/RBAC and standard Blob container RBAC as GA with data-plane REST API `2026-10-01`, while Purview sensitivity labels and other marked capabilities remain preview.[3] Qualify supported source-permission subsets, chunk propagation and revocation freshness—not “all source rights automatically preserved.”

### Q3: Why consider enterprise retrieval if the managed increment is only $0.005/minute?

That Retell component is a **KB-enabled call-minute increment**, not complete voice pricing or a per-query fee.[1][4] Shared retrieval can be selected for cross-channel consistency, restricted-data permissions, source lifecycle and existing knowledge operations—not a guarantee of lower cost.

For attached KBs, Retell documents retrieval attempts before response generation. Its actual internal query count cannot be inferred from this fixture's business turns needing knowledge. Retrieved chunks also enter prompts and can affect applicable prompt-length surcharges; qualify exact models/terms.[1] More chunks are neither free quality nor 100% factual correctness.

### Capability radar

This round tracks current Retell connector/update/meter contracts and source/API-specific GA versus preview permission capabilities in Foundry IQ (Azure AI Search).[1][2][3] Verification is not launch day; vendor retrieval-latency descriptions are not this application's measured P95.

## 🧭 ③ Decision tree, reference architecture and sequence

```mermaid
flowchart TD
  A["Enterprise voice knowledge request"] --> B{"Approved public information?"}
  B -- Yes --> K["Managed KB: publication, update, withdrawal and answers"]
  B -- No --> U{"Trusted business-user identity available?"}
  U -- No --> H["Public help / authorized channel"]
  U -- Yes --> T{"Document knowledge or current account facts?"}
  T -- Documents --> R["Qualified enterprise retrieval: source rights and query identity"]
  T -- Current facts --> P["Authorized business API"]
  K --> E["Complete experience, evidence and cost acceptance"]
  R --> E
  P --> E
```

```mermaid
flowchart LR
  S["Approved public sources"] --> K["Managed voice KB: index and refresh"]
  U["Voice user"] --> V["Qualified voice / orchestration"]
  V --> K
  V --> G["Enterprise gateway: trusted identity and object scope"]
  D["Enterprise sources + trusted permission metadata"] --> I["Shared enterprise index / retrieval"]
  G --> I
  G --> B["Current business APIs"]
  I --> R["Authorized evidence, source and version"]
  K --> R
  B --> F["Structured business outcome"]
  R --> A["Answer organization and necessary confirmation"]
  F --> A
  A --> V
```

```mermaid
sequenceDiagram
  participant U as User
  participant V as Voice entry
  participant G as Enterprise gateway
  participant R as Qualified retrieval
  participant E as Evidence/operations
  U->>V: Ask a question
  V->>G: Restricted request, no identity inferred from caller number/metadata
  G->>G: Check trusted identity, purpose, object and source scope
  G->>R: Retrieve through a supported permission path
  R-->>G: Authorized evidence/freshness or missing/unknown
  G-->>V: Usable evidence or explicit inability to answer
  V-->>U: Answer from applicable evidence, not filler as fact
  G->>E: Minimal request/result/update state, not default full sensitive text
```

Rectangles describe responsibilities, not product icons. Direct indexes, managed knowledge bases and source-side retrieval each need their own permission-contract qualification.

## 📊 ④ Cross-option matrix

| Dimension | Managed voice KB | Shared enterprise retrieval | Layered hybrid |
| --- | --- | --- | --- |
| First speech/interruption | Unmeasured; vendor statements are not project P95 | Unmeasured; identity, retrieval, generation and playback | Unmeasured by actual route |
| Naturalness | Selected speech model, not KB itself | Same | Same |
| Script control | Relevant chunks still need business applicability | Common policies/sources with correct implementation | Public FAQs and restricted facts have clear owners |
| Permissions/tools | Qualify exact source/user mechanism | Gateway owns trusted identity and supported permission path | Account facts use business APIs, not similarity |
| Cost units | Enabled minutes plus extra stored KBs and voice/model | Capacity, updates, operations and attempts | Fees can coexist; old storage is not automatically removed |
| Operations | Less retrieval runtime, still publication/withdrawal | Cross-channel consistency plus permission/knowledge operations | More routing boundaries, prevent bad fallbacks |
| Fit | Public FAQ and bounded approved collection | Multiple channels, restricted material, existing capability | Public support plus authorized account services |

Synchronized content does not prove complete coverage or deletion. Include old content, indexes, chunks and scope-qualified caches in lifecycle inventories.

## 🧪 ⑤ Knowledge layer per 10,000 minutes: minutes, attempts and storage

The synthetic managed alternative enables KB for all 10,000 voice minutes and **explicitly assumes two billable extra KBs**, rather than inferring free allowance from one application's inventory. Public documentation states the first ten are free, extra KBs are $8/month, and usage is $0.005/enabled minute regardless of attaching one or multiple KBs.[1][4]

| Component | Managed KB alternative | Shared retrieval alternative |
| --- | --- | --- |
| Same known Retell voice infrastructure | 10,000×$0.055 = $550 | Same $550, not removed |
| Managed KB usage | 10,000×$0.005 = $50 | Disabled in this alternative: $0 |
| Extra managed storage | 2×$8 = $16 | Explicitly no retained billable extras: $0 |
| Own retrieval attempt allocation | No own layer; internal vendor count unknown | 4,950×**assumed** $0.01 = $49.50 |
| Own capacity/operations/update | Enterprise-side operation unquoted, not free | **Assumed** $200+$250+$50 = $500 |
| Components currently enumerated | **$616** | **$1,099.50** |

**These are not complete, same-scope quotes and cannot rank complete solution cost.** The shared side contains hypothetical own allocations; enterprise knowledge-operation allocations for the managed route are unresolved. Neither fills model, voice, telephony, implementation or governance unknowns with zero; full TCO stays `null`. The own $0.01/request is an internal planning allocation, **not an Azure AI Search retail per-query price**.

Own workload: 2,000 sessions×five question turns×60% grounded = 6,000 intents; a hypothetical 25% hit **qualified permission-scoped** caches, leaving 4,500 misses. Ten percent of misses each add one attempt: 450 extra, **4,950 attempts** total. This is expected planning, not live logs or Retell's internal retrieval count. Actual cache-scope review has not happened.

Increasing scoped hits to 50% yields 3,300 own attempts but leaves the managed enabled-minute fee at $50. Retaining two billable managed KBs in the shared design adds $16: changed routing does not delete assets. Unknown billable storage or own unit allocation leaves the respective totals `null`.

Retrieval, permission-path, first-speech latency and answer quality at 1/10/40 sessions are unmeasured. Measure the complete path and coverage, not component timings added into a business P95.

[English 7-card](../site/knowledge-ownership-selection-cards.html) · [中文](../site/knowledge-ownership-selection-cards.zh-CN.html) · [Archived inputs/rates/allocations](../experiments/voice-application-selection/knowledge-ownership.report.json).

Reproduce: `node --test experiments/voice-application-selection/knowledge-ownership.test.mjs`; regenerate: `node experiments/voice-application-selection/knowledge-ownership-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Separate public material, restricted documents and live account facts with publication owners.
- [ ] Qualify connector scope; do not copy restricted files to bypass controls.
- [ ] Do not infer identity from caller numbers, public keys, metadata or relevance.
- [ ] Separate query rewriting, string filtering, native permission checks and application identity.
- [ ] Check source/API-specific GA/preview, allowed/denied cases and chunk permission propagation.
- [ ] Verify updates, withdrawal, lost access and removed connections against retained content.
- [ ] Separate storage, ingestion quotas, refresh and deletion; unknown quota is not zero/exhaustion.
- [ ] Reuse caches only within tested permission/policy scopes.
- [ ] Separate enabled minutes, stored KBs, retrieval attempts and LLM context fees.
- [ ] Accept full-scope quotes and end-to-end measurements; $66 is not complete voice cost.

### Sources, freshness and limitations

1. [Retell KB retrieval, query guidance, refresh, quotas and pricing](https://docs.retellai.com/build/knowledge-base).
2. [Retell OneDrive scope, refresh and retained inaccessible-source behavior](https://docs.retellai.com/integrations/microsoft-onedrive-knowledge-base.md).
3. [Foundry IQ (Azure AI Search) document permissions and GA/preview](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview).
4. [Retell published Voice Infra/KB usage/storage components](https://www.retellai.com/pricing).

> **Medium confidence in documented components; actual identity/data/model integration unverified.** Checked 2026-12-23, not a vendor commitment, legal conclusion or model-accuracy score. Quote Azure capacity with the [official calculator](https://azure.microsoft.com/pricing/calculator/) and contract; all own retrieval allocations here are hypothetical. AI-assisted research requires business, data, identity, platform, knowledge-operations and procurement review.
