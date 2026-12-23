# Enterprise voice acceptance: offline fixtures, text/audio simulation or real clients?

> [中文](voice-simulation-test-plane-selection-faq.md) | **English** · Verified 2026-12-24. For support, sales practice and multilingual assistants. All cases and budgets are **synthetic**. No LiveKit simulation CLI, source upload, model call, phone call or customer-system access occurred.

## 📌 ① Selection summary

**Ask what the test can observe before reading its pass rate. Passing text dialogue does not establish audible interruption, mobile first audio or a correct final business transaction.**

| Acceptance question | Preferred evidence plane | Does not also establish |
| --- | --- | --- |
| Business invariants and cost arithmetic | Explicitly offline, model-free fixtures | Model understanding or speech quality |
| Clarification, tool arguments and dialogue outcomes | Text simulation with isolated backends | STT/TTS/VAD or actual sound |
| Selected languages, interruptions and spoken values | Actual audio simulation plus listening review | Every device/network experience |
| Browser/mobile/phone entrypoint SLOs | Authorized real-client pilots | Unsampled channels or universal readiness |

The [offline workbench](../site/workflows/simulation-plane.html) reviews plans and hypothetical billing scopes. It is not a LiveKit client or an executed simulator.

## 🎯 ② Questions customers and architects should ask

### Q1: If unit tests pass in CI, why run audio simulations?

First establish whether those unit tests are actually offline. LiveKit framework examples can invoke real agent and judge LLMs; the name “unit” does not guarantee zero network or spend.[2] This guide's pure-function tests do not import the LiveKit SDK or call models. They are not equivalent to framework model evaluations.

Text simulation disables STT, TTS, VAD and audio input/output, exercising LLMs, tools and conversation logic.[1] The checked LiveKit full-duplex path explicitly does not support text simulations.[3] Changing to another model to obtain a green text test cannot qualify the original full-duplex deployment.

Audio simulations execute configured models and incur charges, exposing transcription, pronunciation and actual interruption behavior. Their evidence still covers particular endpoints, personas and scenarios, not every mobile network or playback path.[1] Define caller-heard response time separately from the time an agent produces audio.

### Q2: How can changing the simulated user remove interruption coverage?

In the checked documentation, `general` can interrupt where a scenario scripts it and adds brief audio acknowledgments. `usim-v1` is English-only; its audio runs neither interrupt nor add those acknowledgments.[1] An unchanged scenario file therefore does not imply unchanged coverage. A Chinese-language or interruption requirement cannot inherit evidence from the latter configuration.

The scenario, persona, language, agent configuration, tools and repeated samples define the evidence scope. Repeats expose inconsistency; “succeeded at least once” is not “reliable every time.” No samples were executed here, and no empirical persona ranking is claimed.

### Q3: Why isolate tools and review source egress if this is a simulation?

Real entrypoints, tools and logic still run by default. An unisolated outbound entrypoint can place a real call, and business tools can produce actual writes.[1] Scenario names and prompts are not side-effect protection. Use separate test deployments, credentials, synthetic data and explicit test backends. This research neither configures nor executes those external operations.

Source-generated scenarios upload code after confirmation.[1] Do not automatically execute that route or send private code to third parties. Review scenario files and permitted data flows first. Neither this CLI route nor any source upload was performed here.

The simulator does not populate all metadata/attributes normally supplied by an application's dispatch path. Scenario `userdata` can seed synthetic state, but is not authenticated identity.[1] Python supports session-scoped mocks; Node unit-test `using` mocks do not provide equivalent lifetime isolation for a long-running simulation, which needs an explicit test backend.[1][2]

### Capability radar

The useful capabilities reviewed here are **separate dialogue and final-state checks**, simulation context and persona coverage.[1] A final-state check can fail a judge-passed conversation, but cannot turn a failed judge verdict into a pass: the result is logical AND. These are capabilities documented on the verification date, not claimed same-day releases or reproduced measurements.

## 🧭 ③ Decision, reference architecture and sequence

![Acceptance evidence planes](../site/workflows/simulation-plane-architecture.svg)

Azure artwork identifies optional enterprise reference components, not LiveKit internals. Preserve the [official icon terms](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  Q["Customer acceptance question"] --> A{"What must be observed?"}
  A -- Business invariants --> F["Explicit offline fixtures"]
  A -- Dialogue and tools --> T["Text simulation / isolated backend"]
  A -- Actual audio and interruptions --> V["Qualified audio model, language and persona"]
  A -- Real entrypoint SLO --> C["Authorized client pilot"]
  T --> G["Review deployment, data, tools and source egress"]
  V --> G
  C --> G
  G --> E["Conclusions limited to actual execution and measurements"]
```

```mermaid
flowchart LR
  S["Reviewed scenarios / synthetic data"] --> T["Text or audio test runner"]
  T --> A["Agent / exact model configuration"]
  A --> B["Isolated business backend / final state"]
  A --> J["Dialogue judge"]
  B --> R["Independent state assertions"]
  J --> O["AND result, failures and usage"]
  R --> O
  C["Real-client pilot"] --> M["Separate caller-heard / agent-output clocks"]
```

```mermaid
sequenceDiagram
  participant R as Reviewer
  participant T as Authorized test runner
  participant A as Agent under test
  participant B as Isolated business backend
  R->>R: Qualify scenarios, persona, language and data egress
  R->>T: Execute only after separate authorization (not done here)
  T->>A: Selected text or actual audio input
  A->>B: Permitted test business requests only
  B-->>A: Test results and final state
  T->>T: Dialogue judge AND final-state checks
  T-->>R: Preserve failures, unknowns, usage and exact configuration
```

## 📊 ④ Selection matrix

| Dimension | Offline fixtures | Text simulation | Audio simulation | Real-client pilot |
| --- | --- | --- | --- | --- |
| First audio / caller-heard latency | Not covered | Audio not covered | Selected endpoint can be measured; not here | Selected client path can be measured; not here |
| Voice naturalness | Not covered | Not covered | Separate listening review of selected voices | Review actual playback/environment |
| Script/fact control | Deterministic local assertions | Separate judge and business-state checks | Adds transcription and spoken values | Adds channel and business acceptance |
| Tools | Explicit local substitutes | Real logic may have side effects | Same, with audio coverage review | Explicit permissions; no blind reuse of production writes |
| Per-minute cost | Local engineering; not assumed free | Tokens, tools and review separately scoped | Actual model/audio meters plus review | Channels, devices, people and compliance |
| Operations | Small/stable but limited coverage | Maintain scenarios, judge and backend | Also maintain voices, personas and quotas | Also device matrix, permissions and measurements |

## 🧪 ⑤ Acceptance budget per 10,000 business minutes and concurrency

10,000 production voice minutes are business context, not simulated billable minutes. This release plan declares 20 scenarios × 3 samples = **60 planned conversations**, plus an independently specified 90 planned billable audio minutes. These are not 60 executed or passing tests.

| Component | All rates are hypothetical internal allocations, not vendor quotes | Amount |
| --- | --- | --- |
| User/agent/judge model allocation | 60 × $0.05/conversation | $3 |
| Explicit audio scope | 90 × $0.10/min | $9 |
| Human review | 120 min × $0.50 | $60 |
| Scenario maintenance | One declared allocation | $200 |
| Specified plan | Not complete production voice TCO | **$272** |

Unknown audio scope leaves the component and total `null`. A counterfactual plan with explicitly zero audio minutes costs $263; it does not retain the same audio coverage. Complete contract TCO, actual pass rate and speech latency remain `null`.

The documentation lists default limits of 15 concurrent simulations per run and 30 per project.[1] The following **assumes** those limits apply, zero occupation by other runs, and balanced work. It is not an account quota query or load test.

| Requested concurrency | Effective declared slots | Ideal lower bound for 90 minutes of work | Actual wall time / P95 |
| --- | --- | --- | --- |
| 1 | 1 | 90 min | Not measured |
| 10 | 10 | 9 min | Not measured |
| 40 | 15 | 6 min | Not measured |

Effective capacity is the minimum of requested slots, the run limit and residual project slots. With zero slots there is no computable completion bound. Bounds exclude startup, unequal durations, grading and retries; they are not first-audio latency, completion promises or reservations.

[English seven cards](../site/workflows/simulation-plane-cards.html) · [中文](../site/workflows/simulation-plane-cards.zh-CN.html) · [Sealed data](../experiments/voice-application-selection/simulation-plane.en.report.json).

Local reproduction: `node --test experiments/voice-application-selection/simulation-plane.test.mjs`; [generator](../experiments/voice-application-selection/simulation-plane-reports.mjs). This late round is source-only and does not expand the frozen fourteen-topic personal-homepage payload.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Select evidence planes by acceptance question, not green pass rate alone.
- [ ] Establish whether unit tests call real models/networks.
- [ ] Pin exact model, framework, language, persona and samples.
- [ ] Do not use unsupported text simulation for full-duplex.
- [ ] Ensure the selected persona/scenario actually exercises interruptions/acknowledgments.
- [ ] Use reviewed scenario files; never automatically upload private source.
- [ ] Isolate deployments, credentials, data and tools; no real calls/business writes.
- [ ] Review startup context; test userdata is not authenticated identity.
- [ ] Require both dialogue judgment and final-state checks, preserving each failure.
- [ ] Separate requested concurrency, actual quota, other runs and effective slots.
- [ ] Define caller-heard and agent-output measurement points independently.
- [ ] Distinguish planned cost, actual spend, real outcomes and missing evidence.

### Sources and limits

1. [LiveKit Agent Simulations](https://docs.livekit.io/testing/simulations/): modes, personas, tool/source effects, context, final state and concurrency defaults.
2. [LiveKit Unit Tests](https://docs.livekit.io/testing/unit-tests/): framework tests, model evaluation and mock scopes.
3. [LiveKit Realtime Models](https://docs.livekit.io/agents/models/realtime/): full-duplex text-simulation boundary.

The local planner is not a simulation service, isolation mechanism, production authorization layer or model-quality proof. Model/speech APIs, prices, quotas and capabilities change; verify the exact account and release before deployment.
