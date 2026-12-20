# Slow CRM/RAG voice workflows: acknowledge progress without claiming completion

> [中文](slow-tool-voice-promise-reconciliation-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted; cases, timing and rates are synthetic, not provider/customer measurements.

## 📌 ① Executive selection summary

**Progress, factual answers and completed business actions are different states.** Voice explains waiting; the business layer owns authorization, execution and reconciliation; audit compares spoken commitments with actual records. HTTP success or submitted work does not prove completion.

LiveKit distinguishes context progress from directly played filler.[1] GPT-Live decouples voice/backend while the app retains permission, confirmation and task ownership.[2] All routes need the same business-result gate.

## 🎯 ② Customer and architect Q&A

### Q1: How can a slow lookup avoid sounding frozen?

Explain the lookup immediately and update only real phase changes. Brief noncommittal filler may fill quiet gaps without talking over users. Bound waiting and offer human/callback exits. Never loop “almost done” indefinitely.

Measure progress audio and the final answer separately. Faster acknowledgment does not establish faster task completion.

### Q2: What happens when an old tool returns after interruption?

Bind requests to the current version. Corrections invalidate old answer plans. Stopping speech does not cancel a committed transaction. Reconcile uncertain execution by request ID before retrying irreversible work.

Reads require current authorization. Writes require controlled confirmation and idempotency; a model cannot approve itself.

### Q3: How can “said success, actually failed” be detected?

Link completion speech to request ID, current version, authorization and business state. Pending permits progress only; failed reports failure; unknown requires reconciliation. A successful write still needs observed commit evidence.

Post-call spoken commitments can be reconciled with CRM facts, subject to independent consent, minimization and retention controls. A pure predicate tests logic, not authenticated events or distributed transactions.

## 🧭 ③ Decision and reference architecture

```mermaid
flowchart TD
  A["Tool result"] --> V{"Current version and authorization?"}
  V -- No --> X["Suppress obsolete / reauthorize"]
  V -- Yes --> S{"Business state"}
  S -- pending --> P["Progress only"]
  S -- unknown --> U["Reconcile status"]
  S -- failed --> F["Report failure and exit"]
  S -- succeeded --> C{"Write commit observed?"}
  C -- Yes or read-only --> R["Report current fact"]
  C -- No --> U
```

```mermaid
flowchart LR
  User["Browser/app/phone"] <--> Voice["Native/cascade/delegated voice"]
  Voice --> Jobs["Versioned authorized task, timeout and idempotency"]
  Jobs --> Tools["CRM / ERP / RAG"]
  Jobs --> Gate["Completion-speech gate"]
  Gate --> Voice
  Voice --> Audit["Recording/commitment reconciliation"]
  Tools --> Audit
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant V as Voice
  participant B as Business state
  U->>V: Change appointment
  V-->>U: Checking available times
  V->>B: Current-version task
  U->>V: Interrupt and correct date
  V->>B: Invalidate old answer version
  B->>V: Old successful callback
  V->>V: Suppress old claim; reconcile execution
  B->>V: Current fact
  V-->>U: Explain accurately; reconfirm if needed
```

## 📊 ④ Selection matrix

| Dimension | Blocking cascade | Async framework tools | Duplex/delegated backend |
| --- | --- | --- | --- |
| First/final audio | Unmeasured; blocking exposed | Separate milestones | Progress versus facts |
| Naturalness | TTS review | Selected model/TTS | Duplex model review |
| Wording | Inspectable intermediate text | Distinct progress/filler | Voice/business rules separated |
| Tools | Transparent but blocking | Nonblocking framework, owned business state | Delegation/cancellation/reconciliation |
| Cost | Components/waiting/people | Models/channel/progress/runtime | Duration/backend/tools/people |
| Operations | Component failures | Async versions/queues | Multilayer task recovery |

Do not assume Pipecat's basic function-calling example implements identical LiveKit async/filler semantics; verify the selected version.[1][3]

## 🧪 ⑤ 10,000-minute TCO, concurrency and 7-card evidence

**Synthetic:** 10,000 AI minutes at $0.10, $200 operations and 500 human-review minutes at $0.50 gives $1,450. Two thousand calls with six extra billed waiting seconds add 200 minutes, or $20. Queries, backend tokens and repeat calls are additional—not zero. This is not a vendor quote or proof that async saves money.

Thirty voice sessions × 1.5 mean pending reads gives forty-five mean tasks. Tool quotas, timeouts and rate limits differ from voice concurrency. Dependent writes cannot be blindly parallelized.

[Gate PoC](../experiments/voice-application-selection/promise.mjs) · [Synthetic report](../experiments/voice-application-selection/promise.report.json) · [English 7-card](../site/promise-selection-cards.html) · [中文](../site/promise-selection-cards.zh-CN.html). Run `node --test experiments/voice-application-selection/promise.test.mjs`. Audio latency, reconciliation accuracy and model capability are unmeasured.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Distinguish progress, facts and completion.
- [ ] Use genuine phase updates and bounded filler/human exits.
- [ ] Bind callback request/version/authorization; reject old/future versions.
- [ ] Separate stopped audio from canceled work; reconcile unknown results.
- [ ] Require current confirmation/idempotency for writes.
- [ ] Compare commitments with records; report failures explicitly.
- [ ] Measure acknowledgment and completion separately.
- [ ] Approve recording/transcript consent, access and retention.
- [ ] Include tools, tokens, waiting and repeat calls in cost.
- [ ] Inject timeout, duplicates, corrections and unknown states.

### Official sources

1. [LiveKit async tools](https://docs.livekit.io/agents/logic/tools/async/).
2. [GPT-Live delegation](https://developers.openai.com/api/docs/guides/live-delegation).
3. [Pipecat function calling](https://docs.pipecat.ai/pipecat/learn/function-calling).
