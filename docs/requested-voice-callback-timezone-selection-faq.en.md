# Requested service callbacks: recheck permission, local time and the original attempt at dispatch

> [中文](requested-voice-callback-timezone-selection-faq.md) | **English** · Checked 2026-12-22. Explicit customer-requested service only, not marketing campaigns. Local plan never dials or enables trial outbound. Not legal advice; real answer/SLA/cost unmeasured.

## 📌 ① Executive decision

Scheduled does not mean permanently permitted. Preserve purpose, confirmed UTC bounds/IANA zone, case, permission reference and version; recheck on dispatch. Revocation/resolution/expiry stop new attempts; reconcile unknown old work.

Existing repository followups remain `planned_not_dialed`. This PoC explains time zones, DST and current admission, not a dialer.

Retell creation replay protection has bounded retention/matching; Twilio CPS queues can delay execution, and queue estimates are not customer-window guarantees.[1][2]

## 🎯 ② Customer and architect Q&A

### Q1: Why verify again after the customer requested tomorrow's call?

The case may be resolved, rescheduled or permission withdrawn. Model consent is not authoritative. Use existing customer/agent confirmation and current approved contact policy.

Do not infer time zone from phone country code or extend service permission to marketing. Legal/recording/DNC/region requirements need qualified review.

### Q2: How do UTC and business hours combine?

Confirm absolute start/end instants, then evaluate local hours/excluded dates in the customer's IANA zone. Fixed offsets fail at DST changes.

The planner evaluates one instant, not provider execution. Queueing may push actual dialing outside the window. Verify cancellation/deadline support or request a new window; estimates alone are not guarantees.

### Q3: Is a new key safe after a timed-out create?

No. The original call may exist. Preserve immutable intended-call data and query/retry the original operation.

Retell currently documents approximately one-hour successful-response replay; current state requires a separate lookup, and the same key can create again after expiry. Same key/API-key/numbers may replay the old result despite changed other fields; validate enterprise intent.[1] Revocation stops new attempts but does not erase pending/unknown calls.

## 🧭 ③ Decision and reference

![Official Azure callback reference](../site/workflows/callback-architecture.svg)

Speech/Voice Live is the speech layer on supported phone ingress, not the carrier/compliance operation. Queue, app/case authority, reservations and actual provider receipts remain distinct. [Icons](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["Customer requests service callback"] --> C["Store purpose/case/UTC window/zone"]
  C --> V{"Current permission/case/version/policy valid?"}
  V -- No --> X["Cancel new attempts; reconcile existing work"]
  V -- Yes --> O{"Original attempt"}
  O -- pending/unknown --> R["Query original call; no duplicate"]
  O -- completed --> E["Report existing attempt"]
  O -- none --> T{"UTC/local window and capacity available?"}
  T -- No --> Q["Wait/new window, no dial"]
  T -- Yes --> G["Guarded production dispatch; lab remains plan-only"]
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant P as Plan ledger
  participant D as Dispatcher
  participant V as Phone provider
  U->>P: Explicit service request/window
  D->>P: Recheck latest permission/case/window
  alt Revoked/resolved
    P-->>D: Cancel new work; reconcile in-flight
  else Still valid
    D->>V: Guarded same-intent create
    V--xD: Unknown result
    D->>P: Retain original ID/uncertain reservation
    D->>V: Query under contract, not new intent
  end
```

## 📊 ④ Selection matrix

| Dimension | Existing CCaaS callback | Managed phone + agent | Custom orchestration |
| --- | --- | --- | --- |
| Ingress | Verify numbers/regions/queues/permission | Phone provider/number/model | Speech API is not carrier/compliance |
| Timing/quality | Unmeasured queue/create/ring/answer | API success is not a human answer | Separate milestones/business outcome |
| Wording | Approved purpose/disclosure/exit | Current facts and confirmation | No model-approved contact |
| State | Case/permission/version | Idempotency retention/current status | Own plans/reservations/unknowns |
| Observability | Plan/dispatch/attempt/answer/result/cost | Provider and enterprise IDs | Minimal logs, no raw phone data |
| Cost | Platform/human/phone | AI/legs/numbers/rate/concurrency | Models/media/dispatch/on-call |
| Operations | Preserve mature human flow | Less telephony code, current policy still yours | More than a scheduled job |

Verify DNC options/defaults explicitly; no platform switch replaces legal review.[1]

## 🧪 ⑤ Incremental cost and timing

**Synthetic:** 10,000 inbound AI minutes + 1,000 additional callback AI minutes at $0.12 runtime/voice; callback phone $0.015/min; people $500, fixed $300, uncertain planning reserve $50 = **$2,185**.

These are not country/provider quotes. Reserve is not consumed spend: report consumed/reserved/released separately. Do not double-count callbacks already in baseline.

**Synthetic dispatch checks:** case/permission 150ms, time zone 20ms, capacity/budget 100ms, create response 500ms = 770ms—not ringing, answer, task completion or SLA. CPS differs from concurrency and queue delay.

[Read-only planner](../experiments/enterprise-voice-workflows/callback.mjs) and [workbench](../site/workflows/callback.html) cover revocation/resolution/version/quiet hours/unknown/DST. No phone API or real DNC screening; trial outbound remains disabled.

[English 7-card synthetic evidence](../site/workflows/callback-cards.html) · [中文](../site/workflows/callback-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Define service purpose/request/window/zone/revocation.
- [ ] Recheck current permission/case/version/policy.
- [ ] Never let model parameters or caller ID grant consent.
- [ ] Test UTC/local hours/holidays/DST.
- [ ] Validate queue/deadline/cancel; avoid near-expiry blind submission.
- [ ] Reserve rate/concurrency/humans/budget before create.
- [ ] Preserve immutable intent; query unknown and expired-key attempts.
- [ ] Revocation cancels new work while existing state is reconciled.
- [ ] Separate create/answer/task/usage/finance evidence.
- [ ] Obtain legal/operations approval for actual jurisdiction/contact/recording rules.

### Sources

1. [Retell outbound/idempotency/DNC](https://docs.retellai.com/deploy/outbound-call).
2. [Twilio CPS/queue time](https://www.twilio.com/docs/voice/api/call-resource).
3. [Existing plan-only state](../packages/business-core/state.ts) and [trial guard](../apps/retell-demo/server/budget.ts).

> Checked 2026-12-22. API scope is sourced; legal applicability, actual outcomes, prices and allocations unverified. No marketing-campaign or contact-restriction evasion workflow is provided.
