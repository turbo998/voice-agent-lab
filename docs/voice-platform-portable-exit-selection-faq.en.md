# Enterprise voice platform exit: why prompts and recordings are insufficient

[中文](voice-platform-portable-exit-selection-faq.md) | **English** | [H5](../site/outcomes/voice-platform-portable-exit.html) | [7-Card design guide](../site/outcomes/voice-platform-portable-exit.cards.html)

> SYNTHETIC ARCHITECTURE STUDY · provider_calls=0 · independently_reproduced=false. Cards are design-learning summaries, not model benchmarks. Real first audio/P95/quality/tokens are unknown/null.

## 📌 Executive findings

**Portable business contracts and state matter more than an audio/prompt export alone.**

An enterprise migrates from a managed platform to LiveKit/Pipecat or another cloud. Prompts/audio export, while brand rights, in-flight work, human queues and final usage remain unresolved.

Define business success, identity and human responsibility before model experience. Native is not unlimited; a cascade does not make an entire regulated call deterministic. Qualify actual endpoint/language/voice/contracts.

## 🎯 Customer and architect Q&A

### Q1: How do self-built, managed and hybrid exit costs differ?

LiveKit/Pipecat retain more code but managed inference/media/observability still create dependencies. Vapi/Retell workflows/config need mapping; Azure model/voice/region eligibility needs requalification. ACS retiring-service eligibility is not a given for replacement platforms. Do not copy architectures by brand name. [L1][L2][L3][A5]

### Q2: Which assets belong in the enterprise control plane?

Own business request IDs, object permissions, approved wording, knowledge versions, human receipts, usage ledgers and unresolved transactions. Portable prompts do not establish portable tool semantics/history; downloadable voices do not establish cross-platform rights. Verify each through contracts; this study performs no actual migration.

### Q3: When does a cheaper minute actually pay back?

Divide migration/retained-operation fixed-cost difference by complete variable-cost difference. If self-built minutes are not cheaper, there is no volume-driven payback threshold. Include parallel running, failed retries, compliant export and downtime risks. Unknown model/human/rendering costs stay null, not zero to manufacture a winner. [R2][L2]

## 🧭 Visual reference design

```mermaid
flowchart TD
  A["Enterprise voice platform exit: why prompts and recordings are insufficient"] --> Q{"Reviewed material outcome required?"}
  Q -->|Yes| C["STT - approved text - TTS"]
  Q -->|No| N["Native speech candidate"]
  C --> G["Exact model / language / region / SLA"]
  N --> G
  G --> B["Authoritative version and receipt"]
```

```mermaid
flowchart LR
  U["Web / mobile / phone"] --> O["Conversation orchestration"]
  O --> N["Native speech"]
  O --> C["Cascaded STT / LLM / TTS"]
  N --> P["Application permissions"]
  C --> P
  P --> B["Business records / revision ledger"]
  B --> H["Human / reviewed outcome"]
  H --> O
```

```mermaid
sequenceDiagram
  participant U as User
  participant V as Voice layer
  participant B as Business authority
  participant H as Human reviewer
  U->>V: Request or corrected source
  V-->>U: Acknowledgment, not completion
  V->>B: Scoped request with current revision
  B-->>V: Confirmed / unknown / stale result
  alt evidence incomplete
    V->>H: Exact uncertainty and source receipts
    H-->>V: Reviewed outcome or pending
  end
  V-->>U: Current approved result
```

![Portable business contracts and state matter more than an audio/prompt export alone.](../site/outcomes/voice-platform-portable-exit.svg)

Logical responsibilities, not deployed resources. Models propose; business services check object-level rights. APIM does not replace business authorization. Official Azure icons identify Azure candidates only. Qualify application storage, inference, media ingress and recording exports separately.

## 📊 Cross-path decision matrix

| PATH | SPEECH / VOICE | BUSINESS / TOOLS | FIRST AUDIBLE | NATURALNESS | COST / OPS |
| --- | --- | --- | --- | --- | --- |
| Azure OpenAI / GPT-Realtime | Native speech; qualify model/voice/region | Application owns business rights/results | unknown | unknown | Actual usage + business/media costs |
| Gemini Live / LiveKit | Speech/vision candidate; separate plugin/Inference | Qualify language/history/tools per path [L3] | unknown | unknown | Separate hosting and model bills |
| Speech + LLM + TTS | Review material text / brand voice | Component selection; no full-call compliance guarantee | unknown | unknown | STT duration + LLM tokens + TTS chars |
| Hybrid | Separate natural clarification and controlled outcomes | One case/request and playback revision | unknown | unknown | Meter segments; avoid duplicate path fees |

**Overnight 1.9.8 gate:** Published 03:42:52 BJT and independently checked 05:10, LiveKit documents hosted OpenAI TTS defaulting to Realtime with possible rephrasing and changed sentence timestamps; Azure/custom endpoints retain HTTP defaults. TTS alone does not establish exact wording for material amounts/notices: pin the adapter/model/voice and listen to actual output. Requalify changed model/voice defaults and removed Nova Sonic 1 support; release notes are not measured SLA. [REL3]

LiveKit/Pipecat suit teams owning code/business boundaries; Vapi/Retell reduce media/operations engineering, not enterprise facts, identity or human responsibility. Check ACS retiring-service eligibility before new-customer selection [A5]. Self-hosted speech adds peak GPUs, warm pools, upgrades and weight/voice rights; open source is not free operations.

## 🧪 Concurrency, 10,000-minute TCO and evidence limits

Synthetic support example: 10,000 first-contact minutes, 1,200 recontact minutes, 2,000 unique cases, 1,500 candidate resolutions with 300 same-case reopenings; 1,200 durable candidates after a complete window. Base speech/media/platform $0.06/minute and fixed $400 are assumptions, excluding separately listed backend/human/rendering, not vendor quotes; known subtotal $1,072. Those three remain null, so complete cost and cost/durable resolution are unknown. For other topics this is a shared support-economics example, not their meeting/avatar billing model.

Known cost=(first+recontact minutes)×base speech/media/platform rate + fixed ops + known backend/human/rendering. Durable denominators require a complete window, unique cases and verified reopen subsets. Missing complete cost means unknown cost/success. Zero an incremental bundled component only when its contract includes it; unknown is not zero, and bundled TTS is not charged twice.

Break-even example: self-built fixed $3,000, managed $500, self-built $0.03/managed $0.08 per minute gives 50,000 minutes, assuming matched quality/coverage. This is a synthetic cost threshold, not quality-equivalence evidence. No volume-driven threshold when variable savings are nonpositive. Unknown contracts/migration/human/failure costs prevent ranking.

Track client first-audible audio, first useful business answer, tool completion and human takeover separately. Filler is not resolution; component P95s do not add. Arrival rate×mean duration estimates mean occupancy, not burst/tail capacity; bound model/business API/media/humans independently. No device/cloud/concurrency measurement here, so no latency bars.

| FIXTURE | EXPECTED | OFFLINE ACTUAL |
| --- | --- | --- |
| state-missing | rebuild-business-integration | rebuild-business-integration |
| voice-license | renegotiate-or-replace-voice | renegotiate-or-replace-voice |
| usage-open | reconcile-final-usage | reconcile-final-usage |
| destination-pending | destination-acceptance-required | destination-acceptance-required |
| candidate | controlled-cutover-candidate | controlled-cutover-candidate |
| no-export | export-incomplete | export-incomplete |

[Sealed summary](../experiments/voice-outcomes/evidence/voice-platform-portable-exit.summary.json) · SHA256 `81f2a9f4fe8121f99d37a8e2399d4e1e21f4f195170e5b6e5a81d65619926dda`. Boolean perturbations do not add real customer/model samples.

## 🛠️ Presales and launch checklist

- [ ] Export / voice rights: named owner, scope and receipt
- [ ] Business contract / state: named owner, scope and receipt
- [ ] Final usage / destination test: named owner, scope and receipt
- [ ] Validate real audible/useful response, interruption/revision and outcome; retain failures/unknowns
- [ ] Qualify model/API/SDK/language/region/contract SLA; no inherited qualification from another model
- [ ] Review audio/image purpose, retention, region and voice rights separately; no real-person data here

### Current capability signals and sources

- **[R2] [Retell duration and usage billing](https://docs.retellai.com/accounts/billing-exceptions.md)** — Original/transfer agents can overlap; telephony continues after the agent leaves. Worked prices are examples, not current enterprise quotes. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[L1] [LiveKit observability data region](https://docs.livekit.io/testing/observability/data-residency.md)** — Project observability region is immutable and separate from agent deployment/media routing. Account project-creation selector is authoritative. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[L2] [LiveKit custom observability](https://docs.livekit.io/testing/observability/build.md)** — Hooks, trace exports and Egress have different destinations. Collecting your own data does not turn off Cloud Agent insights. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[L3] [LiveKit Gemini exact adapter surface](https://docs.livekit.io/agents/models/realtime/gemini/)** — LiveKit Inference versus Google plugin, realtime classes and languages differ; provider-family support does not establish exact-path compatibility. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[A1] [Azure Voice Live transcription sessions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-realtime-transcription)** — Transcription-only sessions need no chat agent/TTS; partial results, diarization and data-zone scopes depend on model. Not a complete QA workflow. Observed 2026-12-31; source date 2026-12-30T18:07:00Z (documentation_updated).
- **[A4] [Azure Voice Live overview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live)** — Native/cascaded model choices and separate speech features exist; validate model, voice, region and processing scope, not generic service branding. Observed 2026-12-31; source date 2026-12-30T18:07:00Z (documentation_updated).
- **[A5] [ACS lifecycle eligibility](https://learn.microsoft.com/en-us/azure/communication-services/overview)** — Retiring services cannot be accessed through new resources from 2026-10-23; eligible Teams and existing transition workloads are separate cases. Observed 2026-12-31; source date 2026-09-23T17:12:00Z (documentation_updated).
- **[D1] [Deepgram pricing verification gap](https://deepgram.com/pricing)** — Current pricing refresh returned 429. No current Deepgram price is asserted in this study; calculators use hypothetical rates. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[E1] [ElevenAPI published component pricing](https://elevenlabs.io/pricing/api)** — TTS character and STT-hour meters differ; vendor latency figures are not independent end-to-end measurements or customer SLA. Observed 2026-12-31; source date not stated (not a verified launch date).
- **[REL1] [LiveKit opening stable baseline](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.7)** — Opening observation at 23:07 BJT listed 1.9.7. This is not the final nightly latest: REL3 documents 1.9.8 published at 03:42:52 BJT. Observed 2026-12-31; source date 2026-12-22T21:06:19Z (release_published).
- **[REL2] [Pipecat last observed stable release](https://github.com/pipecat-ai/pipecat/releases/tag/v1.19.0)** — Official Releases API still lists v1.19.0; prerelease and documentation updates are not qualified production breakthroughs. Observed 2026-12-31; source date 2026-12-18T04:07:17Z (release_published).
- **[REL3] [LiveKit 1.9.8 overnight release](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.8)** — Independently checked at 05:10 BJT: stable 1.9.8 published at 03:42:52 BJT. Hosted OpenAI TTS defaults to Realtime and may rephrase; Azure/custom TTS retain HTTP defaults. Requalify exact wording, timestamps, model/voice defaults and removed Nova Sonic 1 support; no performance/security certification inferred. Observed 2027-01-01; source date 2026-12-31T19:42:52Z (release_published).

Two capability signals matter: December 30 Voice Live transcription-only documentation separates captions/records from conversation agents; LiveKit 1.9.8, released at 03:42:52 BJT and independently checked at 05:10, changes TTS defaults/text fidelity and migration boundaries. The opening 1.9.7 observation is baseline, not nightly latest. Deepgram refresh returned 429, so no current-price claim. Azure factual confidence is medium: official docs, not deployment/contracts; recheck quotes/eligibility.

AI-assisted design research; enterprise architecture/procurement review required.
