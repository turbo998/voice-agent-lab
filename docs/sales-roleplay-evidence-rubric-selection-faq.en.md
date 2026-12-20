# Enterprise sales roleplay: natural actors, evidence-based and reviewable coaching

> [中文](sales-roleplay-evidence-rubric-selection-faq.md) | **English** · Checked 2026-12-21. Training/mock-interview practice only, not automated hiring, discipline or employment decisions. AI-assisted; cases, rubric inputs and TCO are synthetic.

## 📌 ① Executive selection summary

**Separate the realtime customer actor from the post-session coach.** The actor handles conversation, objections and interruptions. A separate coach uses stable source segments and a versioned rubric to produce reviewable feedback. Do not let a random persona redefine grading criteria.

Native speech fits open roleplay; cascades fit terminology and approved product wording. Hybrid can combine an expressive actor with controlled product facts and independent coaching. Azure pronunciation assessment can support language practice; pronunciation is not sales competence, integrity or job suitability.[1]

Current documentation describes a dedicated STT model for pronunciation assessment and configuration differences in continuous/reference-text modes.[1] LiveKit tasks/task groups provide typed results and correction flows,[2] not a ready-made enterprise training rubric.

## 🎯 ② Customer and architect Q&A

### Q1: Why can the same conversation receive different grades?

Persona behavior, prompts, rubric versions and revised transcripts can change outcomes. Freeze product knowledge, difficulty and criteria. Keep hidden actor goals out of the grader. Cite source segments for each observation. Missing evidence remains null—not zero and not an inflated average over completed items.

Calibrate against blinded human-coach cases; examine item agreement, false penalties and missed inappropriate product promises. Provide corrections/appeals. Do not infer personality or employment suitability from voice, accent or emotion.

### Q2: How should pronunciation, content and conversation skills be separated?

Use pronunciation assessment only for authorized language-practice segments. Check product accuracy against knowledge/rules and source evidence. Coaches evaluate observable behaviors such as clarifying needs, explaining limitations and agreeing a next step. Native-like pronunciation must not become the overall sales score.

Mock interviews are practice, not candidate ranking. Humans review risky product, privacy or discriminatory content. Model confidence cannot replace approval.

### Q3: How can coaching avoid interrupting the learner?

Keep realtime work to the actor's necessary state and controlled product queries. Slow APIs need factual waiting speech. Cancel old replies after interruption. Detailed grading runs after a turn/session, not before every sentence. Show concise feedback with expandable evidence.

Measure actor first audio, stop-on-interruption and coaching readiness separately. No model latency or naturalness results were measured here.

## 🧭 ③ Decision, split architecture and interaction

```mermaid
flowchart TD
  A["Enterprise voice practice"] --> B{"Open conversation or approved product wording?"}
  B -- Open --> C["Native speech actor"]
  B -- Controlled --> D["Cascade/hybrid product response"]
  C --> E["Independent coach: rubric and source evidence"]
  D --> E
  E --> F{"Evidence for every required item?"}
  F -- No --> G["Null score; collect evidence and review"]
  F -- Yes --> H["Coach-reviewed feedback, not employment decisions"]
```

```mermaid
flowchart LR
  U["Learner: browser/app"] <--> A["Realtime native/cascade actor"]
  A --> P["Product rules and scenario state"]
  U --> T["Stable source and segment references"]
  T --> C["Independent coach: rubric version/evidence/feedback"]
  T --> S["Optional authorized pronunciation assessment"]
  C --> H["Human review and learner appeals"]
  H --> R["Learning feedback; no employment authority"]
  P --> C
```

```mermaid
sequenceDiagram
  participant L as Learner
  participant A as Customer actor
  participant T as Evidence service
  participant C as Coach
  L->>A: Clarify needs
  A-->>L: Price objection
  L->>A: Explain limitations and agree next step
  L->>T: Stable source segments
  T->>C: Fixed rubric and references, no hidden answer
  C->>C: Keep missing evidence null
  C-->>L: Reviewable feedback and practice suggestions
```

## 📊 ④ Selection matrix

| Dimension | Native actor | Cascade actor | Hybrid actor + independent coach |
| --- | --- | --- | --- |
| First audio/interruption | Unmeasured | Unmeasured; instrument stages | Separate realtime/async measurements |
| Naturalness | Model/voice blind review | TTS blind review | Evaluate actual actor path |
| Wording control | No prompt-only exact wording guarantee | Approved text is easier to verify | Controlled path for risky statements |
| Tools | Minimal product facts | Explicit text/tool boundary | Separate actor, tools and scoring |
| Cost | Audio/token/channel | STT+LLM+TTS/channel | Both paths, async coach, human review |
| Operations | State and model evaluation | More components, clearer evidence | Routing, versions and calibration |
| Fit | Low-risk open practice | Terminology/script training | Reviewable enterprise coaching |

LiveKit/Pipecat are self-build candidates; Retell/Vapi are managed candidates. Verify the actual browser/phone/model/recording path instead of treating a platform name as a completed integration.

## 🧪 ⑤ 10,000-minute cost, concurrency and 7-card evidence

**Synthetic**: 10,000 practice minutes, 500 twenty-minute sessions; speech/model $0.08/min; pronunciation on 20% of minutes at $0.015/min; async coach $0.04/session; $300 fixed; two human-review minutes per session at $1/min.

`800+30+20+300+1,000=$2,150`. The pronunciation rate is hypothetical, not an Azure quote. Human review is the largest non-speech item in this example. Rerun grading, blind calibration and media/platform costs require explicit accounting.

Two arrivals/minute × twenty minutes gives forty mean concurrent sessions. Illustrative 1.25 headroom gives fifty slots, not approved quota or peak assurance.

[Rubric predicate PoC](../experiments/voice-application-selection/rubric.mjs) preserves null for missing evidence and requires coach review even when complete. Run `node --test experiments/voice-application-selection/rubric.test.mjs`.

[Sealed synthetic report](../experiments/voice-application-selection/coaching.report.json) · [English 7-card](../site/coaching-selection-cards.html) · [中文](../site/coaching-selection-cards.zh-CN.html). The synthetic 76.25% is weighted fixture arithmetic—not model capability, learner competence or calibrated confidence.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Freeze scenario, product knowledge and rubric; hide actor grading goals.
- [ ] Cite each required item; missing evidence remains null.
- [ ] Separate pronunciation, accuracy and observable skills; avoid personality/job inferences.
- [ ] Keep mock interviews for practice, not automated employment decisions.
- [ ] Obtain recording/data/third-party consent; support deletion and appeals.
- [ ] Validate scoring agreement, false penalties and omissions against human blind review.
- [ ] Separate realtime/async latency; interruption cannot await full scoring.
- [ ] Use approved wording for product/risk statements.
- [ ] Itemize pronunciation side channels, reruns, people and platform costs.
- [ ] Display evidence and limitations; unmeasured results stay pending.

### Official sources

1. [Azure pronunciation assessment](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment).
2. [LiveKit tasks/task groups](https://docs.livekit.io/agents/logic/tasks/).
3. [Azure pronunciation assessment portal](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/pronunciation-assessment-tool).

> Checked 2026-12-20/21. API scope is sourced; scoring fairness, learning outcomes and actual prices are unverified. Recheck Azure languages/regions, [pricing](https://azure.microsoft.com/pricing/calculator/) and terms before procurement.
