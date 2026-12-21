# Voice-support RAG: relevant citations are not authority, and applicable policy is not always the newest

> [中文](voice-rag-policy-publication-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic metadata, no real search/identity/model calls. Retrieval, permission sync, speech quality and latency unmeasured.

## 📌 ① Executive decision

Authorize retrieval before content exposure, check business applicability, then draft speech. Relevance, citations and recent timestamps prove neither visibility rights nor applicability.

The authoritative business system selects policy version/as-of date for the transaction; do not retroactively impose the newest release on old orders. Current permission and intent changes invalidate cached/late answers.

Current Foundry IQ/Azure AI Search docs distinguish native permissions, app-managed filters and preview features. Some ACL sources/API 2026-10-01 are GA; Purview label enforcement remains preview.[1] A GA heading does not make every source/feature GA.

## 🎯 ② Customer and architect Q&A

### Q1: Why can “thirty-day returns” be wrong despite a citation?

It may describe another market/product/locale, a draft or another order period. Relevance finds candidates; business rules determine applicable scope/version/date.

Conflicting approved applicable facts require review, not top-one selection. A citation establishes a basis, not truth/applicability or faithful generation.

### Q2: Does a permission field complete authorization?

No. Microsoft's string-filter pattern is not authentication; the app must use trusted principals/grants on every query.[2] Native filtering also has source/API/sync limits.

Never send unauthorized bodies to an LLM and rely on prompts/output filtering afterward. The local model is metadata consistency, not actual identity/ACL. Document text/enrichment/model parameters cannot grant permissions.

### Q3: What if policy or access changes mid-call?

Bind caches to business-applicable policy, market/product, approved source locales and current permission epoch. Answer plans retain turn/evidence. Changed access requires requery; corrections invalidate old output.

Historical order terms and current service policy differ. Slow retrieval can acknowledge progress, not approve a refund. Framework tools do not implement enterprise policy publication.[3]

## 🧭 ③ Decision and reference

![Official Foundry IQ voice-policy reference](../site/workflows/policy-architecture.svg)

Query authorization, business applicability and actual refunds are different boundaries. APIM does not determine policy truth. [Icon provenance](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["Business question"] --> P{"Current identity/query authority verified?"}
  P -- No --> Q["Fix authorization before model exposure"]
  P -- Yes --> B["Authoritative version/as-of date/market/product"]
  B --> R["Retrieve permitted applicable evidence"]
  R --> C{"Required facts complete and consistent?"}
  C -- No --> H["Explicit uncertainty, requery/human"]
  C -- Yes --> V{"Permission epoch and turn still current?"}
  V -- No --> X["Discard old plan and requery"]
  V -- Yes --> E["Draft verifiable explanation; actions separate"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant V as Voice agent
  participant B as Business/authority
  participant S as Authorized retrieval
  U->>V: Can this order be returned?
  V->>B: Current identity/order/market
  B-->>V: Applicable v2/date, not necessarily newest v3
  V->>S: Current permission and scope
  S-->>V: Permitted v2 facts/citations
  B-->>V: Permission epoch changed
  V->>V: Suppress old answer and requery
  V-->>U: Explain current verified outcome
```

## 📊 ④ Selection matrix

| Dimension | Foundry IQ / Azure AI Search | Framework + custom RAG | Managed knowledge base |
| --- | --- | --- | --- |
| Access | Exact native/filter/API/source | Enterprise trusted identity/query scope | Verify per-user/document controls |
| Timing/quality | Unmeasured auth/query/speech | Unmeasured sync/tool/playback | Hits are not task success |
| Wording | Citations plus business checks | Explicit facts/approved segments | Verify sources/stale-content behavior |
| Tools | Search does not authorize actions | Separate business confirmation | Function calling is not authority |
| Observability | Permission/applicability/source reasons | Minimized traces, no unauthorized body | Export versions/update/delete/state |
| Cost | Index/planning/queries/embeddings/models | Data/models/compute/governance | Plans/knowledge/models/channels |
| Operations | Less retrieval integration, same governance | Most control/responsibility | Product lifecycle/access constraints |

Agentic planning differs from classic hybrid/semantic retrieval; neither removes permission or applicability duties.[4]

## 🧪 ⑤ Budget and publication freeze

**Synthetic:** 10,000 voice/runtime minutes × $0.12; 5,000 queries × $0.003; $200 fixed index, $50 refresh, 500 review minutes × $0.50 = **$1,715**. Hypothetical, not Azure pricing. Quote additional embedding/reindex/storage/media/tax/licenses.

**Synthetic timing:** endpointing 350ms, authorized retrieval 500ms, explanation 300ms, first speech 300ms = 1,450ms, not P95. Do not skip authorization/conflict checks to hit a number.

Fifty sessions with two queries/minute imply one hundred queries/minute demand; agentic planning can add subqueries. Verify actual model/data-source quotas, not media slots.

[Metadata model](../experiments/enterprise-voice-workflows/policy.mjs) and [workbench](../site/workflows/policy.html) exercise scope/as-of/version/permissions/turn/missing/conflicts, not live ACL or answer generation.

[Shift public-source metadata](../experiments/enterprise-voice-workflows/source-checks.json) freezes at 05:15. It retains timestamps/status/hashes, not pages. Hashes, Last-Modified and HTTP200 are not truth, availability or model-performance proof. Final artifact acceptance binds actual Git revision/dependencies; prior drafts cannot stand in for changed content.

[English 7-card synthetic evidence](../site/workflows/policy-cards.html) · [中文](../site/workflows/policy-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Verify trusted query authority/API/source/GA-preview scope.
- [ ] Do not accept grants from content/enrichment/models.
- [ ] Trim before LLM exposure, not afterward.
- [ ] Let business context select version/as-of, not always latest.
- [ ] Check market/product/locale/approval/effective interval.
- [ ] Escalate missing/conflicting required facts.
- [ ] Invalidate changed permission/scope/turn caches.
- [ ] Citations support explanations, not action authority.
- [ ] Include refresh/subqueries/models/governance/media cost.
- [ ] Accept final revision/dependencies with real receipts; missing metrics stay null.

### Sources

1. [Document access scope](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview).
2. [String filters and identity boundary](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search).
3. [LiveKit external RAG](https://docs.livekit.io/agents/logic/external-data/).
4. [Classic/agentic RAG](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview).

> Checked 2026-12-22. Public scope is sourced; customer implementation, quality/timing/full cost unverified. Confirm Azure [pricing](https://azure.microsoft.com/pricing/calculator/) and feature/API terms.
