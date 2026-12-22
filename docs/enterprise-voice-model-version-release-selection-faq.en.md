# Enterprise voice upgrades: aliases, served versions and business acceptance are different

> [中文](enterprise-voice-model-version-release-selection-faq.md) | **English** · Checked 2026-12-23. No provider inference. Local gates and usage are **synthetic**. Gemini component rates come from the specified official model page, not a customer contract or measured benchmark.

## 📌 ① Executive selection summary

**A connecting API, unchanged name or backward-compatibility statement cannot replace enterprise voice acceptance.** Define the complete candidate: model/version, API, endpoint, language, voice, tools, playback and meters. Approval evidence applies only to that combination.

| Situation | Recommendation | Do not promise |
| --- | --- | --- |
| Fast PoC with manageable default changes | Managed alias plus observed served-version records | An alias permanently identifies one build |
| Controlled business scripts, tools and experience | Explicit versions where supported plus separate candidate qualification | Pinning removes retirement responsibility |
| Self-operated STT/TTS or cascade | Pin code, weights, engine, configuration and dependencies | Unchanged weights eliminate service regression tests |
| Preview full-duplex capability | Bounded evaluation and support-term review | Internal approval creates a vendor SLA |

Deepgram separates aliases, version names and build UUIDs; Azure separates model/API versions and upgrade policies; managed Voice Live GPT-Live has explicit preview restrictions.[1]–[3]

## 🎯 ② Customer and architect Q&A

### Q1: Does a current SDK and stable alias mean the latest model?

No. Current Deepgram documentation makes Flux v1.5 explicitly selectable while aliases still resolve to v1.0; default-switch dates are not announced. A versioned name may receive its defined backward-compatible updates before retirement, so record the actual build where provided.[1]

The page also scopes v1.5 availability to the listed `api.deepgram.com` path; EU/IN/AU endpoints and self-hosted support follow later. **A feature's existence does not establish availability on the customer's required endpoint.** This does not determine the country of data processing; verify that separately.

### Q2: Does selecting a fixed Azure model version keep it forever?

Do not confuse a selected version with its actual upgrade policy. For applicable Standard deployments, Azure lists upgrade-on-new-default, upgrade-on-expiry and `NoAutoUpgrade`. The last stops working after retirement. The page also defines the meaning of a `null` policy.[2]

These are not universal voice-service settings and cannot be copied to managed Voice Live, other providers or provisioned deployments. Rollback is not merely restoring an old name: the target must remain supported, available and qualified for tools/data boundaries. Otherwise prepare another approved service path.

### Q3: Why retest business tools when the new voice sounds more natural?

A version can change pauses, interruptions, transcription, tool arguments or when it says work is complete. Customers care about amounts, addresses, negation, recent corrections, slow-tool reassurance, actual human takeover and reconciled bills.

Compare candidate and incumbent on common tasks and independently verify business receipts. Authorize shadow data processing and prevent real writes: refunds, callbacks and orders must not execute twice. Voice experience, interface schemas, business outcomes and final release approval are separate gates.

### Capability radar: what deserves candidate evaluation?

The Gemini Live Duplex 1 page checked here lists a **December 2026** update and continuous audiovisual interaction, but also its specific Live Interactions surface, English optimization, unsupported features, non-always-on intent, notice and legally required consent.[4] An explicit-user-session demo is not permission to build an unattended always-listening showroom display.

Managed Voice Live GPT-Live instead documents built-in voices without custom voices and public preview without SLA, not recommended for production workloads.[3] **A demonstrable model does not automatically qualify brand voice, multilingual coverage, data handling and production support.** Verification dates are not launch dates; no December 23 launch is claimed.

## 🧭 ③ Decision tree, architecture and sequence

```mermaid
flowchart TD
  A["Model / SDK / default / voice change"] --> B{"Complete candidate identified?"}
  B -- No --> X["Keep unknowns; do not inherit old approval"]
  B -- Yes --> C{"Required endpoint, language, voice and terms qualified?"}
  C -- No_or_unknown --> X
  C -- Yes --> D["Common tasks: dialogue, business tools, playback and usage"]
  D --> E{"Evidence binds this candidate and rollback remains eligible?"}
  E -- No --> X
  E -- Yes --> H["Eligible for human release review; no automatic production change"]
```

```mermaid
flowchart LR
  P["Customer request and current business permissions"] --> R["Approved-candidate routing"]
  R --> A["Incumbent path"]
  R --> B["Candidate: model + API + endpoint + voice"]
  B --> G["Authorized replay / shadow without real writes"]
  A --> T["Business control and actual receipts"]
  G --> E["Language, interruption, readback, takeover and usage evidence"]
  T --> E
  E --> M["Candidate-bound review package"]
  M --> H["Independent human release approval"]
  S["Official changes and retirement tracking"] --> M
  S --> F["Still-supported rollback / alternative"]
```

```mermaid
sequenceDiagram
  participant O as Release owner
  participant C as Candidate
  participant E as Evidence
  participant B as Business verifier
  participant H as Human reviewer
  O->>C: Declare model, endpoint, API, voice and version
  C-->>O: Record available served-version/build metadata
  O->>C: Authorized synthetic/replay tasks
  C->>B: Read-only or simulated tools
  B-->>E: Independent expected outcomes and unknowns
  C->>E: Client playback and usage evidence
  E->>H: Candidate-bound review package
  Note over E,H: Old evidence, unknown versions and ineligible endpoints cannot auto-pass
```

Rectangles describe application responsibilities, not invented product icons.

## 📊 ④ Cross-option decision matrix

| Dimension | Managed alias/automatic updates | Explicit version and controlled release | Self-operated weights and release |
| --- | --- | --- | --- |
| First meaningful audio | Recheck before/after changes; unmeasured here | Recheck every candidate; unmeasured | Recheck weight, engine or scheduling changes |
| Voice naturalness | An alias does not freeze experience | Pinned candidates still need language/voice listening tests | Exact model, materials and serving configuration |
| Script control | Compatibility claims are not business readback evidence | Bind evidence to this candidate | Own service regression and controlled playback |
| Tools | Verify business receipts and failures | Separate schema, semantics and side effects | Same checks; models cannot approve their writes |
| Minute cost | Resolved version, billing model and actual usage | Version names do not establish full quotes | Compute, redundancy, operations and rights |
| Operations | Fewer version-scheduling duties; monitor default switches | Version ledger, retirement and rollback ownership | Also weights, engines, hardware and on-call |
| Fit | Rapid iteration with managed default changes | Business changes require release control | Team can operate inference services |

This compares release responsibility, not vendor naturalness, latency or reliability.

## 🧪 ⑤ Known and unquoted TCO items per 10,000 minutes, with seven cards

Start with **verifiable component rates**. The specified `gemini-live-duplex-1` Paid Tier page lists $0.09/audio-minute, $0.105/audio-video-minute and $0.02/standby-minute. Thinking input/cached-input/output are $1.50/$0.075/$7.50 per million tokens.[4] These are not quotes for other Gemini models, Vertex paths, Azure services or customer contracts.

Synthetic usage partitions 10,000 connected minutes into **6,750 audio-only, 2,250 audio-video and 1,000 confirmed standby minutes**, without overlap; thinking uses two million uncached input, one million cached input and 0.5 million output tokens:

| Component | Reproducible amount |
| --- | --- |
| Session time | 6,750×$0.09 +2,250×$0.105 +1,000×$0.02 = **$863.75** |
| Thinking | 2×$1.50 +1×$0.075 +0.5×$7.50 = **$6.825** |
| Model components | **$870.575 (displayed $870.58)** |
| Actual complete contract TCO | **null**: ingress, media, tools, operations, rights and one-time delivery are incomplete |

Standby has explicit enablement and transport conditions: the verified page supports WebRTC while WebSocket support follows later. **Mute is not standby.** Keeping those 1,000 minutes at ordinary audio pricing adds $70. Actual bills also require per-interaction billed seconds, no-conversation minimums, thinking/tool charges and other enabled capabilities. Search is explicitly disabled in this example; no shared free allowance is assumed available.

For discussion only, add explicit hypothetical allocations of $120 media, $500 operations, $200 human review and $300 fallback reserve: **$1,990.575** for the operating cohort. These four figures are assumptions, and one-time development/evaluation/migration is unquoted, so first-month project TCO remains `null`. Neither $870.58 nor $1,990.58 is a complete project quote.

One of four local fixtures becomes **eligible for human release review**; three are blocked by endpoint failure, stale-candidate evidence or unknown version/usage. These are not model-accuracy samples and do not change production. Real speech, tools, playback and billing at 1/10/40 concurrent sessions remain unmeasured.

[中文7-Card](../site/release-qualification-selection-cards.zh-CN.html) · [English](../site/release-qualification-selection-cards.html) · [Archived rates, synthetic usage and gates](../experiments/voice-application-selection/release-qualification.report.json).

Reproduce: `node --test experiments/voice-application-selection/release-qualification.test.mjs`; regenerate: `node experiments/voice-application-selection/release-qualification-reports.mjs`.

## 🛠️ ⑥ Presales and release acceptance checklist

- [ ] Candidate includes model/version, API, endpoint, language, voice, tools, playback and meters.
- [ ] Record resolved versions and provider-exposed builds; do not invent absent fields.
- [ ] Verify the customer's exact endpoint instead of borrowing another region/channel's capability.
- [ ] Preserve preview/SLA terms; internal approval cannot rewrite vendor support.
- [ ] Review personal sessions, continuous collection, bystander media and brand rights separately.
- [ ] Authorize replay/shadow data and prevent duplicate real writes.
- [ ] Test common terms, amounts, corrections, slow tools, interruption and human takeover.
- [ ] Do not double-count cumulative usage snapshots; unknown usage/quotes stay null.
- [ ] Bind acceptance to the current candidate and recheck changed versions/endpoints.
- [ ] Assign owners for retirement dates, actual upgrade policy and eligible rollback.

### Sources, freshness and confidence boundaries

1. [Deepgram Flux versions, defaults, builds and endpoint scope](https://developers.deepgram.com/docs/flux/model-versions).
2. [Azure model update policy and deployment-type scope](https://learn.microsoft.com/en-us/azure/foundry/openai/how-to/working-with-models).
3. [Managed GPT-Live restrictions, preview and support](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-gpt-live).
4. [Gemini Live Duplex 1 capabilities, component rates and meters](https://aistudio.google.com/docs/models/gemini-live-duplex-1).

> **Verified 2026-12-23. Medium confidence: official text is available, but live service and customer eligibility were not independently tested.** Prices/previews change; recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and exact vendor contracts before commitments. Unchanged page fingerprints do not prove unchanged model behavior. AI-assisted research requires architecture, procurement, governance and release-owner review.
