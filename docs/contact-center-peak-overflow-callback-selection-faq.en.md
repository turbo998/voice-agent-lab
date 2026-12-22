# Contact-center peaks: AI expansion, staffing, admission and callbacks solve different bottlenecks

> [中文](contact-center-peak-overflow-callback-selection-faq.md) | **English** · Checked 2026-12-23. Queueing, costs and acceptance shares are **synthetic**. No dialing, provider load tests or model benchmark.

## 📌 ① Executive selection summary

**A speaking AI does not prove complex cases have human capacity. Callbacks move work in time; they do not erase it.** Plan ingress/AI admission, human queues, callback backlog and future capacity separately.

| Bottleneck | Evaluate first | Common mistake |
| --- | --- | --- |
| AI session/model capacity | Qualified capacity or approved ingress alternatives | Human-queue callbacks automatically protect AI ingress |
| Adequate AI, excessive human escalations | Qualified staffing or consented callbacks | More AI creates more human capacity |
| Short peak, real future headroom | Bounded callbacks with hours and permission | A planned callback is answered or resolved |
| Every future window is full | Limit promises, add capacity or offer another channel | Hiding backlog tomorrow completes service |

Built-in CCaaS queues, self-operated LiveKit/Pipecat orchestration and managed agents have different responsibilities. Identify who owns human capacity and callback state rather than selecting on “transfer supported.”

## 🎯 ② Customer and architect Q&A

### Q1: Why can support fail after expanding AI from 50 to 80 sessions?

At 900 cases/hour, 35% need humans. At 8.75 human minutes/case, including 0.75 consultation and eight handling/wrap-up minutes, offered work is `900×35%×8.75/60=45.9375` continuously busy-agent equivalents. Forty qualified humans cannot sustain that stationary workload. **Eighty AI sessions do not change this human load.**

AI itself needs 67.875 mean sessions under four initial minutes plus consultation overlap, so 50 is also insufficient. Expand both, or provide enough AI and defer some human escalations through consented callbacks. The example credits no AI capacity reduction for callbacks; reprice actual consultation/verification timing from traces. Mean work below slots is necessary, not experience/SLA acceptance.

### Q2: Is a callback just storing the number and dialing a batch later?

Track explicit permission, request state, priority, customer windows, deduplication, retries and headroom. Calling customers back only to leave them waiting converts a bad queue into an interruption followed by another queue.

D365 customer-first callback retains requests in the queue and starts when a request reaches the front and at least one representative is available. The customer answers/verifies before human connection. Profiles cover windows, allocation, deduplication and retries, but AI Credits and phone-platform prerequisites apply. **The feature cannot be disabled after enablement**; do not casually test the toggle in production.[1]

Separate layers: D365 checks human overflow after the workstream AI escalates.[2] This example defers 40% of **human escalations**, not 40% of all 900 cases before AI. Insufficient AI ingress still needs its own admission or expansion.

### Q3: Does more CPS solve concurrency and callback backlog?

No. Twilio's CPS concerns API-created outbound starts, with excess requests queued. It is not in-flight calls or available humans. The page documents a default one CPS and its scope; no customer's actual quota was inspected.[3]

Submitted requests are not answered calls, and a `completed` Call is not a resolved case. Measure offered, opted-in, planned, initiated, answered, operator-accepted and business-verified outcomes separately. This local model always places zero calls.

### Capability radar

The practical 2026-12-23 observation is to **distinguish prequeue overflow, continuously evaluated in-queue playbooks and customer-first callbacks**. Current documentation uses playbooks for new in-queue configurations; some richer conditions consume Copilot Credits. A migration preview is not a live-routing test.[1][2] This is verification, not a same-day launch claim.

## 🧭 ③ Decision tree, architecture and sequence

```mermaid
flowchart TD
  A["Peak arrivals"] --> B{"AI ingress capacity and access healthy?"}
  B -- No --> I["Approved IVR / other channels / expansion; no unlimited AI sessions"]
  B -- Yes --> C["AI frontline and business queries"]
  C --> D{"Human needed?"}
  D -- No --> E["Verify resolution against business receipts"]
  D -- Yes --> F{"Qualified humans available?"}
  F -- Yes --> H["Contextual human takeover"]
  F -- No --> Q{"Customer agrees and future capacity/window fits?"}
  Q -- Yes --> R["Bounded callback request, priority and result ledger"]
  Q -- No --> X["Explain alternatives; do not invent wait promises"]
```

```mermaid
flowchart LR
  U["Phone / app / browser"] --> A["Ingress admission and approved fallback"]
  A --> V["AI session, identity and business context"]
  V --> B["Read-only queries / approved tools"]
  V --> Q["Human queue: skills, capacity and hours"]
  Q --> H["Qualified representatives and desktops"]
  Q --> C["Consented callback: deduplication, windows and backlog cap"]
  C --> S["Future staffing + outbound start rate + AI verification budget"]
  S --> H
  B --> L["Business outcomes and cost ledger"]
  H --> L
  C --> L
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant A as AI frontline
  participant Q as Human queue
  participant C as Callback management
  participant H as Qualified representative
  U->>A: Complex issue
  A->>Q: Request human with authorized context
  Q-->>U: Continue waiting or choose an explicit callback window
  U->>C: Opt in with number/window
  C->>C: Check duplicates, allocation, permission and future capacity
  Note over C,H: Planning is not dialing; this experiment places no calls
  C->>H: Verify availability and callback priority
  C-->>U: Initiate service within an eligible window
  H->>Q: Accept and continue work
  Note over Q,H: Independently verify final business resolution
```

Rectangles describe responsibilities rather than substitute product icons.

## 📊 ④ Cross-option matrix

| Dimension | AI expansion only | Paired AI/human expansion | Enough AI plus human callbacks |
| --- | --- | --- | --- |
| First audio/wait | Unmeasured speech; human waiting can still fail | Test both layers; mean queue wait is not first audio | Callback time is not conversational latency |
| Naturalness | Exact model/voice | Production-like traffic still matters | Do not hide waiting behind fluent reassurance |
| Script control | Cannot invent accepted takeover | Show true queue/business state | Promise only verified windows and states |
| Tools/transfer | No success without human acceptance | Context and acceptance receipts | Permission, duplicates, failure and unknown results |
| Cost | Can feed more work into a full queue | Check human work and capacity-fee inclusions | Retries, verification, media, operations and future staffing |
| Operations | Human bottleneck remains | Joint capacity, skills and staffing | Additional state/window/backlog governance |
| Fit | AI alone is the bottleneck | Immediate handling with obtainable humans | Peak work can move to genuine future headroom |

## 🧪 ⑤ Costs per 10,000 minutes, queue thresholds and seven cards

**Capacity scenarios and billing volume are different.** With 35% escalations, 8.75 human minutes and identical-agent Erlang C assumptions:

| Inbound cases/hour | Predicted mean wait, 40 humans | Predicted mean wait, 45 humans | Predicted within 20s, 45 humans |
| --- | --- | --- | --- |
| 600 | 4.01s | 0.36s | 99.43% |
| 700 | 47.14s | 5.27s | 93.46% |
| 780 | 2,701.23s | 32.85s | 73.36% |

These are mathematical results assuming **stationary Poisson arrivals, exponential service, identical agents and infinite patience**. They are not measured P95, a finite one-hour surge forecast or vendor SLA. The large near-saturation mean is a warning, not a “45-minute wait” promise to customers. Five extra humans still miss this example's assumed 80%-within-20s target at 780 cases/hour.

At 900 inbound cases/hour, deferring 40% of 315 human escalations produces **126 callback plans** and 189 immediate human cases/hour. Original AI ingress remains and needs enough capacity separately. With 200 new cases/hour in the next two hours, human demand becomes `200×35%+126/2=133/hour`. This checks future human load only; callback AI verification, retries and ingress capacity require separate qualification.

The billing cohort instead has 2,500 cases×four minutes=10,000 initial AI minutes, 875 handoffs, 11,312.5 AI session-minutes, 7,656.25 human minutes and 25,312.5 phone-leg minutes.

| Synthetic handling-workload budget | Amount |
| --- | --- |
| Declared base work | AI $1,131.25 +phone $379.6875 +human $3,828.125 +operations $1,500 = **$6,839.0625** |
| Paired capacity | Base +AI reservation $300 +human availability fee $1,200 = **$8,339.0625** |
| Enough AI plus callbacks | Base +AI reservation $300 +extra offer/IVR $7.875 +attempts $16.80 +callback operations $350 = **$7,513.7375** |
| Actual complete contract TCO | **null**: real queue media, product Credits, quotes and outcomes are incomplete |

**All USD rates are hypothetical.** Base rates reuse $0.10/AI-session-minute, $0.015/phone-leg-minute and $0.50/human-minute. Each of 350 planned callbacks adds 0.5 offer/IVR minutes at $0.03 plus one phone leg. Assume 1.2 attempts/request at $0.04/attempt. Reservation/availability fees explicitly **exclude** already-counted human work; replace the model for paid shifts rather than adding wages containing the same work twice. Unknown waiting-media cost is not included in base work and must not silently become zero.

[中文7-Card](../site/peak-overflow-selection-cards.zh-CN.html) · [English](../site/peak-overflow-selection-cards.html) · [Archived inputs, queue model and budget](../experiments/voice-application-selection/peak-overflow.report.json).

Reproduce: `node --test experiments/voice-application-selection/peak-overflow.test.mjs`; regenerate: `node experiments/voice-application-selection/peak-overflow-reports.mjs`.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Separate ingress/AI capacity, qualified human queues, callback backlog and outbound start rate.
- [ ] Include consultation, handling and wrap-up; online headcount is not qualified availability.
- [ ] State queue assumptions and replay real arrivals, skills, durations and abandonment.
- [ ] Check deadline service proportion, failure coverage and resolution, not mean wait alone.
- [ ] Set independent AI and human admission/fallback limits.
- [ ] Capture callback permission, windows, priority, duplicates and request caps.
- [ ] Fund future staffing, AI verification, dial starts and retries.
- [ ] Measure planned, initiated, answered, accepted, closed and resolved separately.
- [ ] Review irreversible switches, phone compatibility and Credits before production enablement.
- [ ] Do not sell synthetic queue estimates as customer wait promises or model performance.

### Sources, freshness and limitations

1. [D365 customer-first direct callback](https://learn.microsoft.com/en-us/dynamics365/contact-center/administer/configure-customer-first-callback): queue/representative checks, windows, allocation, irreversible enablement and Credits.
2. [D365 overflow and playbooks](https://learn.microsoft.com/en-us/dynamics365/customer-service/administer/manage-overflow): post-AI escalation checks, prequeue/in-queue scope and release boundaries.
3. [Twilio Calls CPS scope](https://www.twilio.com/docs/voice/api/call-resource): outbound API start rate and queueing, not concurrency or resolution.

> **Verified 2026-12-23. High confidence in documented scope; customer eligibility, quotas, prices, voice experience and production queues are unverified.** Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and contracts before commitments. AI-assisted research requires architecture, contact-center operations, procurement and CX review.
