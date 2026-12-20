# Meeting interpretation and minutes: stream comprehension, review business decisions

> [中文](meeting-interpretation-revision-selection-faq.md) | **English** · Verified 2026-12-20. AI-assisted architecture research; no real meetings, customer data or provider tests. Published unit prices are sourced; workloads and timing budgets are synthetic.

## 📌 ① Executive selection summary

**Separate helping people understand from making decisions for the company.** Interpretation provides audio/captions. An independent minutes service consumes stable source segments and creates cited drafts. The chair and action owners review them before publication. A final recognition result is not final business authorization.

Evaluate Azure Speech Live Interpreter or dedicated Gemini Live Translate for low-risk communication. Contract negotiation, amounts and critical negations require terminology controls, source references and human checks. Use explicit STT→translation→TTS when translated text must be reviewable. Natural interpretation plus independently reviewed minutes is a hybrid architecture, not one model doing everything.

**Current capability check:** recently updated Microsoft Learn guides document open-range language identification, prebuilt/approved personal voices and LLM-based Live Interpreter configuration.[1][2] Google lists a December 2026 update for `gemini-4-live-translate`, with no function calling, structured outputs or image input.[3] Its published latency description is not latency measured in this project.

## 🎯 ② Customer and architect Q&A

### Q1: Do three languages and many listeners require a model session per listener?

Not necessarily. Generate one stream per target language and distribute it to listeners who subscribe to that language. The application owns language channels, playback rights and media fan-out. Do not interpret this topology as a vendor guarantee of shared single-session billing.

Azure standard Speech translation documents two-target and additional-target service/billing differences.[2] Do not extrapolate that rule to every Live Interpreter configuration. Gemini dedicated translation configures a target language per session.[4] Verify separate sessions and repeated input billing for multiple targets. Caption, audio and minutes workloads must be metered separately.

### Q2: What if “renew” becomes “do not renew” after audio was already played?

Captions carry segment IDs, revisions and provisional/final status. New revisions replace prior captions. Spoken audio cannot be recalled; issue an explicit correction when necessary. Verify amounts, dates and negations against source segments rather than converting an unfinished sentence into a commitment.

Minutes preserve revision, source time range, original and translated text. Leave an unknown owner null; distinguish discussion from approval. Require chair approval of the decision and owner acceptance of responsibility before business-system writes. The interpreter must not execute renewal, payment or ticket-closing tools.

### Q3: How can latency, quality and cost comparisons avoid demo bias?

Measure source speech to caption, audible translation, stable source segment and reviewed minutes separately. First token is not first audible translated speech. Also measure interpretation lag, long-session drift, interruption/language-switch recovery and terminology errors. Names, numbers and negations need dedicated checks.

Voice replication requires consent. Use consistent noisy, overlapping and long-session inputs across vendors; do not assemble a ranking from unrelated marketing figures.

## 🧭 ③ Decision tree, split architecture and interaction

```mermaid
flowchart TD
  A["International meeting"] --> B{"Real-time understanding or executable decisions?"}
  B -- Understanding --> C["Dedicated interpretation per target language"]
  B -- Decisions --> D["Stable source + citations + human approval"]
  C --> E{"Reviewable wording or high-risk terminology?"}
  E -- Yes --> F["Explicit STT / translation / TTS cascade"]
  E -- No --> G["Evaluate natural interpretation and correction"]
  F --> D
  G --> D
```

```mermaid
flowchart LR
  M["Meeting audio / microphone tracks"] --> I["Azure Live Interpreter or Gemini Translate"]
  I --> L["Language audio channels and provisional captions"]
  M --> S["Independent stable source and revision store"]
  S --> N["Draft minutes: conclusions / decisions / owners / dates"]
  N --> R["Chair and owner review"]
  R --> W["Approved business-system write"]
  L --> C["Caption corrections; no direct write authority"]
  S --> E["Consent / least privilege / retention and deletion"]
```

```mermaid
sequenceDiagram
  participant P as Speaker
  participant I as Interpreter
  participant S as Source revision service
  participant N as Minutes service
  participant H as Chair
  P->>I: Renew—sorry, do not renew yet
  I-->>P: Translation and explicit correction if needed
  P->>S: Stable source with correction
  S->>N: Current revision; legal review first
  N->>H: Cited draft decision
  H->>N: Confirm decision and assign owner
  N->>N: Publish approved revision
```

## 📊 ④ Selection matrix

| Dimension | Azure Live Interpreter | Gemini 4 Live Translate | Explicit STT→translation→TTS |
| --- | --- | --- | --- |
| First-audio latency | Unmeasured; region/language evaluation needed | Published description, unmeasured here | Unmeasured; stages can be instrumented |
| Voice naturalness | Prebuilt/approved personal voice; blind review | Instant replication or preset voice; consent/review | Depends on selected TTS |
| Script control | Separate spoken translation from stable evidence | Dedicated translation, not tool execution | Reviewable text; not a guarantee of correct translation |
| Tool experience | Independent minutes/business service | Function calling explicitly unsupported | Separate business agent and authorization |
| Cost | Quote selected resource/features | Actual input/output audio tokens | Source STT + target translation/TTS + distribution |
| Operations | Region, language, resource and access checks | Session lifecycle and target fan-out | More components, clearer evidence and fault ownership |

LiveKit's Gemini model list is not identical to Google's native API range.[5] Framework support for Gemini Live does not prove support for the dedicated Translate model. Pin model ID, API and SDK/plugin version before testing.

## 🧪 ⑤ 10,000-minute cost, concurrency and 7-card evidence

Google publishes $3.50/million input audio tokens, $21/million output tokens and 25 audio tokens/second.[3] For a **synthetic** workload of 10,000 source audio minutes, three independent target sessions and 10,000 output audio minutes per target:

`Input = 10,000×60×25×3/1,000,000×3.50 = $157.50`;  
`Output = 10,000×60×25×3/1,000,000×21 = $945.00`; **$1,102.50 audio-model charges only**.

Repeated source billing and equal source/output durations are workload assumptions. Actual translation duration varies. Distribution, transcription, minutes, storage, tax and review are excluded, not zero. Azure/cascade rates remain unquoted: calculate actual input minutes and target translation/synthesis units using the selected contract.

Twenty simultaneous meetings with three independent target sessions require **60 translation sessions (synthetic)**, not twenty. Source transcription and minutes are additional services. Listener count affects media connections/bandwidth, not necessarily duplicated generation. This is demand, not approved quota or measured capacity.

[Sealed workload and deck data](../experiments/voice-application-selection/interpretation.report.json) · [English 7-card deck](../site/interpretation-selection-cards.html) · [中文](../site/interpretation-selection-cards.zh-CN.html). The deck contains pending acceptance cases and synthetic parallel/serial budgets, not model benchmark results. Missing robustness/quality values remain pending.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Verify language, region, model ID, API and plugin compatibility.
- [ ] Approve recording, captions, replication, third-party processing and retention/deletion consent.
- [ ] Separate provisional captions from stable source; track corrections to amounts/negations.
- [ ] Keep business tools outside translation; minutes require source references and approval.
- [ ] Evaluate names, numbers, terminology, overlap and accents separately.
- [ ] Measure audible translation and lag, not only token latency.
- [ ] Test session limits, reconnects, language switches and resubscription without duplicate playback.
- [ ] Validate per-language generation and per-listener delivery; do not assume shared billing.
- [ ] Separate input/output audio minutes, caption characters, minutes tokens and media connections.
- [ ] Never invent owners, approval status or commitments in pending action items.

### Official sources

1. [Azure Live Interpreter guide](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-use-live-interpreter).
2. [Azure Speech translation overview](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation).
3. [Gemini 4 Live Translate capabilities/pricing](https://aistudio.google.com/docs/models/gemini-4-live-translate).
4. [Gemini Live translation](https://aistudio.google.com/docs/live-api/live-translate).
5. [LiveKit Gemini models/plugin](https://docs.livekit.io/agents/models/realtime/gemini/).

> All checked 2026-12-20. High confidence in cited unit prices/capabilities; customer performance and capacity are unmeasured. Recheck Azure pricing, regions and the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) before procurement.
