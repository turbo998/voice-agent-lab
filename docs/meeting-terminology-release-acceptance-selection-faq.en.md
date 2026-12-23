# Meeting interpretation terminology FAQ: recognizing, translating and pronouncing correctly are separate approvals

> [中文](meeting-terminology-release-acceptance-selection-faq.md) | **English** · Verified 2026-12-24. Official documentation and a local release gate; **synthetic** cases, not a speech-model accuracy benchmark.

## 📌 ① Executive selection summary

**For product launches, multinational training and technical briefings, terminology is a versioned business asset—not a list temporarily added to a prompt.** Bind source→target direction, model/path revision, recognition hints, translation terminology and spoken-pronunciation evidence.

Native interpretation can prioritize interaction and naturalness, but does not automatically accept another text API's glossary. A cascade can independently configure recognition, translation and TTS at the cost of more components, revision handling and latency seams. If critical product names, amounts or negation fail, use caption confirmation or human interpretation rather than fluent but incorrect audio.

The three local synthetic cases contain one pass, one failure and one pending review. Release stays **HOLD**; missing pronunciation evidence does not become a pass.

## 🎯 ② Customer and architect Q&A

### Q1: Does an ASR brand phrase list also guarantee translation and pronunciation?

No. Azure phrase lists bias recognition toward expected terms; they are not forced replacement or translation guarantees. Current documentation lists supported paths including Voice Live, but exact API, language and version still require verification.[1] Custom Speech can customize recognition used in speech translation; this does not make it a target-language glossary.[4]

Custom Translator phrase, dynamic and neural dictionaries have distinct mechanisms. Phrase dictionaries are case/punctuation-sensitive, and inappropriate substitutions can degrade the surrounding sentence.[2] **These pages do not establish equivalent glossary support in Live Interpreter or Gemini Live.** TTS still needs separate listening review of brand names, abbreviations and numbers.

### Q2: Is one large list of every department's acronyms safest?

Not necessarily. Ambiguous terms depend on meeting context; strong recognition bias can turn ordinary words into product names. Official guidance recommends expected vocabulary only; longer lists can affect recognition quality and latency.[1]

Maintain relevant sets per meeting/product/language direction. Include homophones, negation, case variants, morphology and natural sentences. Term matching is local evidence, not sentence-level semantic correctness. Independent bilingual reviewers should assess meaning, units and timely corrections.

### Q3: Does last week's en→zh test approve zh→en with a new voice?

No. Translation is directional and a different target voice can change pronunciation. Approval binds **term revision + language direction + path revision + planned case set**. Changing any element does not inherit the old result.

The local gate rejects stale revisions, other language/path evidence, duplicates and ambiguous stage status. Missing planned cases remain pending. It validates the evidence contract; **it does not automatically judge speech or translation quality**. Production labels require matching audio and independent review.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  A["Meeting includes critical terminology"] --> B{"Exact native API supports required customization?"}
  B -- Verified --> C["Test native path per direction"]
  B -- Unverified --> D["Separate recognition / glossary / TTS customization"]
  C --> E{"Complete evidence and semantic approval at all stages?"}
  D --> E
  E -- No --> F["HOLD; caption confirmation or human takeover"]
  E -- Yes --> G["Release exact configuration with rollback"]
```

```mermaid
flowchart LR
  M["Terminology owner"] --> R["Versioned term release and approval"]
  S["Meeting audio"] --> A["Recognition: phrase list / Custom Speech"]
  R --> A
  A --> T["Translation: supported customization path"]
  R --> T
  T --> V["TTS: target pronunciation and listening review"]
  R --> V
  V --> L["Listener audio and captions"]
  A --> E["Stage evidence / revisions / release gate"]
  T --> E
  V --> E
  E --> H["Independent bilingual review and human fallback"]
```

Boxes represent logical responsibilities, not vendor service icons. Approval and configuration publication form the control plane; audio, text and translated speech form the data plane.

```mermaid
sequenceDiagram
  participant B as Term owner
  participant P as Release service
  participant V as Interpretation path
  participant R as Bilingual reviewer
  B->>P: Version, direction and planned cases
  P->>V: Replay authorized audio with pinned configuration
  V-->>R: Source transcript, translation and actual speech
  R->>P: Separate pass/fail/pending stage labels
  alt All required evidence passes
    P-->>B: Approve this version and path
  else Failure or missing evidence
    P-->>B: HOLD with explicit gaps; no inherited approval
  end
```

## 📊 ④ Cross-option decision matrix

| Dimension | Native interpretation | Customized cascade | Human-assisted |
| --- | --- | --- | --- |
| First audio / interpretation lag | Unmeasured; separate first sound and complete meaning | Unmeasured; stage P95s cannot simply be summed | Measure takeover and interpretation lag |
| Naturalness | Actual language/voice listening | Independent TTS choice; term pronunciation review | Intelligibility and meaning first |
| Wording / terminology | Only documented controls on the exact API | Recognition, glossary and TTS independently | Humans handle ambiguity and live correction |
| Tools / revisions | Export source/audio and revision evidence | Segment IDs, revisions and cancellation propagation | Explicit human floor priority |
| Per-minute economics | Models, audio, platform, distribution | Recognition + target translation + TTS + review | Automation plus interpreter/reviewer cost |
| Operations | Fewer seams; no inferred customization | More seams, clearer stage attribution | Staffing, switching and audio routing |

Standard Azure Speech Translation and Live Interpreter are distinct configurations. Multiple target languages and streaming intermediate revisions have specific billing implications.[3] **Do not treat illustrative documentation prices as current quotes, or generalize a two-target description into a universal model limit.**

## 🧪 ⑤ Concurrency, TCO per 10,000 source minutes and seven cards

**Synthetic unbundled cascade:** source recognition `10,000×USD0.02=$200`; two targets at an assumed normalized `$0.015/target minute=$300`; synthesized duration assumed at 60% of each target's source duration, `12,000×$0.025=$300`; period terminology review `8 hours×$60=$480`; fixed allocation `$200`. **Total: USD1,480 per 10,000 source minutes.**

This explains cost structure, not an Azure standard translation bundle. Do not force actual character/token billing into a fixed minute price. Speech rate, language expansion, silence, intermediate revisions and retries change costs. Distribution, listener connections, recordings, telephony, interpreter standby, taxes and implementation are excluded. Keep source, target-output and listener minutes separate.

Twenty simultaneous meeting sources with two target languages imply 40 logical output channels, not necessarily 40 underlying API connections. The batching/fanout implementation determines that. Separate rehearsal, live traffic and post-meeting corrections so they do not compete for one budget; exercise caption and audio failures independently.

[Local gate](../experiments/voice-economics/terminology.mjs) · [Sealed result](../experiments/voice-economics/terminology.en.report.json) · [English seven cards](../site/economics/terminology-cards.html) · [中文](../site/economics/terminology-cards.zh-CN.html).

All three case labels are synthetic inputs. Real term accuracy, speech quality and latency remain `null/not_measured`; no provider ranking is constructed.

## 🛠️ ⑥ Presales and release checklist

- [ ] Assign terminology ownership and every source→target direction.
- [ ] Verify customization on the exact API/model; do not infer across products.
- [ ] Separate recognition bias, translation glossary and target TTS pronunciation.
- [ ] Test homophones, ambiguity, negation, units, case variants and natural sentences.
- [ ] Independently review sentence meaning rather than term string matches alone.
- [ ] Handle planned, missing, failed, duplicate and stale evidence explicitly.
- [ ] Revalidate relevant changes to glossary/model/voice/direction.
- [ ] Preserve source/translation revisions and stop obsolete speech playback.
- [ ] Exercise human interpretation, caption confirmation and rollback.
- [ ] Separate source, target, listener, review and implementation costs.

### Sources, freshness and daily capability observation

1. [Phrase-list runtime support and quality tradeoffs](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/improve-accuracy-phrase-list).
2. [Custom Translator dictionary types and limitations](https://learn.microsoft.com/en-us/azure/ai-services/translator/custom-translator/concepts/dictionaries).
3. [Speech Translation and Live Interpreter boundaries](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation).
4. [Custom Speech uses and model lifecycle](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/custom-speech-overview).

**Observed this round:** the phrase-list page updated December 17 lists Voice Live, realtime and selected transcription paths as runtime capabilities. Recheck current support rather than repeating old fixed word-count limits or feature assumptions.[1] A documentation update does not establish a feature's initial release date. No tenant/language combination was independently exercised.

> **Verified 2026-12-24.** High confidence in documented mechanisms and limits; exact language/API combinations and outcomes remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and terms. AI-assisted; humans own terminology meaning and release approval.
