# Upgrading an existing contact center: add AI first or replace the platform?

> [中文](contact-center-brownfield-augmentation-selection-faq.md) | **English** · Official sources checked 2026-12-22. Budgets are **synthetic**, not vendor quotes, speech measurements or model rankings.

## 📌 ① Executive selection summary

**If queues, numbers and agent desktops already serve the business, compare an AI-frontline augmentation layer before replacing the contact center.** A convincing conversation demo does not establish ownership of workforce management, human queues, case assignment or recording compliance.

| Customer condition | Evaluate first | Evidence required |
| --- | --- | --- |
| Existing agent tooling works; start with order lookup or appointment inquiries | AI in front of existing operations | Operator acceptance, desktop context receipt and recoverable failed transfers |
| Real-time application operations skills and custom multichannel needs | LiveKit Agents or Pipecat augmentation | Exact transport/model path, deployment and observability responsibility |
| Fewer real-time infrastructure duties; commercial boundaries acceptable | Managed augmentation such as Retell / Vapi | Exact model×channel×transfer compatibility and itemized billing |
| Desktop, routing and quality operations also need replacement | Separate CCaaS migration business case | Migration, overlapping licenses, numbers and changed human workflows |

**Native speech, a cascade and hybrid routing are choices inside the AI layer, not synonyms for replacing CCaaS.** Controlled readback requires approved text, independent business validation and playback evidence; a cascade does not itself guarantee compliance.

## 🎯 ② Customer and architect Q&A

### Q1: Can we retain existing numbers and desktops?

The target design can keep existing ingress and queues, route a defined cohort to AI, and return complex or requested cases to the existing human queue. **A viable design is not proof of compatibility with an arbitrary installation.** Carrier, CCaaS and AI teams must verify the access path, transfer behavior, recording ownership and control after failure.

LiveKit documents phone ingress and operator-consultation workflows. Pipecat distinguishes real-time transports from telephony-provider capabilities.[1][2] These are integration building blocks, not automatic replacements for enterprise queues or agent products.

### Q2: If every platform advertises warm transfer, can we compare only minute prices?

No. Separate “the operator can speak to the caller” from “the operator knows what the caller is doing.” Acceptance should cover a waiting caller, correct queue, operator acceptance, authorized context on the desktop, continuation of work and an explicit AI exit or monitoring policy.

The current LiveKit prebuilt warm-transfer task is **Beta and Python-only**, with a separate manual workflow. Retell Transfer Call is for **phone calls, not web calls**. Vapi assistant-based warm transfer has additional model/telephony restrictions: **GPT-Live does not support that mode**.[1][3][4] Product-name compatibility cannot be assumed across every combination.

Define return-to-AI, another queue or a permitted callback when nobody accepts. Dialing a destination is not case resolution. Approval, identity verification and business-write authorization remain business-control responsibilities.

### Q3: Why might self-operation cost more despite avoiding a platform fee?

Costs move to operations, releases, on-call work, audio troubleshooting and integration. Conversely, a managed fee may exclude models, telephony, recordings, support and overlapping sessions during consultation.

In this common-workload synthetic example, self-operated augmentation costs **$5,911.56**, versus **$5,590.31** for managed augmentation. The difference reflects assumed rates and fixed allocations only. A $0.06 AI-session-minute price advantage requires **16,666.67 billed AI session-minutes** to offset a $1,000 fixed-cost disadvantage, considering those two items alone. Real contracts can change every input.

### Capability radar: what should actually change the architecture?

The 2026-12-22 observation is to make **compatibility and purchasing eligibility explicit gates**, not to claim a same-day feature launch. ACS documentation states that retiring services ceased admitting new customers on 2026-10-23; existing transition resources and continuing supported Teams scenarios must be distinguished. The Call Automation page also states that after the Product Terms update, support is limited to the listed Teams interoperability scenarios.[5] Do not copy an old general-purpose ACS phone-bot tutorial into a new-customer recommendation. This page does not determine a customer's eligibility or invent a final retirement date.

## 🧭 ③ Decision tree, reference architectures and interaction sequence

Text boxes show application boundaries; they are not substitute vendor icons.

```mermaid
flowchart TD
  A["Upgrade enterprise voice support"] --> B{"Do existing queues and desktops still work?"}
  B -- Yes --> C{"Can the team operate real-time applications?"}
  C -- Yes --> D["Evaluate LiveKit / Pipecat augmentation"]
  C -- No --> E["Evaluate Retell / Vapi managed augmentation"]
  B -- No --> F["Separate CCaaS migration business case"]
  D --> G["Exact model/channel path + operator acceptance + context receipt PoC"]
  E --> G
  F --> G
  G --> H["Choose using the same cohort, human fallback and complete cost scope"]
```

```mermaid
flowchart LR
  subgraph O["A/B: augmentation without migrating all agents"]
    C["Phone / browser / app"] --> R["Existing ingress and cohort routing"]
    R --> V["Self-operated or managed AI layer"]
    V --> M["Native / STT+LLM+TTS / hybrid"]
    V --> H["Existing human queue and desktop"]
    V --> G["Identity, business authorization, tools and audit"]
    G --> B["CRM / ERP / approved knowledge"]
    H --> B
  end
  subgraph N["C: replacement also changes operations"]
    X["New ingress"] --> Y["New routing, desktop, recording and quality stack"]
    Y --> Z["AI and business integration"]
    Y --> P["Numbers, history, staffing and parallel-operation migration"]
  end
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant A as AI augmentation
  participant B as Business control
  participant Q as Human queue and desktop
  U->>A: Complex refund request
  A->>B: Check identity and authorized case context
  B-->>A: Case reference, allowed fields and unknowns
  A-->>U: Explain consultation; do not claim completion
  A->>Q: Request operator and submit authorized summary
  Q-->>A: Operator acceptance + context receipt
  A-->>U: Introduce the accepting operator
  Note over A,Q: Validate connection and context separately; configure timeout fallback
  Q->>B: Continue authorized business work
```

## 📊 ④ Cross-option decision matrix

| Dimension | LiveKit / Pipecat self-operated augmentation | Retell / Vapi managed augmentation | Full CCaaS replacement |
| --- | --- | --- | --- |
| First meaningful audio | Unmeasured; include ingress, model, tools and playback | Unmeasured; platform first audio is not a business answer | Unmeasured; include routing and desktop integration |
| Voice naturalness | Exact model, voice and language dependent | Exact purchasable model/voice combination dependent | Integrated speech path dependent |
| Script control | Business control and approved playback, not model guarantees | Verify tool customization, text and playback evidence export | Verify built-in workflow and extension boundaries |
| Tools and transfers | Customizable; queues and recovery still require implementation | Check model×channel restrictions rather than feature labels | Also migrate agent habits and case workflows |
| Minute cost | Model, runtime, telephony and full operations | Platform, model, phone and overlapping sessions | Also migration, overlapping licenses and training |
| Operations | More real-time application and integration responsibility | Less of some infrastructure; business integration still needs ownership | More teams involved during migration |
| Fit | Custom workflows with on-call capability | Reduced infrastructure duties with proven compatibility | Existing operating platform also misses the target |

This compares responsibility and acceptance, not unmeasured naturalness, latency or reliability rankings.[1]–[5]

## 🧪 ⑤ TCO per 10,000 initial AI minutes, capacity and seven cards

**Shared assumptions:** 2,500 cases×4 initial AI minutes=10,000 initial AI minutes; 35% hand off; each consultation takes 0.75 minutes, followed by 6 operator minutes. Assume two billed AI sessions and two phone legs during consultation, then two phone legs during human handling. Human work includes consultation. Existing base CCaaS licenses are an excluded common baseline, not free or claimed savings.

| Reproducible quantity | Calculation | Result |
| --- | --- | --- |
| Handoffs | 2,500×35% | 875 |
| Billed AI session-minutes | 10,000+875×0.75×2 | 11,312.5 |
| Human work minutes | 875×(0.75+6) | 5,906.25 |
| Phone-leg minutes | 10,000+875×0.75×2+875×6×2 | 21,812.5 |

**Every USD rate is a teaching assumption:** $0.015/phone-leg-minute; $0.50/human-minute; respective AI-session rates of $0.10/$0.16/$0.14 and operations allocations of $1,500/$500/$800. Only the replacement-transition path adds $1,800 of allocated migration and $400 of overlapping licenses.

| Path | AI | Phone | Human | Operations+migration+license overlap | Cohort TCO |
| --- | --- | --- | --- | --- | --- |
| Self-operated augmentation | $1,131.25 | $327.19 | $2,953.13 | $1,500 | **$5,911.56** |
| Managed augmentation | $1,810.00 | $327.19 | $2,953.13 | $500 | **$5,590.31** |
| Replacement transition | $1,583.75 | $327.19 | $2,953.13 | $3,000 | **$7,864.06** |

Totals use unrounded inputs; displayed columns can differ by $0.01 when added. Equivalent service outcomes are assumptions, not measured resolution, satisfaction or real vendor costs. Missing quotes must be obtained, not replaced with zero; zero denotes explicitly absent incremental items in this example.

**Concurrency is not monthly minutes divided by days.** At 120 cases/hour and 70% planning utilization, mean AI sessions are `120/60×(4+0.35×0.75×2)=9.05`, producing **13** planning slots after rounding up. Mean busy humans are 4.725, producing **7** planning slots. These are not queueing, staffing or P95 guarantees. Test 60/120/240 cases/hour with bursts, operator refusal, slow APIs, interruptions and fallback. Actual speech latency remains `null/not_measured`.

[中文7-Card](../site/brownfield-selection-cards.zh-CN.html) · [English](../site/brownfield-selection-cards.html) · [Archived inputs/results](../experiments/voice-application-selection/brownfield.report.json). The deck is **synthetic selection teaching evidence**, with no fabricated model probabilities or latency bars.

Reproduce: `node --test experiments/voice-application-selection/brownfield.test.mjs`; regenerate archived evidence: `node experiments/voice-application-selection/brownfield-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Define a first cohort and case types rather than replacing every queue overnight.
- [ ] Verify exact provider, model/version, language, web/phone channel and transfer compatibility.
- [ ] Obtain current eligibility and product-term confirmation for lifecycle-sensitive services such as ACS.
- [ ] Correlate identity, business authorization, human queue, media session and tool operation separately.
- [ ] Obtain operator acceptance and desktop context receipt independently; unknown work is not success.
- [ ] Cancel stale speech on interruption; reconcile already-started business writes independently.
- [ ] Use approved reassurance during slow APIs and speak only verified results afterward.
- [ ] Define fallback for no answer, refusal, slow desktops and unsupported combinations.
- [ ] Measure meaningful audio, completed-sample coverage, business resolution and human takeover with the same workload.
- [ ] Include phone legs, held sessions, dual-agent consultation, recordings, support and full operations.

### Sources, freshness and limitations

1. [LiveKit agent-assisted transfer](https://docs.livekit.io/telephony/features/transfers/warm/): prebuilt task scope and manual orchestration.
2. [Pipecat telephony and provider boundaries](https://docs.pipecat.ai/pipecat/telephony/overview).
3. [Retell Transfer Call](https://docs.retellai.com/build/single-multi-prompt/transfer-call): phone versus web applicability.
4. [Vapi assistant-based warm transfer](https://docs.vapi.ai/calls/assistant-based-warm-transfer): compatibility, operator acceptance and fallback.
5. [Microsoft Learn: Call Automation](https://learn.microsoft.com/en-us/azure/communication-services/concepts/call-automation/call-automation): retiring-service eligibility and Teams interoperability scope.

> **Verified 2026-12-22. High confidence in documented boundaries; customer eligibility, prices and production outcomes remain unverified.** Azure pricing and features change. Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and contracts before commitments. AI-assisted research requires architecture, operations and procurement approval.
