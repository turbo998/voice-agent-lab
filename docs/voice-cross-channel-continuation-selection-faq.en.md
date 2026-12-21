# Cross-channel voice continuation: resume the case, not an unconfirmed business action

> [中文](voice-cross-channel-continuation-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic accounts/local state; no identity-provider or phone calls. Actual recovery, quality and latency **unmeasured**.

## 📌 ① Executive decision

Media reconnection, model context, identity refresh and business continuation are distinct. After a dropped call, an app resumes current case facts—not replayed audio followed by a duplicate refund/booking.

A continuation reference locates work, not identity. Use established authentication and current scope. Preserve the original operation/result; claim an owner epoch atomically so the old channel cannot start new writes. Pending/unknown work is reconciled, not treated as unexecuted.

Current docs distinguish Gemini Bidi resumption from Live Interactions maintenance reconnect, and GPT-Live voice/transcript/backend progress.[1][2] None automatically migrates CRM transactions.

## 🎯 ② Customer and architect Q&A

### Q1: Does a “continue” link avoid authentication?

No. Minimize references; omit raw customer data and durable credentials. The current authenticated account needs access to the case. Use established identity libraries, not custom tokens, caller ID or recognized names.

Account changes, revocation and expiry invalidate old authority. Preserve verified non-sensitive intent to reduce repetition without bypassing identity checks.

### Q2: What if phone and app both remain active?

Use business ownership, not UI connectivity. Each takeover increments owner epoch; new writes require current owner/epoch. Only one contender wins a version. Notification asks the old channel to stop, but final checks cannot depend on prompt delivery.

Ownership changes do not undo in-flight execution. Report committed receipts; reconcile unknown work by original operation ID. New actions still need current confirmation and authoritative idempotency.

### Q3: How do native, cascade and managed platforms differ?

Provider context/resumption is model/API-specific. The enterprise determines which facts, pending operations and approved statements are restored. Cascades can explicitly rebuild a fact summary; managed phone services require actual app/web/human-path and billing validation.

Resumption, room reconnect and agent handoff are not equivalent. Test network loss, process restart, account change, competing channels and unknown execution; never infer RPO/RTO zero.

## 🧭 ③ Decision and continuation architecture

![Official Azure-icon continuation reference](../site/workflows/continuation-architecture.svg)

APIM governs APIs; app/authoritative services implement owner updates and reconciliation. Cosmos DB is an implementation option, not an external-CRM transaction wrapper. Notifications do not replace final epoch checks. [Icon provenance](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["Continue from new channel"] --> B{"Current account and scope verified?"}
  B -- No --> C["Authenticate/human verification; no sensitive disclosure"]
  B -- Yes --> D["Read case, original operation and owner epoch"]
  D --> E{"Conditional owner claim succeeds?"}
  E -- No --> F["Refresh; avoid competing writes"]
  E -- Yes --> G{"Original operation state"}
  G -- pending/unknown --> H["Reconcile original ID; no replay"]
  G -- committed --> I["Report durable receipt"]
  G -- none --> J["Current confirmation and business validation"]
```

```mermaid
sequenceDiagram
  participant P as Old phone
  participant U as Customer app
  participant R as Continuation control
  participant B as Business system
  P->>B: Original submission
  B--xP: Receipt lost; result unknown
  U->>R: Current authentication and case request
  R->>R: Conditional new owner epoch
  R-->>P: Request old output to stop
  P->>R: New write with old epoch
  R-->>P: Reject stale owner
  R->>B: Query actual original result
  B-->>U: Current result or explicit uncertainty
```

## 📊 ④ Selection matrix

| Dimension | Provider-native resumption | Custom cascade/business service | Managed phone + app/human |
| --- | --- | --- | --- |
| Ingress | Model/API-specific, not implicit cross-channel | Separate media, shared business reference | Verify actual supported combination |
| Latency | Unmeasured ready/audio/business milestones | Unmeasured identity/read/claim/reconcile | Unmeasured legs/queues/readiness |
| Wording | Old history cannot override current facts | Explicit snapshots and confirmation | Provider context plus enterprise gates |
| State/tools | History is not CRM persistence | Own epochs/idempotency/reconciliation | Managed runtime is not business authority |
| Observability | Minimal session/case mapping | Claim/conflict/original-operation reasons | Align legs/tools/CRM receipts |
| Cost | Sessions/history/backend/channel | State reads/storage/operations/overlap | Simultaneous legs, people/plans |
| Operations | Less media work, business still yours | Maximum control/responsibility | Less initial integration, product constraints |

Voice Live resource/model/processing scopes still apply when switching channels.[3]

## 🧪 ⑤ Latency budget, capacity and TCO

**Synthetic sequential budget:** authority 200ms, case read 200ms, owner claim 150ms, original operation lookup 500ms, first approved speech 300ms = 1,350ms—not P95. Interactive sign-in/human verification may take much longer.

10,000 baseline AI minutes + 100 overlap minutes at $0.12 voice/runtime; 2,000 reads at $0.001; 1,000 human minutes at $0.50; $300 fixed = **$2,014**, hypothetical. History tokens, phone legs, identity, licenses and recording remain separate. Do not double-count overlap already in the baseline.

Fifty active customers with 20% temporarily dual-channel may add ten media connections, not approved quota. Media, recovery, original-operation reads and humans have distinct capacities.

[Local model](../experiments/enterprise-voice-workflows/continuation.mjs) and [workbench](../site/workflows/continuation.html) test contention, stale owners, accounts, expiry and unknown results. No real authentication/media shutdown; allowed means further authoritative validation, not execution.

[English 7-card synthetic evidence](../site/workflows/continuation-cards.html) · [中文](../site/workflows/continuation-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Define media, history, identity and CRM recovery separately.
- [ ] References locate work; current identity/scope authorizes it.
- [ ] Account/revocation/expiry invalidate prior authority; no sensitive URL data.
- [ ] One owner wins a version; old-channel writes fail.
- [ ] Final checks survive lost notifications.
- [ ] Preserve original IDs/results; never replay unknown or committed work.
- [ ] Require current confirmation and authoritative idempotency.
- [ ] Verify current-context human handoff without universal zero-repeat promises.
- [ ] Test each model/API/SDK's restart/channel/region limits.
- [ ] Meter overlap/history/backend/reconciliation/people; keep measurements null.

### Official sources

1. [Gemini session scope](https://aistudio.google.com/docs/live-api/session-management).
2. [GPT-Live sessions](https://developers.openai.com/api/docs/guides/live-conversations).
3. [Azure Voice Live resources/processing](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to).
4. [Delegation ownership](https://developers.openai.com/api/docs/guides/live-delegation).

> Checked 2026-12-22. Public scope is sourced; customer recovery, identity/business systems, cost and timing are unverified. Confirm [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and terms. Not production certification or a custom authentication implementation.
