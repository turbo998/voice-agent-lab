# Enterprise sales voice-practice FAQ: separate the roleplayer, private coach and learner feedback

> [中文](sales-practice-role-coach-visibility-selection-faq.md) | **English** · Verified 2026-12-24. Architecture and local projection checks; **synthetic** economics, no real learners, provider speech or learning-effect measurements.

## 📌 ① Executive selection summary

**Decide who may see what before deciding how many agents to run.** “Act as the customer, then become the coach” changes prompt roles, not data access, tool permissions or audio visibility.

For renewal-sales practice, construct three views: the simulated customer receives only the public brief and public conversation; a private coach receives authorized submitted-session evidence and review material; the learner receives only their own approved published feedback. Training tools write a simulation ledger, not real CRM orders, discounts or customer accounts.

Native speech can provide natural roleplay, a cascade exposes transcription and controlled hints, and a separate text model can review asynchronously. **The objective is explicit context projection, business authorization and correct audio destinations—not a higher agent count.**

## 🎯 ② Customer and architect Q&A

### Q1: Why separate contexts if switching one model's role is cheaper?

Once a model has read private coaching answers, asking it not to reveal them does not undo the boundary crossing. Separate contexts avoid unnecessary sharing, but do not replace authentication, storage controls, log isolation, provider-retention configuration or room subscriptions.

Current LiveKit documentation says new agents start with fresh history unless `chat_ctx` is passed explicitly; complete session history remains in `session.history`.[1] A new agent not receiving history does not mean system-wide deletion. Pipecat context workers can also explicitly share one context.[2] Class names alone do not prove isolation.

### Q2: Can I pass the whole session object and remove sensitive fields later?

Prefer constructing a new allowlisted object. Bind tenant, session, subject, purpose scope and phase before projection. A model's claim to be “the coach” is not permission. Even public turns project only `speaker/text`, without internal metadata.

The local example assumes a **server-verified capability**; it is not a login, token issuer or complete authorization service. A simulation scope cannot become a review scope by changing the requested purpose. Real tool backends must independently authorize requests rather than trusting a model's “allowed” response.

### Q3: Must the coach listen continuously to deliver useful feedback?

Not necessarily. Formative practice can pause for an explicitly requested hint and review asynchronously after submission, with a private draft and an approved published result. Declare whether hints are permitted in an assessment. Never accidentally route private coaching speech through the learner's or roleplayer's shared TTS channel.

After an interruption, generated text may not be played audio. Microsoft's current Voice Live integration guide distinguishes agent text history from actual playback history and discusses truncation to improve alignment.[3] Review evidence should identify transcription, generated text and playback receipts separately. None proves learning transfer.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  A["Define practice versus assessment"] --> B{"Private answers, notes or distinct tool access?"}
  B -- No --> C["Simple single agent with server authorization"]
  B -- Yes --> D["Separate role contexts and tool projections"]
  D --> E{"When may coaching become visible?"}
  E -- Requested in practice --> F["Explicit pause / private channel"]
  E -- After submission --> G["Async draft → human review → publication"]
  C --> H["Equal-scenario listening, permissions and cost acceptance"]
  F --> H
  G --> H
```

```mermaid
flowchart LR
  L["Learner browser / app"] --> O["Session and phase controller"]
  O --> P["Public-context projection"]
  P --> V["Customer roleplayer: native or cascaded"]
  O --> C["Authorized post-submission coach context"]
  C --> D["Private feedback draft and review"]
  D --> F["Approved feedback view"]
  F --> L
  O --> A["Identity / tenant / scope / tool authorization"]
  V --> S["Simulated CRM ledger; no live business writes"]
  O --> E["Consent, playback evidence, logs and retention"]
```

Boxes represent application responsibilities, not invented vendor service icons. Audio data-plane routing and authorization/publication/audit control planes are independent.

```mermaid
sequenceDiagram
  participant L as Learner
  participant O as Session service
  participant R as Roleplayer
  participant C as Private coach
  participant H as Reviewer
  L->>O: Begin authorized practice
  O->>R: Public brief and public turns only
  R-->>L: Simulated customer response
  L->>O: Submit session
  O->>C: Review grant + projected evidence + rubric
  C-->>H: Private feedback draft
  H->>O: Approve publishable feedback
  O-->>L: Own approved feedback only
```

## 📊 ④ Cross-option decision matrix

| Dimension | One model, multiple roles | Separate roleplayer and coach | Managed training platform |
| --- | --- | --- | --- |
| Audio/review latency | Unmeasured; separate clocks | Review need not block live audio; unmeasured | Verify client playback and background review |
| Naturalness | Actual speech model | Native or cascade; independent listening review | Actual language/voice |
| Wording control | Role prompt is not a visibility boundary | Explicit projection and feedback publication | Verify private notes and answer destinations |
| Tools | Full tools can reach one context | Minimal tools per role | Verify sandbox/live connector separation |
| Per-minute economics | Voice + growing context | Voice + per-review inference + human review | Seats/usage/reviews/support separately |
| Operations | Simple prototype; boundary testing remains | More contexts, clearer responsibility | Less deployment, more export/permission diligence |
| Production prerequisite | Do not inject secrets and request forgetting | Separate authorization, subscriptions, logs, storage | Multi-agent feature is not security certification |

Foundry, LiveKit and Pipecat expose different integration mechanisms; none automatically implements these three visibility policies. Verify the selected versions, operations and configuration.[1][2][3]

## 🧪 ⑤ Concurrency, TCO per 10,000 practice minutes and seven cards

**Synthetic assumptions:** 10,000 practice minutes, ten minutes/session = 1,000 sessions. Voice at USD0.10/minute costs $1,000; one model review/session at $0.04 costs $40; 20% human review at three minutes and $0.60/minute costs $360; period fixed allocation $250. **Total: USD1,650 per 10,000 practice minutes.** Telephony, storage, support, taxes and implementation are excluded. This is neither a quote nor a measured learning return.

Twenty concurrent ten-minute sessions imply 120 completions/hour under stationary traffic. At 20% review, mean human review load is 1.2 busy seats. **Not a staffing recommendation:** classes ending together create review bursts. Scale review queues independently so they do not consume the live roleplayer's quotas.

[Local projection model](../experiments/voice-economics/practice-context.mjs) · [Sealed assumptions](../experiments/voice-economics/practice.en.report.json) · [English seven cards](../site/economics/practice-cards.html) · [中文](../site/economics/practice-cards.zh-CN.html).

Local checks cover field allowlisting, nested metadata removal, scope/tenant/session/learner mismatches, submission and feedback publication. **Not a penetration test, provider-isolation proof or model prompt-injection benchmark.** Real first audio, review quality and learning gain remain unmeasured.

## 🛠️ ⑥ Presales and release checklist

- [ ] Explain practice/assessment, hint rules, recording and feedback readers.
- [ ] Keep private coaching material out of roleplayer context.
- [ ] Bind tenant, session, subject, scope and phase server-side.
- [ ] Allowlist root fields and nested turns; never forward a whole session object.
- [ ] Restrict tools to simulated business; disable live connectors.
- [ ] Prevent private coach TTS/subtitles/room subscriptions reaching other roles.
- [ ] Expose only own approved feedback, not unpublished drafts.
- [ ] Separate transcription, generated text and actual playback evidence.
- [ ] Independently verify log, storage, export, retention and deletion controls.
- [ ] Validate teaching efficacy separately; no direct hiring/performance decisions from model scores.

### Sources and daily capability observation

1. [LiveKit agents, handoffs and history preservation](https://docs.livekit.io/agents/logic/agents-handoffs.md).
2. [Pipecat multiple LLMs and independent/shared context](https://docs.pipecat.ai/pipecat/learn/multiple-llm-agents).
3. [Microsoft Voice Live integration, version pinning and playback history](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-agent-integration).

**Observed this round:** frameworks expose per-agent model, context and tool control, making live roleplay plus an independent asynchronous coach practical. Mechanism availability is not proof of correct enterprise policy deployment. No initial release date is inferred.

> **Verified 2026-12-24.** Documented mechanisms are supported; customer configuration, complete isolation, pricing and efficacy remain unverified. Recheck [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and vendor contracts. AI-assisted; deployment and employee-data governance require human review.
