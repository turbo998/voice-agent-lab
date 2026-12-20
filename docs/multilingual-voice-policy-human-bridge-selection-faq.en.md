# Global multilingual support: switch language without drifting policy, amounts or authority

> [中文](multilingual-voice-policy-human-bridge-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted; workload/budget examples are synthetic, not customer/model tests.

## 📌 ① Executive selection summary

**Language support is an end-to-end property, not a model's language count.** Verify recognition, turn detection, synthesis, terminology, knowledge, local policy and human exits for every target. STT support does not prove TTS/avatar/model support.[1][4][5]

Native speech fits natural explanation; per-language cascades support terminology/approved scripts; human translation bridges may serve long-tail languages. Preserve business object, region, currency, policy version and authorization across switches.

Current documentation separates Azure capabilities, Flux integrated turn detection and Nova-3 without it.[1][4] Dedicated Gemini Translate cannot execute business tools; those remain in the business/agent system.[3]

## 🎯 ② Customer and architect Q&A

### Q1: Can an English knowledge base and a multilingual model launch globally?

Use that in a controlled PoC, not as an accuracy guarantee. Retrieve amounts, dates, product terms and eligibility from one authoritative version; translated answers retain source references. Translation cannot create local entitlements or promises.

Review terminology/scripts for high-volume languages and define human/text exits for long-tail languages. Updates must version all translations. Identity derives from server-side evidence, not language, accent or translated names.

### Q2: What happens during code-switching or language changes?

Language detection is a routing signal. Preserve structured original values, currency/units and verify key entities. Do not silently “correct” spoken numbers. Switches retain authorization/tasks and invalidate obsolete output.

Clarify uncertain language/terminology rather than masking failure with English. Deepgram documents `language=en` as default when unspecified.[4] Verify configuration/detection explicitly.

### Q3: Can an agent who does not speak the language take over through AI interpretation?

Evaluate bidirectional translation, preserving source speech, translated speech, agent confirmation and official records separately. Trace numbers/negations/policy wording to source segments. Agents—not translators—approve actions.

Use preset or authorized voices. Bridges add sessions, media, transcription, translation and communication lag. If risk/quality is unacceptable, use a language-qualified agent or text exit.

## 🧭 ③ Decision, shared-state architecture and handoff

```mermaid
flowchart TD
  A["Target language"] --> B{"Complete path and key terms validated?"}
  B -- Yes --> C{"Approved wording required?"}
  C -- Yes --> D["Per-language cascade/hybrid"]
  C -- No --> E["Native multilingual speech"]
  B -- No --> F{"Language-qualified human available?"}
  F -- Yes --> H["Current-context handoff"]
  F -- No --> G["Evaluate bridge or text exit"]
  D --> P["Shared policy, entities, authority and confirmation"]
  E --> P
  G --> P
```

```mermaid
flowchart LR
  U["Browser/app/phone caller"] <--> R["Language router and current turn"]
  R --> N["Native/per-language cascade"]
  R --> I["Bidirectional human translation"]
  N --> B["Shared region/currency/policy/authority"]
  I --> H["Agent review"]
  H --> B
  B --> K["Authoritative product/policy/CRM"]
  B --> A["Source references and commitment audit"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant R as Language router
  participant B as Shared business state
  participant H as Agent
  U->>R: Ask in English, then switch to Chinese
  R->>B: Preserve order, region and policy version
  B->>R: Current eligibility and original amounts
  R-->>U: Explain in Chinese; verify key entities
  U->>R: Request human
  R->>H: Current authority/context; bridge if needed
  H->>B: Review then act; translation is not approval
```

## 📊 ④ Selection matrix

| Dimension | Native multilingual | Per-language cascade/hybrid | Human translation bridge |
| --- | --- | --- | --- |
| First audio/lag | Unmeasured per language | Unmeasured per stage | Unmeasured both directions/corrections |
| Naturalness | Model/language review | Selected TTS/voice | Translation/authorized voice |
| Wording | Authoritative facts/controlled segments | Reviewable terms/scripts | Traceable source/translation and agent review |
| Tools | Shared business state/authority | Same, more components | Business/human systems retain tools |
| Cost | Audio/tokens/channel | STT+LLM+TTS/observability | Two-way translation/media/humans |
| Operations | Multilingual quality/versioning | Component/version ownership | Translation, agent and business boundaries |
| Fit | Validated frequent languages | Strong terminology/script needs | Acceptable long-tail bridge risk |

Choose by actual customer languages, entity errors and completed business outcomes—not maximum advertised languages.

## 🧪 ⑤ 10,000-minute TCO, concurrency and 7-card evidence

**Synthetic:** 10,000 AI minutes at $0.10, observability $0.02/min, $300 fixed and 3,000 human minutes at $0.50 gives $3,000.

Additional bidirectional interpretation assumes 2,000 input/output audio minutes in each direction, totaling 4,000. Gemini Translate publishes 25 audio tokens/second and $3.50/$21 per million input/output tokens.[3]

`4,000×60×25/1,000,000×(3.50+21)=$147`; planning subtotal **$3,147**. Directional audio minutes are not elapsed-call minutes. Equal input/output duration is synthetic. Extra transcription/media/review/tax remain unquoted, not zero.

Twenty simultaneous bridges × two directions require forty translation sessions, not twenty. Personal support content must not be shared across customers.

[Sealed report](../experiments/voice-application-selection/multilingual.report.json) · [English 7-card](../site/multilingual-selection-cards.html) · [中文](../site/multilingual-selection-cards.zh-CN.html). Language accuracy, naturalness, success and latency are unmeasured.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Verify STT, turns, model, TTS/avatar and framework per language.
- [ ] Share authoritative policy/terminology versions, region/currency.
- [ ] Preserve and confirm structured amounts/dates/product IDs.
- [ ] Retain authority/tasks across switches; cancel old output.
- [ ] Handle default language and detection failure explicitly.
- [ ] Use identical business cases for native/cascade/bridge options.
- [ ] Trace both directions/corrections; translation cannot authorize writes.
- [ ] Review replication, recording, cross-border and subprocessors.
- [ ] Meter directions, audio/tokens, humans and media separately.
- [ ] Provide language-qualified human/text exits.

### Official sources

1. [Azure languages by capability](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support).
2. [Azure Speech translation](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation).
3. [Gemini Translate capabilities/prices](https://aistudio.google.com/docs/models/gemini-4-live-translate).
4. [Deepgram models/languages](https://developers.deepgram.com/docs/models-languages-overview).
5. [Deepgram TTS voices/languages](https://developers.deepgram.com/docs/tts-models).

> Checked 2026-12-21. Public scope/prices are sourced; customer-language results and full costs are unmeasured. Recheck Azure [pricing](https://azure.microsoft.com/pricing/calculator/) and current language/region terms.
