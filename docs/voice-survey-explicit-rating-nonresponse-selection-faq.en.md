# Enterprise voice-survey FAQ: positive sentiment is not five stars, and 80% top-two is not universal satisfaction

> [中文](voice-survey-explicit-rating-nonresponse-selection-faq.md) | **English** · Verified 2026-12-24. Official survey/analysis mechanisms and **synthetic** denominators; no calls or real customer ratings.

## 📌 ① Executive selection summary

**Store explicit customer ratings, model-inferred sentiment and verified business resolution as different evidence.** A service agent can invite a short optional survey, but must not pressure ratings, invite only happy customers or code refusal/abandonment as zero.

Customer Voice can manage standardized questions/scales; native or cascaded speech handles interaction; Retell/Vapi post-call extraction produces structured candidates. A survey ledger verifies question revision, scale, answer evidence and denominators.[1][2][3][4]

Of 100 eligible synthetic cases, 60 are invited, 30 provide confirmed ratings and 24 choose four/five: **respondent top-two is 80%, but eligible-case rating coverage is only 30%**. That is not “overall CSAT is 80%.”

## 🎯 ② Customer and architect Q&A

### Q1: If sentiment is Positive, why ask for a rating?

They answer different questions. Customer Voice distinguishes NPS, text sentiment, 1–5 normalized CSAT and custom scores; do not combine unlike scales into one trend.[1]

Retell says Post Call Extraction `user_sentiment` is inferred by an LLM from text, not pitch/tone. Its audio-informed AI QA sentiment is a separate metric.[2] “Thanks,” “fine” or positive sentiment is not an explicit five-star answer about this service. Keep it as a separately labeled inference, not a rating.

### Q2: What if “fine” is recognized as “five”?

Ask a neutral fixed question, explain scale endpoints and allow skipping. Clarify ambiguous numbers appropriately or offer an available keypad/screen scale; do not repeatedly solicit five stars. Unresolved ambiguity is `ambiguous` with `rating=null`.

The local model consumes **independently verified confirmation evidence**; an LLM setting `customerConfirmed=true` does not prove confirmation. Keep wording, language, scale and revision immutable. Changed wording/mappings need separate cohorts rather than silent reinterpretation of old answers.

### Q3: Why doesn't 80% top-two demonstrate the voice agent's effectiveness?

Respondents may differ from nonrespondents. Not invited, refusal, abandonment and unclear recognition also have different causes. Report eligible cases, invitations, confirmed answers, missing states and language/channel coverage.

Treating all 70 unknown ratings as low or high gives a hypothetical eligible top-two range of 24%–94%. **This is an extreme missing-outcome bound—not a confidence interval, CSAT estimate or unbiased correction.** It assumes the same question applies to all eligible cases. Service improvement needs separate business outcomes and appropriate controls.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  A["Post-service feedback"] --> B{"Explicit customer rating or internal inference?"}
  B -- Rating --> C["Neutral optional invitation + fixed question/scale"]
  B -- Inference --> S["Separate sentiment/QA, not a customer rating"]
  C --> D{"Clear answer and verifiable evidence?"}
  D -- No --> M["Clarify or null; retain refusal/abandonment/ambiguity"]
  D -- Yes --> R["Record valid versioned rating"]
  R --> E["Scores plus invitation/response/coverage denominators"]
  M --> E
  S --> E
```

```mermaid
flowchart LR
  C["Service cases and eligible cohort"] --> I["Invitation: current permission and neutral question"]
  I --> V["Native / cascaded / accessible scale"]
  V --> E["Explicit answer and confirmation receipt"]
  V --> A["Post-call extraction candidate"]
  A --> G["Survey ledger: revision, scale, deduplication, missingness"]
  E --> G
  C --> G
  G --> D["Complete-denominator report"]
  C --> B["Independent business-resolution evidence"]
  B --> D
```

Boxes represent responsibilities, not vendor service icons. Audio interaction forms the data plane; permission, question revision, sampling and reporting definitions form the control plane.

```mermaid
sequenceDiagram
  participant U as Customer
  participant V as Voice service
  participant E as Evidence ledger
  participant A as Post-call extraction
  V-->>U: Neutral optional rating invitation
  alt Clear answer and confirmation
    U->>V: Four for this service
    V->>E: Question revision, scale and confirmation evidence
  else Refusal / abandonment / ambiguity
    V->>E: Explicit state; rating=null
  end
  V->>E: Call ended, not analysis completed
  A-->>E: Later candidate extraction and separate sentiment
  E->>E: Validate before scoring; retain all eligible cases
```

## 📊 ④ Cross-option decision matrix

| Dimension | Native spoken survey | Controlled cascade/keypad/screen | Post-call extraction alone |
| --- | --- | --- | --- |
| Audio/analysis latency | Unmeasured; include clarification | Unmeasured; scale confirmation separate | No live response; analysis readiness separate |
| Naturalness | Natural conversation can change wording | More consistent question/branches | No frontend change |
| Wording control | Fix meaning and review actual playback | Fixed question, scale and branches | Extract existing evidence; never invent answers |
| Tools/state | Explicit refusal and completion | Direct scale value still needs ownership | Separate ended/analyzed and missing fields |
| Per-minute economics | Extra speech/clarification time | Speech or screen + integration | Extraction/analysis + review |
| Operations | Languages, ambiguity, prompting bias | Channel compatibility/accessibility | Schema, async updates and deduplication |

Retell `call_ended` does not contain completed `call_analysis`; use `call_analyzed` or the appropriate Get Call result. Unconnected/no-conversation custom fields may be absent.[2][3] Vapi recommends structured outputs for new work over legacy `analysisPlan`, but a valid structure does not prove a real answer.[4]

## 🧪 ⑤ Incremental cost per 10,000 service minutes, denominators and seven cards

**Synthetic scope:** 10,000 original service minutes at five minutes/case = 2,000 eligible cases. Invite 60%, adding 0.5 minutes/invitation: 600 survey voice minutes×USD0.10=$60. Analysis at $0.005/case=$10. Review 10% of invitations for 0.5 minutes at $0.50/minute=$30. Period fixed allocation $100. **Total: USD200 survey add-on per 10,000 original service minutes**, not total contact-center TCO.

Numbers, telephone charges, licenses, storage, implementation, support and tax are excluded. Do not duplicate analysis already included in a package. All rates are teaching assumptions, not quotes.

The 100-case fixture has 40 not invited, 10 declined, 10 abandoned, 10 ambiguous and 30 valid. Rating sum128 gives respondent mean4.267/5; top-two24/30=80%; invitation response30/60=50%; eligible coverage30/100=30%. **Top-two is an explicit custom metric, not automatically the Customer Voice CSAT dashboard score.**

Survey peaks follow case completion: 100 active service calls do not imply 100 concurrent surveys or analysis requests. Limit realtime survey, async extraction and human clarification separately. Missing analysis stays pending rather than defaulting to satisfied.

[Denominator model](../experiments/voice-economics/survey.mjs) · [Sealed synthetic inputs](../experiments/voice-economics/survey.en.report.json) · [English seven cards](../site/economics/survey-cards.html) · [中文](../site/economics/survey-cards.zh-CN.html).

## 🛠️ ⑥ Presales and release checklist

- [ ] Separate rating, inferred sentiment and resolution sources.
- [ ] Pin question, language, scale, anchors and revision.
- [ ] Use neutral optional invitations without affecting service.
- [ ] Obtain current permission for outbound retries; missing answers do not authorize calls.
- [ ] Clarify appropriately; keep unresolved answers null.
- [ ] Track not invited, declined, abandoned, ambiguous and unobserved separately.
- [ ] Declare denominators; do not mix NPS, means and top-two.
- [ ] Reconcile ended/analyzed, missing fields, reruns and duplicate events.
- [ ] Review language/channel representation; do not infer demographics from emotion.
- [ ] Do not claim unmeasured satisfaction, speech accuracy or improvement.

### Sources, freshness and daily capability observation

1. [Customer Voice satisfaction metrics and scales](https://learn.microsoft.com/en-us/dynamics365/customer-voice/satisfaction-metrics).
2. [Retell extraction and sentiment evidence](https://docs.retellai.com/features/post-call-analysis-overview).
3. [Retell analysis events and absent fields](https://docs.retellai.com/features/post-call-analysis-consumption).
4. [Vapi analysis and structured-output recommendation](https://docs.vapi.ai/assistants/call-analysis).

**Observed this round:** Retell distinguishes transcript-based extraction sentiment from audio-informed QA; Vapi recommends structured outputs for new analysis. Preserve who asked, answered and inferred rather than treating a feature update as measurement equivalence. No claim of a launch today.

> **Verified 2026-12-24.** Official mechanisms are supported; customer configuration, prices, representativeness and efficacy remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and platform terms. AI-assisted; questionnaire and data use require human review.
