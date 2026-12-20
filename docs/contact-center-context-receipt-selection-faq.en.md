# Contact-center handoff selection: a connected call is not a received context packet

> [中文](contact-center-context-receipt-selection-faq.md) | **English**  
> Verified 2026-12-20. For enterprise CX leaders and Cloud & AI Solution Architects. Architecture research, not a customer case or model benchmark. All cost, capacity and timing examples are **synthetic assumptions**. AI-assisted; product and compliance commitments require human review.

## 📌 ① Executive selection summary

**Preserve the customer call before declaring the business handoff complete.** A transfer API does not demonstrate that the authorized agent received the current packet for the correct customer and queue.

Prefer a context service alongside the existing CCaaS desktop instead of replacing the contact center solely for a bot. Track media connection separately from desktop receipt. Request AI-leg release only after the designated owner accepts responsibility and the current context and media conditions pass. **This is an application design, not a native platform guarantee.** If a transfer operation removes the bot before that point, use a supported participant/conference workflow or the existing CCaaS recovery mechanism.

**Current capability/availability check:** ACS documentation now includes a telephony retirement notice and says that, after the Product Terms update, Call Automation, Call Recording and Audio Streaming support only the listed Teams interoperability scenarios. Do not select ACS unconditionally for a new standalone PSTN deployment.[1] Vapi GPT-Live does not support assistant-based warm transfer; Retell Transfer Call supports phone calls, not web calls.[3][4] These are verified documentation facts, not claims of features released today.

## 🎯 ② Customer and architect Q&A

### Q1: What remains when a vendor offers “context-aware transfer”?

Define four independent evidence items: transfer result, connected-media event, authorized desktop-read receipt and agent ownership acknowledgment. ACS describes `CallTransferAccepted` as successful transfer and target connection, not proof that a CRM page loaded.[1] Managed warm transfer does not replace validation of summary correctness, CRM authorization or ticket ownership.

The packet should distinguish what the caller said, what was verified, what remains unfinished and recommended next steps. **A recommendation is not an executed action.** Carry a reference to a scoped, expiring identity proof, not an LLM-generated `kyc=true`. Caller number and voice similarity are not sufficient identity credentials.

### Q2: What if the caller changes their request while waiting?

Increment the context version after material corrections. Bind desktop receipts to `tenant + session + destination + version`; check expiry and server-side authorization. Older receipts cannot overwrite the current packet. Retries must be idempotent. A “summary sent” log does not prove delivery.

While CRM is slow, say “I am checking that information,” not “Your refund was approved.” Respect requests for a human without repeated persuasion. If the queue is unavailable, offer a clear, consent-based callback or the existing service channel.

### Q3: Native speech, cascade or hybrid—and how should savings be reported?

GPT-Realtime/Gemini Live can serve open conversation. Approved text plus TTS is preferable for disclosures, identity prompts and controlled confirmations. Hybrid is not automatically cheaper: both execution paths, retained contexts, recording and agent assist may incur charges.

Do not multiply containment by salary to claim savings. Transferred calls may be harder. Measure remaining agent minutes, repeated explanations, repeat calls and abandonment. No provider first-audio latency or voice-naturalness scores were measured here, so no invented ranking is supplied.

## 🧭 ③ Decision tree, reference architecture and interaction

```mermaid
flowchart TD
  A["Caller requests human / AI exceeds authority"] --> B{"Existing CCaaS can preserve and recover the call?"}
  B -- Yes --> C["Add context service to the existing queue"]
  B -- No --> D["Validate participant/conference or managed warm transfer"]
  C --> E{"Authorized agent read the current packet?"}
  D --> E
  E -- No --> F["Retain/recover call; refresh packet; explain fallback"]
  E -- Yes --> G{"Media connected and owner accepted?"}
  G -- Yes --> H["Request AI-leg release; retain audit and assist"]
  G -- No --> F
```

```mermaid
flowchart LR
  subgraph Data["Interaction data plane"]
    U["Browser / App / Phone"] <--> V["Existing CCaaS or media ingress"]
    V <--> N["Native speech: open conversation"]
    V <--> T["Cascade: approved text + TTS"]
    V <--> H["Human agent"]
  end
  subgraph Control["Business control plane"]
    O["Orchestrator: interruption / waiting / handoff"] --> C["Versioned, access-controlled context"]
    C --> D["Authorized desktop receipt"]
    O --> R["CRM / knowledge: read first"]
    D --> G["Media + owner + current-receipt predicate"]
  end
  V --> O
  G --> V
  C --> A["Recording references / QA and retention"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant O as Orchestrator
  participant C as Context service
  participant D as Agent desktop
  participant V as Call platform
  U->>O: Request human; then correct the order issue
  O-->>U: I am connecting you to an agent
  O->>C: Store current context version
  O->>V: Start call-preserving takeover workflow
  C->>D: Push minimal context reference
  D->>C: Authorized read of current version
  D->>O: Read receipt and ownership acceptance
  V->>O: Connected-media event
  O->>O: Verify current version, target and expiry
  alt Complete evidence
    O->>V: Request AI-leg release
  else Missing evidence or timeout
    O-->>U: Explain waiting or callback option
  end
```

## 📊 ④ Cross-option decision matrix

| Dimension | LiveKit Agents / Pipecat, application-owned | ACS in supported Teams scenarios | Retell / Vapi managed warm transfer |
| --- | --- | --- | --- |
| Ingress and ownership | Application owns orchestration; media can be managed or self-hosted; frameworks differ in scope | Verify retirement, licensing and exact Teams scenario first | Less call-flow development; verify phone provider and model |
| First audible response | Not measured; use actual speech end to audible output | Not measured; instrument ingress and model separately | Not measured; marketing figures are not customer-path evidence |
| Voice naturalness | Depends on model/TTS; blind evaluation required | Depends on speech configuration | Depends on model, voice and script |
| Script control | Explicit approved-text-to-TTS path | Play/TTS plus application policy | Validate controlled playback; prompts do not guarantee exact wording |
| Tools and handoff | Own receipts, timeouts and invalidation | Action-event API; desktop evidence remains custom | Managed warm transfer reduces flow code, not CRM evidence |
| Cost per minute | Quote media, model, compute, recording and operations separately | Quote actual supported scenario and contract | Separate platform, model, phone, waiting/multiple legs and assist |
| Operations | Most responsibility and customization | Platform constraints plus business-state ownership | Managed call runtime; integrations, data and recovery remain enterprise duties |

LiveKit documents Python/Node.js, multi-agent handoff and provider integrations.[5] Pipecat is a Python pipeline framework with optional managed hosting.[6] **AI-agent handoff is not automatically a human phone warm transfer.**

## 🧪 ⑤ Concurrency, 10,000-minute TCO and 7-card evidence

**Prices below are assumptions, not vendor quotes.** Scope: 10,000 AI-connected minutes plus 3,000 transferred human minutes. Native speech $0.12/min; cascade $0.07/min; phone $0.015/min; operations/recording $0.01/min; fixed $200; human $0.50/min. Hybrid allocates **billable minutes**, not call counts, 60% native and 40% cascade.

| Route | AI/platform subtotal | Human cost | Total (synthetic USD) |
| --- | ---: | ---: | ---: |
| Native | 1,650 | 1,500 | 3,150 |
| Cascade | 1,150 | 1,500 | 2,650 |
| Hybrid | 1,450 | 1,500 | 2,950 |

`Total = AI minutes × (native share × native rate + cascade share × cascade rate + channel rate + operations rate) + fixed + human minutes × human rate`.

Taxes, migration, number rental, duplicate legs and brand-voice licensing are excluded, not assumed zero. Identical human minutes isolate architecture cost; they do not demonstrate deflection savings.

Capacity assumptions: 30 arrivals/minute × 4-minute average duration = **120 mean concurrent calls**. Illustrative 1.25 headroom gives 150 slots. Little's law is a mean, not a peak/P95 waiting guarantee; queueing, provider quotas and load tests remain necessary.

[Sealed synthetic evidence](../experiments/voice-handoff-receipt/report.json) enumerates 512 combinations of nine independent checks. Media-only baseline releases in 255 invalid combinations; the complete receipt predicate releases in none of the invalid truth-table combinations. **This is not production safety, a measured failure rate or model improvement.** Timing bars are synthetic parallel/serial preparation budgets; first-audio latency remains `null`.  
[English 7-card deck](../site/handoff-receipt-cards.html) · [中文 7-Card](../site/handoff-receipt-cards.zh-CN.html)

Reproduce: `node --test experiments/voice-handoff-receipt/receipt.test.mjs`; `node experiments/voice-handoff-receipt/evaluate.mjs`. The pure-predicate PoC does not implement event authentication, distributed transactions or a call-provider adapter. Add persistence, authorization, timeout handling and recovery before production use.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Approve region, model, ingress, retirement/licensing scope; explicitly check ACS and Vapi GPT-Live limitations.
- [ ] Exercise browser, app and phone independently; do not promise phone-only transfer on web.
- [ ] Honor human requests; test queue timeout, busy, decline and disconnection.
- [ ] Verify current tenant/session/queue/version receipt; inject stale, repeated and corrected packets.
- [ ] Use server-side identity/authorization evidence; exchange minimal references, not credentials or sensitive transcripts.
- [ ] Do not release on media alone; verify that the chosen provider flow actually supports retention and recovery.
- [ ] Reconcile tool execution with spoken promises; suppress obsolete results after interruption.
- [ ] Have legal review recording consent, access, retention/deletion and third-party processing.
- [ ] Collect P50/P95 using identical timing boundaries, languages, noise and load; retain unmeasured fields as null.
- [ ] Replace synthetic prices and human minutes with actual quotes; itemize retries, waiting and multiple-leg charges.

### Sources and freshness

1. [Microsoft Learn: Call Automation Overview](https://learn.microsoft.com/azure/communication-services/concepts/call-automation/call-automation) — checked 2026-12-20; retirement and Teams scope.
2. [Microsoft Learn: Custom context](https://learn.microsoft.com/azure/communication-services/how-tos/call-automation/custom-context) — checked 2026-12-20.
3. [Retell: Transfer Call](https://docs.retellai.com/build/single-multi-prompt/transfer-call) — checked 2026-12-20; phone-only restriction.
4. [Vapi: Assistant-based warm transfer](https://docs.vapi.ai/calls/assistant-based-warm-transfer) — checked 2026-12-20; GPT-Live restriction.
5. [LiveKit Agents](https://docs.livekit.io/agents/) — checked 2026-12-20.
6. [Pipecat Introduction](https://docs.pipecat.ai/overview/introduction) — checked 2026-12-20.

> Confidence: high for cited documentation scope; customer region, contract and performance are untested. Azure prices/features can change; confirm current terms and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before making commitments.
