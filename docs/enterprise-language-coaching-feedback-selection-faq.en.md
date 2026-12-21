# Enterprise language practice: natural dialogue is not pronunciation assessment; feedback timing matters

> [中文](enterprise-language-coaching-feedback-selection-faq.md) | **English** · Checked 2026-12-22. Adult enterprise training, not hiring/discipline/personality/health inference. No real learner audio; routing/budgets synthetic, model/learning outcomes unmeasured.

## 📌 ① Executive decision

Separate the conversational partner, dedicated speech assessment, feedback generation and delivery. A natural voice model does not thereby measure phonemes. Azure pronunciation assessment uses a specific model distinct from standard STT; verify locale/mode/features.[1]

Use native/cascade conversation plus optional consented assessment of eligible segments. A coach produces short reviewable suggestions from stable evidence, delivered on request, after a turn or at session end.

[Official-source metadata observation](../experiments/enterprise-voice-workflows/source-checks.json) runs through the defined 05:15 seal. This is document provenance, not provider/model testing. Byte changes are not product-release proof.

## 🎯 ② Customer and architect Q&A

### Q1: Is “your pronunciation is good” a score or CEFR level?

No. Conversational feedback is not a defined/calibrated assessment. Specify educational purpose, observable dimensions, language and review. Do not equate accent, fluency or synthetic-voice naturalness with employee competence.

Missing/unsupported/unstable evidence remains unmeasured, not zero or an invented score from another LLM. Grammar suggestions can be separate. Learning gains need appropriate evaluation, not one conversation.

### Q2: Can scripted reading and free speaking share a configuration?

Their requirements differ. Reading needs reference text; open expression is not an exact-script exercise. Microsoft distinguishes modes and documents long-audio continuous-mode/EnableMiscue and omission/insertion differences.[1][2]

Verify actual SDK/locale/region/features. STT/TTS language support does not imply every assessment dimension. Bind practice mode, reference version, consent and source turn; corrections invalidate old feedback.

### Q3: Is faster correction always better?

No. Long corrections while someone forms a sentence interrupt learning. Separate role replies from coaching. Wait for requested/after-turn/end-session policy, give one evidenced suggestion and allow source expansion.

GPT-Live reply timing is configurable with session-specific limits,[3] not a full teaching scheduler. Typed framework tasks help workflow structure,[4] not assessment validity or fairness.

## 🧭 ③ Decision and hybrid reference

![Official Azure language-practice reference](../site/workflows/coaching-architecture.svg)

Speech assessment differs from ordinary voice/text coaching. Cosmos DB is an optional minimized evidence store, not mandatory unlimited audio retention. [Official icons](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["Feedback need"] --> B{"General tip or pronunciation measurement?"}
  B -- General --> C["Coach, no phoneme score"]
  B -- Pronunciation --> D{"Exact locale/mode/feature verified?"}
  D -- No --> P["Unmeasured; human/general alternative"]
  D -- Yes --> E{"Current reference for scripted reading?"}
  E -- No --> R["Provide reference or explicitly choose correct mode"]
  E -- Yes or unscripted --> F["Approved audio and stable evidence to dedicated service"]
  C --> T{"Current turn, learner paused, delivery policy met?"}
  F --> T
  T -- No --> W["Draft/wait/discard obsolete result"]
  T -- Yes --> O["Short reviewable feedback and correction path"]
```

```mermaid
sequenceDiagram
  participant U as Adult learner
  participant V as Practice partner
  participant E as Evidence/assessment
  participant F as Feedback scheduler
  U->>V: Practice a business conversation
  V-->>U: Natural reply, not constant scoring
  U->>E: Approved segment, mode/reference version
  E-->>F: Stable evidence and actual result
  U->>V: Correct previous sentence
  F->>F: Discard obsolete feedback
  U->>F: Request feedback or finish turn
  F-->>U: Reviewable policy-timed suggestion
```

## 📊 ④ Selection matrix

| Dimension | Native realtime partner | Dedicated Azure assessment | Cascade/hybrid async coach |
| --- | --- | --- | --- |
| Ingress | Exact model/language/client permissions | SDK/locale/mode/feature | Separate speech/LLM/TTS/assessment |
| Latency/quality | Unmeasured dialogue/interruption | Assessment readiness is not voice first audio | Unmeasured realtime/async timelines |
| Wording | Persona is not a rubric | Preserve actual service dimensions/limits | Stable evidence and reviewable suggestions |
| State/tools | Current turn and consent | Reference/mode/result binding | Callback/version/delivery/review |
| Observability | Practice/feedback/interruption/stop | Approved dimensions and errors | Source/queue/obsolete-result reasons |
| Cost | Actual audio/tokens/channel/backend | Actual features/commitment quote | Speech + assessment + requests + people |
| Operations | Role/language quality | Feature/education/privacy governance | Highest ownership, explicit boundaries |

Managed platforms/frameworks do not automatically provide calibrated pronunciation measures. Generic STT or TTS alone is not an assessment service.

## 🧪 ⑤ 10,000-minute budget and source study

**Synthetic:** 10,000 practice minutes at $0.08 speech + $0.02 runtime; 2,000 assessed minutes at $0.015; 5,000 additional feedback requests at $0.004; 500 human-review minutes at $1; $300 fixed = **$1,850**. Hypothetical assessment/request rates, not Azure prices. Avoid double-counting included capabilities; quote licenses/numbers/taxes/recording/content separately.

Twenty arrivals/minute × five minutes gives one hundred mean practice sessions. Twenty percent assessed implies twenty mean tasks—not peak/approved quota. Bound feedback queues, discard obsolete turns and prioritize requested feedback.

**Synthetic feedback budget:** stable evidence 300ms, assessment/coach 700ms, policy 50ms, first feedback speech 300ms = 1,350ms, not P95. Deliberate waiting while the learner speaks differs from computation failure; measure readiness and permitted delivery separately.

[Local policy model](../experiments/enterprise-voice-workflows/coaching.mjs) and [workbench](../site/workflows/coaching.html) exercise locale/reference/turn/speaking/delivery states without audio or numeric scores.

Source observations retain only public URL/time/status/bytes/hash/Last-Modified, no page copies or customer content. Dynamic HTML changes require semantic review; failed observations remain unconfirmed, not inferred service retirement.

[English 7-card synthetic evidence](../site/workflows/coaching-cards.html) · [中文](../site/workflows/coaching-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Approve adult-training purpose, consent, retention/deletion/processors/review.
- [ ] Separate conversation, tips, assessment and employment judgments.
- [ ] Verify exact locale/feature/SDK/region.
- [ ] Validate reference/open-speaking/continuous-mode differences.
- [ ] Missing evidence stays unmeasured.
- [ ] Bind current turn/reference; corrections invalidate old results.
- [ ] Respect requested/after-turn/end-session delivery without interrupting.
- [ ] Let learners inspect source, correct transcripts and seek review.
- [ ] Measure reply/readiness/delivery/learning outcomes separately.
- [ ] Count assessment/requests/people; source metadata is not model testing.

### Official sources

1. [Azure assessment/continuous mode](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment).
2. [Foundry assessment modes/preview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/pronunciation-assessment-tool).
3. [GPT-Live reply timing](https://developers.openai.com/api/docs/guides/live-conversations).
4. [LiveKit typed tasks](https://docs.livekit.io/agents/logic/tasks/).

> Checked 2026-12-22. Scope is sourced; learning/fairness/prices/regions/latency untested. Confirm [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and current terms.
