# Enterprise appointment agents: availability is not a booking—hold, confirm, then reconcile

> [中文](voice-appointment-slot-lease-selection-faq.md) | **English** · Checked 2026-12-21. Non-emergency service appointments, not clinical decisions. Architecture and synthetic local state model; **no cloud or voice-model measurements**.

## 📌 ① Executive decision

Separate availability, temporary hold, customer confirmation, committed booking and delivered notification. Two callers choosing the same slot require an authoritative conditional update—not fluent speech. Existing scheduling systems remain the source of truth.

Preserve browser/app/phone ingress and human queues. Native speech can explain; approved text/cards confirm date, time zone, location and fees. A model-generated consent field cannot authorize a booking. Bound slow-tool waiting and provide a human/callback exit.

**Checked today, not claimed as a new launch:** Azure's December 21 Voice Live overview distinguishes native and managed STT/text/TTS configurations.[1] LiveKit prebuilt tasks are documented as Python beta; Node.js parity must not be promised.[2][3]

## 🎯 ② Customer and architect Q&A

### Q1: Why can a slot disappear while the assistant asks for confirmation?

Other channels can reserve it while the user listens. Return slot ID, revision, time zone and validity. Say “temporarily held” only after a hold succeeds; conflicts require another lookup.

Lease duration is a product decision balancing confirmation time and abandoned holds. Corrections/account changes invalidate previous-turn confirmation. Expired holds require a new hold and readback, not a silent substitute time.

### Q2: Can retrying a timed-out confirmation create duplicate bookings?

Yes. A timeout is unknown, not unexecuted. Query the original operation ID; matching retries return its receipt. Reusing an operation ID for a different request is rejected.

An Azure reference can use Cosmos DB ETag/If-Match conditional updates; multi-item atomicity is limited to a logical partition.[4] An external calendar is not automatically inside that transaction. Use its native hold/confirmation operations if it is authoritative; your ledger records/reconciles requests rather than inventing success.

### Q3: Native, cascade or managed platform?

Evaluate natural speech with Voice Live/GPT-Realtime/Gemini Live while retaining backend authority. Explicit text is preferable for reviewed dates/fees. Twilio Relay manages STT/TTS but still requires normalization and an application workflow.[5]

LiveKit/Pipecat suit programmable multichannel state; Retell/Vapi suit rapid phone PoCs. All require actual calendar, handoff, timeout and data-boundary validation. Function calling does not imply leases, idempotency or customer approval.

## 🧭 ③ Decision and reference architecture

![Appointment reference using unmodified official Azure icons](../site/workflows/appointment-architecture.svg)

This is an Azure implementation option, not a deployment claim. API Management governs the API; application code owns business state. Cosmos DB is an authoritative ledger only where appropriate. Service Bus carries post-commit notifications, not booking authority. [Official icon attribution](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["Caller selects a time"] --> B{"Authoritative calendar supports atomic hold/confirm?"}
  B -- Yes --> C["Versioned lookup and temporary hold"]
  B -- No --> D["Read-only lookup plus human confirmation"]
  C --> E{"Current confirmation and unexpired lease?"}
  E -- No --> F["Refresh; invalidate old answer plan"]
  E -- Yes --> G["Conditional, idempotent confirmation"]
  G --> H{"Durable business result known?"}
  H -- Yes --> I["Report success; track notification separately"]
  H -- Unknown --> J["Query original operation; do not recreate"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant V as Voice/orchestration
  participant C as Authoritative calendar
  participant H as Human queue
  U->>V: Choose nine o'clock
  V->>C: Versioned hold request
  C-->>V: Hold or conflict
  V-->>U: Read back date/time zone/location; confirm
  U->>V: Current explicit confirmation
  V->>C: Idempotent operation ID
  alt Committed result reconciled
    C-->>V: Durable booking receipt
    V-->>U: Accurate success statement
  else Unknown or timed out
    V->>C: Query original operation
    V->>H: Contextual escalation after budget
  end
```

## 📊 ④ Selection matrix

| Dimension | Voice Live + enterprise calendar | LiveKit/Pipecat + selected models | Twilio/Retell/Vapi managed phone |
| --- | --- | --- | --- |
| Ingress | Verify media/CCaaS and human path separately | Choose framework/media/carrier | Verify countries, web/phone and model limits |
| First audio/naturalness | Unmeasured; progress versus final readback | Unmeasured stages and blind review | Unmeasured customer path, not marketing |
| Wording | Approved text/cards for dates/fees | Explicit text/tool gates | Verify normalization/controlled playback |
| Tools/state | Calendar owns leases and idempotency | Enterprise-owned | Managed calls do not implement calendar transactions |
| Observability | Timeline/conflicts/unknowns separately | Own exports; minimize identity | Test tool/CRM receipt export |
| Cost | Actual tier, audio/tokens, channel/operations | Media/compute/models/on-call | Platform/components/phone legs/plans/concurrency |
| Operations | Less speech integration, same business duties | Most control/responsibility | Less initial flow code, business/data still yours |

## 🧪 ⑤ Latency budget, capacity and 10,000-minute TCO

**Synthetic design inputs, not vendor measurements:** endpointing 350ms, intent/policy 200ms, calendar/hold 600ms, approved confirmation first audio 300ms: 1,450ms sequential budget. This is not P95; adding component percentiles does not produce end-to-end P95. Record progress and factual completion separately.

10,000 baseline AI minutes; voice $0.10/min, runtime $0.02/min; 2,000 calls add six seconds each = 200 incremental billed minutes; 1,200 human minutes at $0.50 plus $300 fixed: **$2,124**. Do not double-count waiting already in the baseline. Taxes/numbers/licenses/migration/unincluded recording remain unquoted, not zero.

Plan voice, calendar tasks and human fallback separately. Twenty arrivals/minute × four minutes gives eighty mean voice sessions. At 25% querying, twenty mean calendar tasks—not peak capacity. More LLM concurrency cannot create more slots.

[Local model](../experiments/enterprise-voice-workflows/appointment.mjs), [fixed inputs](../experiments/enterprise-voice-workflows/appointment.json) and [interactive workbench](../site/workflows/appointment.html) exercise conflicts, corrections, expiry and retries. Single-process tests are not distributed transaction or model benchmarks; no benchmark deck is generated.

[English 7-card synthetic evidence](../site/workflows/appointment-cards.html) · [中文](../site/workflows/appointment-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Establish one authoritative calendar; no fictitious ledger commits.
- [ ] Read back date/time zone/location/service/fees; distinguish hold from booking.
- [ ] Only one caller can hold the same revision; explain conflicts.
- [ ] Define lease expiry/cancellation/corrections/account switches.
- [ ] Same operation ID returns one request; reject mismatched reuse.
- [ ] Reconcile unknown execution before retrying writes.
- [ ] Use current authorization and controlled confirmation, not model approval.
- [ ] Report durable booking result; notification failure is separate.
- [ ] Measure progress, final answer, commit and human fallback independently.
- [ ] Compare identical languages/noise/calendar load; replace all assumed rates.

### Sources and limits

1. [Azure Voice Live](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live).
2. [LiveKit prebuilt tasks](https://docs.livekit.io/agents/prebuilt/tasks/).
3. [LiveKit async tools](https://docs.livekit.io/agents/logic/tools/async/).
4. [Cosmos DB transactions/OCC](https://learn.microsoft.com/en-us/azure/cosmos-db/database-transactions-optimistic-concurrency).
5. [Twilio Relay practices](https://www.twilio.com/docs/voice/conversationrelay/best-practices).

> Checked 2026-12-21. Cited scope is supported; customer quality, regions/contracts, accuracy and latency are untested. Confirm [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and terms before commitments. AI-assisted; business/legal approval remains human-owned.
