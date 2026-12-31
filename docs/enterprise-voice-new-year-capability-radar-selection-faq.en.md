# Enterprise voice capability FAQ: from model announcements to an accepted customer service

> [中文](enterprise-voice-new-year-capability-radar-selection-faq.md) | **English**
> Overnight observation, 2026-12-31→2027-01-01. Public HTTP metadata was actually sampled; adoption and evaluation budgets are **synthetic**. No model or customer audio was run.

## 📌 ① Executive selection summary

**Worth testing and ready to deliver are different conclusions.** Enterprise adoption passes five gates: model capability → API availability → adapter implementation → cloud/contract eligibility → customer acceptance.

| Recent capability worth watching | Enterprise value | Missing delivery evidence |
| --- | --- | --- |
| GPT-Live-1.2 duplex video and independent backend | Customers can show and correct while backend work continues | Exact endpoint, adapter, camera consent and business result |
| Gemini Live 1 / Duplex specialization | Choose multilingual service versus overlapping visual collaboration | Language, beta, tools and integration scope |
| LiveKit stable speech recovery/transfer updates | Address hanging streams, retries and cleanup | Exact plugins, recovery charges and regression |
| Pipecat attended transfer and recording storage | Improve agent handoff and evidence durability | Actual answer, storage receipt and failure alerting |

This is an **architecture-impact priority**, not a hottest-project leaderboard. No popularity or market-share data was collected.

## 🎯 ② Questions customers and architects should ask

### Q1: Is the latest release I see today a breakthrough released today?

No. The OpenAI announcement is dated **2026-12-18** and Google's **2026-12-16**.[1][2] Observation date is not publication date.

In the first framework sample, LiveKit's latest non-prerelease entry was `livekit-agents@1.9.7`, published `2026-12-22T21:06:19Z`; Pipecat's was `v1.19.0`, published `2026-12-18T04:07:17Z`.[3][4] Those are UTC publication times, not new releases tonight in Beijing. A visible beta is not the latest stable release.

Overnight sampling began around 23:27 BJT on 2026-12-31. The [sealed observations](../experiments/voice-service-design/release-observations.snapshot.json) retain the final time, sample count, failures and newly observed tags. Fixed endpoints cannot prove that nothing else was released across the market.

### Q2: Does a changed page hash mean a model upgrade or price change?

No. Navigation, rendering and editorial changes can alter page bytes. **A raw hash change proves different sampled content, not a capability, price or popularity change.**

Release observations retain tag, publication time, public URL and prerelease status only. They are not exhaustive history, repeated release-body diffs or all-vendor news coverage. With fewer than two successful release samples, the model does not manufacture a “no new tags” conclusion. Failures and missing samples remain explicit.

The snapshot also retains sanitized samples. Passing `snapshot.samples` back to `summarizeObservations` reproduces the summary without private machine logs.

Model support tables still need review: unchanged names can hide different API, region or adapter scope. Procurement cannot compare version numbers alone.

### Q3: Which updates deserve a customer PoC rather than another news summary?

Prioritize business problems, not tag counts.[3][4]

**A stable release actually captured tonight:** LiveKit `1.9.8` was published at `2026-12-31T19:42:52Z`, or **03:42:52 BJT on 2027-01-01**, and appears in the sealed feed.[6] Its release notes say hosted OpenAI TTS now defaults to Realtime, may rephrase input and no longer supplies sentence timestamps to `transcription_node`; Azure/custom TTS endpoints retain HTTP defaults. The ElevenLabs default voice also changes. **A plugin upgrade therefore does not preserve approved wording or brand voice automatically.** Qualify the explicit model, speech path, voice, verbatim behavior and caption alignment. These are publisher claims, not reproduced results here.

**Keep service moving:** LiveKit 1.9.7 describes TTS error handling, sticky fallback, billable recovery probes and transfer cleanup. Test what the customer actually hears and whether recovery probes add cost; component recovery is not business-session recovery.

**Transfer with an introduction:** Pipecat 1.19.0 describes contacting a target, briefing them and completing/canceling the transfer. Verify answer, introduction, customer connection, context and fallback—not low-level packet details.

**Make recordings durable evidence:** The same release describes background recording storage and completion events. Verify persistence and error handling; recording stop, upload start and successful storage are different events.

These are publisher descriptions, **not independently reproduced results here**. This research did not upgrade/deploy the frameworks, record calls or upload customer data.

## 🧭 ③ Adoption decision, architecture and sequence

[Offline adoption-budget workbench](../site/service-design/release-radar-workbench.html) · [Official-icon Azure reference SVG](../site/service-design/release-radar-architecture.svg). It initiates no evaluations or cloud deployments.

```mermaid
flowchart TD
  A["Recent capability"] --> B{"Solves a current customer problem?"}
  B -- No --> C["Watch without forcing an upgrade"]
  B -- Yes --> D["Verify date, stable/beta and license"]
  D --> E{"Model, API, adapter and cloud eligible?"}
  E -- No --> F["Isolated trial or wait; no production promise"]
  E -- Yes --> G["Matched tasks, languages, tools and load"]
  G --> H{"Outcomes, cost and fallback accepted?"}
  H -- No --> C
  H -- Yes --> I["Approve bounded release; retain the old path"]
```

```mermaid
flowchart LR
  O["Official announcements/releases"] --> E["Source, date and maturity evidence"]
  E --> P["Isolated model/API/framework PoC"]
  U["Representative tasks and approved data"] --> P
  P --> Q["Audible answer, tool state, handoff and recording receipt"]
  Q --> A["Architecture, procurement and compliance approval"]
  A --> R["Bounded production routing"]
  R --> B["Verified old path / human fallback"]
  subgraph Control["Control plane"]
    C["Budget, concurrency, data permission, versions and release"]
  end
  C -.constrains.-> P
  C -.constrains.-> R
```

These are logical responsibilities, not hand-drawn product icons.

```mermaid
sequenceDiagram
  participant S as Official source
  participant R as Research evidence
  participant A as Architect
  participant P as Customer PoC
  S-->>R: Announcement, documentation or release metadata
  R->>R: Preserve actual dates and observation limits
  R-->>A: Capability, maturity and unverified items
  A->>P: Matched acceptance contract and budget plan
  P-->>A: Actual runs, audible answers and business outcomes
  A->>A: Approve or retain the existing path
  Note over R,P: This research completed source observation and planning, not customer PoC runs
```

## 📊 ④ Adoption-path decision matrix

| Dimension | New native audio/video | Framework/plugin upgrade | Cascade component replacement | Retain existing path |
| --- | --- | --- | --- | --- |
| First useful audio | Unmeasured; do not copy announcements | Separate warmth and adapter behavior | Include stage/playback costs | Preserve an actual baseline |
| Naturalness | Target-language/device listening | Same model can change behavior | Retest the selected TTS/STT pair | Old does not imply worse |
| Wording control | Retain approved-content gates | Configuration compatibility is insufficient | Preserve text/recording gates | Record approved scope |
| Tools | Slow tools, corrections and results | Cancellation, transfers and retries | Argument/context integrity | Keep executable fallback |
| Cost/minute | New meters, backend and video | Runtime and recovery probes | Actual component meters | Maintenance and eventual exit |
| Operations | Eligibility, maturity and observability | Dependencies, regression, drain and rollback | Component versions and bills | Lifecycle and accumulated risk |

Without customer measurements, the conclusion is which PoC is worthwhile—not which model has already won.

## 🧪 ⑤ Adoption cost per 10,000 minutes and seven cards

**All prices are synthetic assumptions.** Plan three paths × three locales × eight business scenarios × three repeats × four minutes:

`planned runs = 216`; `planned session minutes = 864`.

| Assumed cost | USD |
| --- | ---: |
| 864 evaluation minutes × 0.12/minute | 103.68 |
| 16 engineering/review hours × 80/hour | 1,280.00 |
| One adoption evaluation | **1,383.68** |
| Separate 10,000 customer pilot minutes × 0.10/minute | 1,000.00 |
| Pilot including evaluation | **2,383.68** |

Summed run duration is not wall time or spend already incurred; actual runs are zero. Parallel execution would require separate capacity, data and cost authorization. A budget must not initiate model calls.

At 8→12→16 scenarios, planned runs are 216→324→432, minutes 864→1,296→1,728 and evaluation costs USD1,383.68→1,435.52→1,487.36. Engineering remains fixed at an assumed sixteen hours; real labor may grow with coverage.

[Observation/budget model](../experiments/voice-service-design/release-radar.mjs) · [HTTP snapshot](../experiments/voice-service-design/release-observations.snapshot.json) · [Synthetic report](../experiments/voice-service-design/release-radar.en.report.json) · [English seven cards](../site/service-design/release-radar-cards.html) · [中文卡片](../site/service-design/release-radar-cards.zh-CN.html). HTTP observations do not become model scores or latency bars.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Tie each capability to a customer problem, not a release count.
- [ ] Preserve publication date, observation date, timezone and stable/beta status.
- [ ] Do not call page churn, activity or marketing benchmarks local results.
- [ ] Qualify model, API, adapter, region, license and plan together.
- [ ] Include language, noise, interruption, slow-tool and failure cases.
- [ ] Verify audible output, records, human connection and recording persistence separately.
- [ ] Separate evaluation minutes, customer minutes and engineering costs.
- [ ] A plan grants no cloud-call, recording, upload or dialing permission.
- [ ] Retain rollback and observe release/drain behavior.
- [ ] Label observed facts, documented claims, synthetic plans and missing evidence separately.

### Official sources and observation limits

1. [OpenAI GPT-Live-1.2 announcement, 2026-12-18](https://openai.com/index/introducing-gpt-live-1-2/).
2. [Google Live 1 / Duplex announcement, 2026-12-16](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/).
3. [LiveKit 1.9.7 release](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.7).
4. [Pipecat 1.19.0 release](https://github.com/pipecat-ai/pipecat/releases/tag/v1.19.0).
5. [OpenAI model page](https://developers.openai.com/api/docs/models/gpt-live-1.2.md) · [Gemini Live 1](https://aistudio.google.com/docs/models/gemini-live-1) · [Gemini Duplex](https://aistudio.google.com/docs/models/gemini-live-duplex-1).
6. [Newly observed tonight: LiveKit 1.9.8 release](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.8).

Sampling covers three model pages and two release feeds, at most five entries per feed/sample. Successful fetches prove neither continuous availability nor exhaustive/hottest news. Source observations and budgets are sealed separately, without personal bylines or machine paths.

> Official facts are scoped to their sources and observation times. Voice latency, quality, tenant eligibility and complete prices remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor terms. AI-assisted; architecture and procurement require human review.
