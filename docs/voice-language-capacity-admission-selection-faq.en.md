# Multilingual voice capacity: new-connection rate is not concurrency; media quota is not model capacity

> [中文](voice-language-capacity-admission-selection-faq.md) | **English** · Checked 2026-12-22. Read-only synthetic planning, no account quota queries or changes to existing trial limits. Actual capacity, queue P95 and quality unmeasured.

## 📌 ① Executive decision

Check language compatibility, connection rate, media, model throughput, business tasks, human fallback and spend separately. An advertised “100” cannot establish 100 concurrent calls; unknown is neither zero nor unlimited.

Azure currently documents 100 new Voice Live S0 connections/minute/resource and sessions up to sixty minutes, with **no separate concurrent-session quota**; simultaneous sessions also depend on duration and underlying deployment limits.[1] LiveKit has separate media, per-model connections and LLM RPM/TPM.[2] These are not verified customer allocations.

The existing trial guard and its reserved/active/uncertain behavior remain unchanged. This workbench does not increase runtime limits.

## 🎯 ② Customer and architect Q&A

### Q1: Why is 100 new connections/minute not 100 simultaneous calls?

Rate counts creation; concurrency counts still-active sessions. Duration, reconnects, tokens, phone initiation and tools change occupancy. Multiplying rate by maximum duration also does not guarantee 6,000 calls.

Verify actual scope/model/region/plan/approved limits before load tests. Additional keys do not increase project quotas; Gemini documents multiple project-level dimensions and spend-rate limits.[3]

### Q2: Why reject a language when the main route has free slots?

STT, turns, LLM, TTS, terminology or human fallback may be unvalidated. Media slots do not prove service eligibility. Pending/unsupported paths get approved text/human/callback, not silent English.

Language variants can share pools: LiveKit documents multilingual Nova-3 against the base Nova-3 quota.[2] Separate billing rows/aliases do not create capacity.

### Q3: Is burst cheaper than human fallback?

Verify actual cost and service quality. Retell distinguishes workspace concurrency, CPS, inbound reservations and burst. Burst surcharge applies to the **entire call started in burst**, not only excess seconds.[4]

Human fallback needs available people, current context and bounded waiting. Reserve application slots/budget atomically before provider creation. Unknown creation retains its reservation until reconciled.

## 🧭 ③ Admission and reference architecture

![Official Azure-icon admission reference](../site/workflows/admission-architecture.svg)

APIM does not implement budget transactions. The app controls snapshots/reservations; Cosmos DB is an option, and business/human queues differ. [Icon terms](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["New voice request"] --> L{"Complete language path validated?"}
  L -- No --> F["Approved text/human/callback"]
  L -- Yes --> Q{"Fresh independent rate/media/model/business evidence?"}
  Q -- Unknown/stale --> V["Refresh and verify; never guess"]
  Q -- Yes --> H{"Human reserve and spend ceiling available?"}
  H -- No --> F
  H -- Yes --> R["Atomic application reservation"]
  R --> C["Create provider session"]
  C --> U{"Creation/end receipt confirmed?"}
  U -- No --> K["Retain uncertain reservation; reconcile"]
  U -- Yes --> S["Settle actual lifecycle"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant A as Admission
  participant P as Quota/budget ledger
  participant V as Provider
  U->>A: Request validated language
  A->>P: Check separate units; reserve atomically
  P-->>A: Receipt or explicit rejection
  A->>V: Create
  alt Confirmed
    V-->>A: Actual session ID
    A-->>U: Begin service
  else Unknown
    A->>P: Mark uncertain, retain allocation
    A-->>U: Explain wait/human exit
  end
```

## 📊 ④ Platform matrix

| Dimension | Azure Voice Live | LiveKit / custom Pipecat | Retell / Gemini |
| --- | --- | --- | --- |
| Units | New connections/minute, duration, deployment | Media/per-model connections, RPM/TPM | Workspace concurrency/CPS/burst or model/project |
| Latency/quality | Unmeasured under actual language/load | Unmeasured stages/queues | Unmeasured, not inferred from plan |
| Wording | Explicit overload exits | Custom fallback, validated language | Verify supported controlled fallback |
| Tools | Model quota excludes CRM | Coordinate all components | Enterprise backend/people still constrain |
| Observability | Separate rejections/model/business queues | Model/language/stage reasons | Correct workspace/project/meter |
| Cost | Actual audio/tokens/channel | Media/models/compute/operations | Platform/phone/burst/spend-rate |
| Operations | Less integration, same capacity governance | Most responsibility/control | Managed runtime, account policies remain |

## 🧪 ⑤ Capacity, design budget and TCO

Twenty arrivals/minute × four minutes gives eighty **mean** calls—not P95 or an allocation. Test bursts/reconnects/tools/humans independently. For one admission, check each dimension; do not take a minimum across incompatible RPM/tokens/slots.

**Synthetic budget:** snapshot 100ms, policy 50ms, reservation 150ms, creation 700ms, first speech 300ms = 1,300ms sequential, not SLA/P95. Unknown/stale evidence cannot become success.

10,000 AI minutes × $0.12 voice/runtime; 1,000 overflow-human minutes × $0.50; $300 fixed and $50 reserved-capacity planning cost = **$2,050**, hypothetical. Numbers/tax/licenses/recording/tokens/reconnects/waiting remain separate.

Retell's public $0.10/min burst surcharge illustrates scope: 500 minutes of calls started in burst can add $50, not only their excess fragments.[4] This lab enables no paid burst or quota increase.

[Read-only planner](../experiments/enterprise-voice-workflows/admission.mjs) and [workbench](../site/workflows/admission.html) preserve unknown/rate/model/human/language blockers. `reserve_then_create` is a recommendation, not an allocation. The [existing trial guard](../apps/retell-demo/server/budget.ts) demonstrates transactional reservations; its fixed trial limits are not production sizing.

[English 7-card synthetic evidence](../site/workflows/admission-cards.html) · [中文](../site/workflows/admission-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Record quota unit/scope/model/region/current allocation/check time.
- [ ] Separately control rate, concurrency, RPM/TPM, spend and business pools.
- [ ] Preserve unknown/stale evidence.
- [ ] Validate every language and human exit.
- [ ] Account for shared model/alias pools.
- [ ] Reserve before create; retain uncertain allocations.
- [ ] Reserve actual human capacity, not merely a transfer API.
- [ ] Bound overload waiting and offer approved alternatives.
- [ ] Itemize burst/reconnect/silence/legs/tokens.
- [ ] Test peaks, long calls and language mixes before SLA claims.

### Official sources

1. [Azure quotas](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits).
2. [LiveKit quotas](https://docs.livekit.io/deploy/admin/quotas-and-limits/).
3. [Gemini limits](https://aistudio.google.com/docs/rate-limits).
4. [Retell concurrency/CPS/burst](https://docs.retellai.com/deploy/concurrency).

> Checked 2026-12-22. Public scope is sourced; customer allocations/capacity unverified. Confirm Azure [pricing](https://azure.microsoft.com/pricing/calculator/) and current resource settings.
