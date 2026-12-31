# Peak enterprise voice FAQ: reserved concurrency, temporary burst or queues and human fallback?

> [中文](voice-peak-burst-reserve-economics-selection-faq.md) | **English** · Verified 2026-12-31  
> For commerce campaigns, incident-driven support surges and outbound traffic competing with inbound service. Official meters and limits plus **synthetic** replay/budgets; no calls or cloud changes.

## 📌 ① Executive selection summary

**Protect service first, then buy the actual bottleneck.** Concurrent calls, new starts, warm workers, model quotas, CRM rates and human queues are different resources.

| Requirement | First design choice | Do not assume |
| --- | --- | --- |
| Occasional unpredictable peaks | Bounded burst and budget alerts | Premium applies only while above the threshold |
| Frequent predictable peaks | Compare reserved capacity, warm pools and prescaling | Call quota includes model/tool capacity |
| Inbound support takes priority | Inbound protection and outbound limits | Campaigns can consume every shared slot |
| Demand exceeds AI capacity | Bounded queue or approved human fallback | Queued means answered, or fallback means free |

The key example distinction: **six excess slot-minutes produce sixty whole-call burst-billed minutes**. This is a synthetic replay of a documented meter, not a provider measurement.

## 🎯 ② Questions customers and architects should ask

### Q1: Why pay ten minutes of premium for a call that exceeds capacity for only one minute?

Retell documents an additional USD0.10/minute for the **entire duration of a call started in burst mode**, not a second-by-second recalculation after occupancy falls.[1]

Synthetic arrivals: ten two-minute calls at second 0; six ten-minute calls at second 60; four ten-minute calls at second 180. With ten standard slots and burst enabled, peak occupancy is sixteen. The original short calls finish at second 120, but the six tagged calls retain their full ten-minute meter.

Tagged duration is `6 × 10 = 60 minutes`, costing USD6. Excess occupancy is only `6 slots × 1 minute = 6 slot-minutes`; USD0.60 is **not the bill under that documented rule**.

### Q2: Why plan capacity if a managed runtime autoscales?

Worker autoscaling does not expand model, tool or human capacity automatically.

Pipecat Cloud documents one active session per instance. Larger compute profiles give a session more resources, not multiple simultaneous sessions. `max-agents` is a hard limit; warm instances cost money, and proactive buffers do not guarantee arbitrary instantaneous surges.[2]

LiveKit separates media, agent, model-connection and LLM request/token limits. Nova-3 multilingual shares Nova-3 concurrency even when billed on a separate line.[3] Azure GPT-Live has subscription concurrent-session limits that cannot be inferred from a text backend's TPM.[4]

### Q3: Should a campaign overflow into queues or human support?

Define the customer waiting contract, then select implementation and full billing. Retell describes a brief inbound wait, with fallback handling after about forty seconds when configured. That is a platform behavior description, **not your enterprise answer-time SLA**. No agent fee does not mean no telephony fee; some fallback charges continue after the agent record ends.[1][5]

Vapi concurrency is shared at subscription level, with separate legacy-account guidance. Do not multiply shared limits by organization count.[6] Its Twilio queue guide requires an application-maintained integration; it is not evidence that every Vapi channel includes an unlimited queue.[7]

Outbound campaigns should respect inbound protection. Retell supports reserved inbound capacity; Dialer/batch calls have specific non-burst behavior that differs from ordinary outbound calls.[1]

## 🧭 ③ Decision, architecture and sequence

[Offline surge/budget workbench](../site/service-design/peak-burst-workbench.html) · [Official-icon Azure reference SVG](../site/service-design/peak-burst-architecture.svg). The Azure option does not depict Retell/Vapi internals or a deployment.

```mermaid
flowchart TD
  A["Enterprise voice peak"] --> B{"Frequent and predictable?"}
  B -- Yes --> C["Quote reserved slots and warm pools"]
  B -- No --> D["Assess bounded burst and whole-call premium"]
  C --> E{"Model, tools, media and humans sufficient?"}
  D --> E
  E -- No --> F["Throttle, queue or approved fallback"]
  E -- Yes --> G["Reserve, then create"]
  F --> H["Accept waiting, billing and service outcomes"]
  G --> H
```

```mermaid
flowchart LR
  I["Inbound support"] --> P["Priority and fair admission"]
  O["Outbound campaigns / Web"] --> P
  P --> Q["Bounded waiting queue"]
  Q --> A["Voice platform / runtime"]
  A --> M["Model sessions and inference quota"]
  A --> B["CRM / RAG / tool capacity"]
  Q --> H["Approved human / text / callback"]
  subgraph Control["Control plane"]
    C["Calls, start rate, warm workers and models"]
    F["Whole-call meters, burst budget and fallback bills"]
    V["Release health and old-session drain"]
  end
  C -.limits.-> P
  F -.constrains.-> A
  V -.manages.-> A
```

These are logical components, not substitute vendor icons.

```mermaid
sequenceDiagram
  participant U as Customer
  participant Q as Access and queue
  participant C as Capacity control
  participant A as AI runtime
  participant H as Human fallback
  U->>Q: New call
  Q->>C: Check and reserve the complete path
  alt Capacity and budget available
    C-->>Q: Admission and billing category
    Q->>A: Create session
    A-->>U: Audible business service
  else Within the allowed waiting budget
    Q-->>U: Waiting status and alternatives
  else Waiting budget exhausted
    Q->>H: Approved human transfer
    H-->>U: Human service
    Note over Q,H: Reconcile complete telephony duration, not only agent-end events
  end
```

## 📊 ④ Cross-platform and strategy matrix

| Dimension | LiveKit Agents/Cloud | Pipecat/Cloud | Vapi/Retell | External queue/humans |
| --- | --- | --- | --- | --- |
| First audio/useful answer | Unmeasured; separate warmth and useful output | Unmeasured; cold-start guidance is not an SLA | Include queue, models and tools | Include waiting and actual answer |
| Naturalness | Exact model/voice tests | Same | Not determined by a burst switch | Qualify humans or approved recordings |
| Wording control | Application release/business gates | Application/processors | Settings do not replace business approval | Approved hold messages and human procedure |
| Tools | Worker, model and tool admission | One-session instances still need tool capacity | Qualify sharing scope and campaign modes | Transfer business state and context |
| Cost/minute | Runtime, media and models | Active and warm compute separately | Whole-call premiums, capacity and telephony | Queue telephony, humans and fallback |
| Operations | Quotas and deployment drain | Images, pools, startup and quotas | Contracts, limits and evidence export | Cross-system state and billing |

LiveKit distinguishes free production cold starts, warm paid production and non-production scale-to-zero on all plans. Rolling deployment also retains old instances for a drain window.[8] **Production warmth does not transfer to staging**, and new-version health does not prove that old long calls have drained.

## 🧪 ⑤ Cost per 10,000 minutes, replay and seven cards

The replay offers twenty calls totaling 120 minutes. Ten base slots without burst reject six calls; ten base slots plus burst and sixteen reserved slots both admit all calls. The budget refuses rejected-work “savings” and a reserve that cannot admit the same peak.

Separate monthly assumptions: 10,000 connected customer minutes, USD0.08/minute complete base variable budget, USD300 common fixed cost, and six extra slots at **assumed** USD40/slot/month. Only the USD0.10/minute burst surcharge is a published rate.[1]

| Synthetic waves/month | Tagged burst minutes | Burst total USD | Reserve total USD |
| --- | ---: | ---: | ---: |
| 10 | 600 | 1,160 | 1,340 |
| 20 | 1,200 | 1,220 | 1,340 |
| 40 | 2,400 | 1,340 | 1,340 |
| 80 | 4,800 | 1,580 | 1,340 |

`reserve fee / burst premium = 240 / 0.10 = 2,400 tagged minutes/month`. This is the crossover for these assumptions, not a Retell or Vapi reserve quote. Plan terms, peak shape, humans and warm-pool costs can change it. Monthly minutes already include the waves; base traffic is not charged twice.

The local model does **not** simulate queues, abandonment, CPS, supplier reservations, cold starts or inference latency. “Admitted” means admitted by an instantaneous local slot model, not actually served.

[Replay model](../experiments/voice-service-design/peak-burst.mjs) · [Sealed JSON](../experiments/voice-service-design/peak-burst.en.report.json) · [English seven cards](../site/service-design/peak-burst-cards.html) · [中文卡片](../site/service-design/peak-burst-cards.zh-CN.html).

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Describe second-level arrivals and duration, not only monthly minutes.
- [ ] Assign owners for calls, starts, workers, models, tools and humans.
- [ ] Protect inbound service and verify campaign-specific exceptions.
- [ ] Put whole-call versus excess-interval meters in the quote.
- [ ] Never count rejection, abandonment or missing fallback as savings.
- [ ] Prove both reserved quota and warm workers; qualify model capacity.
- [ ] Bound waiting and validate callback permission.
- [ ] Verify fallback reachability, staff and language capacity.
- [ ] Reconcile telephony after the agent-end event.
- [ ] Test audible answers and completed work during bursts and deployment drain.

### Sources, freshness and daily capability watch

1. [Retell concurrency, inbound protection and whole-call burst](https://docs.retellai.com/deploy/concurrency).
2. [Pipecat Cloud scaling](https://docs.pipecat.ai/pipecat-cloud/fundamentals/scaling).
3. [LiveKit quotas and meters](https://docs.livekit.io/deploy/admin/quotas-and-limits.md).
4. [Azure OpenAI/GPT-Live quotas](https://learn.microsoft.com/en-us/azure/foundry/openai/quotas-limits).
5. [Retell inbound fallback and telephony billing](https://docs.retellai.com/deploy/inbound-call.md).
6. [Vapi subscription concurrency](https://docs.vapi.ai/calls/call-concurrency.md).
7. [Vapi + Twilio queue integration](https://docs.vapi.ai/calls/call-queue-management.md).
8. [LiveKit deployment management and drain](https://docs.livekit.io/deploy/agents/managing-deployments/).

**Capability watch:** Current documents distinguish inbound protection, whole-call burst tags, fallback billing and deployment-specific warm-start behavior. These affect quotes and acceptance, but documentation visibility is not proof of a release today, and autoscaling is not measured end-to-end performance.

> **Verified 2026-12-31.** High confidence in documented boundaries/meters; actual tenant quota, cold starts, latency and complete contract prices remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor terms. AI-assisted; human review required.
