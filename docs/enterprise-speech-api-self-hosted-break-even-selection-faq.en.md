# Enterprise speech self-hosting: check peak capacity and rights before minute prices

> [中文](enterprise-speech-api-self-hosted-break-even-selection-faq.md) | **English** · Checked 2026-12-23. No GPU or provider inference was run. Prices and worker capacity are **synthetic**. Not a model benchmark or legal advice.

## 📌 ① Executive selection summary

**An API buys a supported service; self-hosting brings weights, compute and production responsibility.** Establish rights, language/brand voice and service capability before comparing equivalent peak demand and availability.

| Candidate | What it provides | Evidence still needed |
| --- | --- | --- |
| Managed STT/TTS such as Azure Speech | Recognition/synthesis components | Current quote, region, voice eligibility and application acceptance |
| Deepgram Nova/Flux plus ElevenLabs TTS | Recognition/turn capabilities plus voice synthesis | Exact versions, both meters, interruption and failure boundaries |
| Whisper plus CosyVoice-style self-operation | STT and TTS models, not a complete support service | Streaming serving, GPU fleet, on-call, permissions, voice inputs and licensing |
| Exact Fish Speech checkpoint | TTS candidate governed by its artifact terms | Code/weight distinction, commercial conditions and required written permission |

Whisper is recognition; CosyVoice/Fish are synthesis candidates. **Parameter counts and isolated latency claims cannot rank them as substitutes.**[1]–[4]

## 🎯 ② Customer and architect Q&A

### Q1: Do downloadable weights remove commercial-use obstacles?

No. Review code, exact weights, dependencies, samples/likeness and output rights separately:

- Whisper's official README states its code and weights use MIT. That does not grant rights to input recordings or an imitated voice.[1]
- CosyVoice code uses Apache-2.0. The specified `Fun-CosyVoice3-0.5B-2512` weight card also declares `apache-2.0`, but includes an academic-demonstration disclaimer. Preserve the exact artifact and have legal review its complete scope.[2][3]
- Fish Speech's current README points to the Fish Audio Community License and separately says **S2-Pro weights remain under a Research License**. Community terms contain revenue conditions, conditions for deployment for a particular third party, and separate Hosted Service licensing. Neither “all commercial use allowed” nor “every version forbids it” is supported.[4]

Model licensing, voice cloning rights and eligibility for a customer's deployment are different questions. An unquoted license stays `null`, not silently $0.

### Q2: Why does a fast offline GPU run not prove 40 concurrent support sessions?

Offline real-time factor compares processing duration with audio duration, not acceptable service concurrency. Mixed STT/TTS, languages, utterance length, memory, queueing, interruption and first-audio targets matter. Better batch throughput can worsen online first audio.

Measure admissible sessions at the required experience level on the exact GPU, weights, engine and quality settings. Then leave utilization and failure headroom. The example's 20 sessions/worker is only a planning sensitivity input; `measuredSessionsPerWorker` remains `null`. No GPU SKU is recommended from it.

### Q3: At what volume does self-hosting break even?

There is no answer independent of peak demand and coverage hours. Low monthly volume with sharp bursts can still require hot workers; stable utilization amortizes fixed costs more effectively. Licensing, operations and out-of-hours fallback belong in the calculation.

The example holds peak demand at 40 sessions, assumes 20 sessions/worker at 70% utilization, and needs three active workers plus one standby. At 10,000 minutes, the 730-hour fleet costs **$5,632**, versus **$948** for the hypothetical API. Holding the same peak envelope and all assumptions constant gives a mathematical break-even around **215,439 minutes/month**—not a validated purchasing threshold or an instruction to migrate.

### Capability radar

The 2026-12-23 observation is that **artifact/version selection matters more than an open/closed label**. Fish repository and S2-Pro weight terms differ. Deepgram distinguishes turn-aware Flux from Nova-3 without turn detection and notes that an alias need not resolve to the newest explicit version listed.[4][5] These are verification findings, not same-day releases.

## 🧭 ③ Decision tree, architecture and sequence

```mermaid
flowchart TD
  A["Enterprise recognition and brand voice"] --> B{"Exact artifact and voice rights approved?"}
  B -- No_or_unknown --> H["Review or obtain permission before launch"]
  B -- Yes --> C{"Can the team operate real-time inference?"}
  C -- No --> API["Evaluate managed APIs first"]
  C -- Yes --> D{"Joint workload qualified on exact hardware and quality?"}
  D -- No --> P["Bounded PoC; throughput remains unmeasured"]
  D -- Yes --> E["Compare same peak, coverage, redundancy and complete cost"]
  E --> F["API / self-operated / approved hybrid fallback"]
```

```mermaid
flowchart LR
  U["Phone / browser / device"] --> O["Session, identity, turns and business control"]
  subgraph API["Managed components"]
    S["STT API"] --> L["Business LLM and tools"]
    L --> T["TTS API"]
  end
  subgraph SELF["Self-operated components"]
    W["Whisper or other STT service"] --> B["Business LLM and tools"]
    B --> C["CosyVoice / qualified TTS weights"]
    G["GPU fleet, admission, releases, monitoring and on-call"] --> W
    G --> C
  end
  O --> S
  O --> W
  T --> P["Actual playback and business receipts"]
  C --> P
  R["Licenses, weight versions and brand voice rights"] --> G
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant O as Application control
  participant Q as Qualified speech path
  participant B as Business system
  U->>O: Speak request
  O->>Q: Select rights/capacity-qualified STT
  Q-->>O: Transcript and uncertain fields
  O->>B: Query using current identity
  B-->>O: Verified facts
  O->>Q: Synthesize controlled text
  U->>O: Interrupt or correct
  O->>Q: Stop old output; use approved fallback if needed
  Note over O,B: Speech switching does not replay business writes
```

Text boxes show application responsibilities rather than substitute product icons.

## 📊 ④ Cross-option matrix

| Dimension | Managed STT/TTS | Multi-provider API cascade | Self-operated STT plus qualified TTS |
| --- | --- | --- | --- |
| First meaningful audio | Unmeasured; test the business chain | Unmeasured; do not combine vendor component claims | Unmeasured; offline RTF is not a substitute |
| Naturalness/languages | Exact service, voice and language | Recognition, synthesis and transitions | Exact weights, settings, corpus and hardware |
| Script control | Intermediate text still needs checks | Composable review with more seams | Customizable serving does not guarantee verbatim correctness |
| Tools/interruption | Application responsibility | Cancel both providers and late output | Implement streaming scheduling, cancellation and recovery |
| Minute cost | Actual plan/request/audio/character meters | Quote every provider; avoid duplicated included capabilities | Hot GPUs, standby, operations, rights, storage and variable costs |
| Operations | Integration and vendor management remain | Cross-party diagnosis and usage reconciliation | Inference, capacity, releases and on-call ownership |
| Rights | Contracts and voice conditions | Both providers' conditions | Code, weights, dependencies, samples and customer deployment |

ElevenLabs distinguishes TTS models, voice options and commercial-plan conditions. Its marketing latency/quality claims are not reproduced here as measurements.[6]

## 🧪 ⑤ TCO per 10,000 minutes, break-even and seven cards

Teaching workload: 10,000 minutes, peak 40 sessions, TTS output active for 40% of time, 600 characters/output-minute: **2,400,000 synthesized characters**. STT meters all 10,000 minutes; silence is not assumed free.

| Synthetic route | Calculation | Cohort TCO |
| --- | --- | --- |
| API | STT $200 +TTS $48 +operations $300 +common business/media $400 | **$948** |
| Always-on self-operation | Four workers×730h×$1.10 +operations $1,800 +storage $200 +variable $20 +common $400 | **$5,632** |
| Scheduled self-operation | Same four workers, only 176h; other items unchanged | **$3,194.40** |
| Unquoted model license | Known components remain; license is null | **Complete total null** |

**All prices and throughput are assumptions:** STT $0.02/minute, TTS $20/million characters, GPU node $1.10/hour, self-operated variable $0.002/minute. Actual GPU SKU/retail price are unselected/unverified. No unrelated hardware/model performance is borrowed as evidence. The $0 license input explicitly assumes an approved exact artifact with no license charge; it is not valid for an unlicensed commercial model.

`Active workers=ceil(40/(20×0.7))=3`, plus one standby. API variable cost is $0.0248/minute versus $0.002 self-operated. Fixed difference is $4,912, giving a local break-even of `4912/(0.0248-0.002)=215438.60 minutes`. Changed peaks, quality, licenses or fleet size require recalculation. API volume tiers and reservation discounts are not treated as known.

176 hours do not cover 730 hours: this is not equivalent-SLA savings. A 24/7 service needs a separately approved and funded out-of-hours path. Test common languages, noise, utterance length, interruption and readback at 10/20/40 concurrent sessions. First audio, completed coverage and model quality remain `null/not_measured`.

[中文7-Card](../site/speech-hosting-selection-cards.zh-CN.html) · [English](../site/speech-hosting-selection-cards.html) · [Archived evidence and source revisions](../experiments/voice-application-selection/speech-hosting.report.json).

Reproduce: `node --test experiments/voice-application-selection/speech-hosting.test.mjs`; regenerate: `node experiments/voice-application-selection/speech-hosting-reports.mjs`.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Separate STT, TTS, LLM and orchestration instead of ranking unlike models.
- [ ] Pin code SHA, weight SHA, engine, dependencies and accompanying terms.
- [ ] Review code/weight licenses, voice rights, output use and customer deployment separately.
- [ ] Leave unquoted commercial rights null.
- [ ] Measure joint STT/TTS serving on exact hardware and quality targets; do not infer concurrency from isolated RTF.
- [ ] Include peak admission, utilization and failure headroom.
- [ ] Retain storage, operations and recovery costs when compute stops.
- [ ] Define and fund out-of-hours service for scheduled fleets.
- [ ] Record API aliases and explicit versions separately; requalify upgrades.
- [ ] Test terminology, amounts, interruption, intelligibility and business results on common tasks.

### Sources, exact revisions and freshness

1. [Whisper code/weight MIT statement](https://github.com/openai/whisper/blob/86098128c0b4f24f0e2aa2994de830614b474227/README.md#license).
2. [CosyVoice code Apache-2.0](https://github.com/FunAudioLLM/CosyVoice/blob/06becc8476ae40d1cb9afe8143e7311e650a301c/LICENSE).
3. [Exact CosyVoice3 weight card](https://huggingface.co/FunAudioLLM/Fun-CosyVoice3-0.5B-2512/blob/29e01c4e8d000f4bcd70751be16fa94bf3d85a18/README.md).
4. [Pinned Fish Speech README](https://github.com/fishaudio/fish-speech/blob/0f8a12e8a651062fdee9c33a894bdccd3a8513f1/README.md) and [Community License](https://github.com/fishaudio/fish-speech/blob/0f8a12e8a651062fdee9c33a894bdccd3a8513f1/LICENSE).
5. [Deepgram model responsibilities and aliases](https://developers.deepgram.com/docs/models-languages-overview).
6. [ElevenLabs TTS models, voices and commercial conditions](https://elevenlabs.io/docs/overview/capabilities/text-to-speech).

> **Verified 2026-12-23. High confidence in documented artifact labels and roles; legal approval, actual prices, capacity and quality are unverified.** Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and contracts before commitments. AI-assisted research requires architecture, procurement, FinOps, brand and legal review.
