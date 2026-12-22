# Accessible enterprise voice: captions, typed input or an independent text workflow?

> [中文](enterprise-voice-caption-text-access-selection-faq.md) | **English** · Checked 2026-12-23. Customer-service tasks, not exercises intrinsically assessing pronunciation. Product facts are sourced; mode states and budgets are **synthetic**. User studies, assistive-technology trials and model calls: 0.

## 📌 ① Executive selection summary

**Captions are output; keyboard input is another capability. Independent text service cannot secretly require microphone or autoplay access.** Accept the complete support task, not just visible text.

| Need | Qualify | Does not establish |
| --- | --- | --- |
| Read the ongoing conversation | Caption/transcript output, revisions, synchronization and necessary speaker information | Partial text alone meets caption/legal requirements |
| Type requests | Exact SDK/API input capability and operable interface | Transcript display is a text-input widget |
| Complete service without microphone/speaking | Text startup and business workflow independent of audio | An audio-dependent widget starts independently |
| Confirmation/result evidence | Explicit user confirmation and business receipts | Automatic transcript is authorization/final business success |

Do not infer age, illness or disability from voice, or require diagnosis disclosure for text access. Offer user-selected modes; do not adopt acoustic diagnosis, automatic repeated-digit deletion or fixed VAD “prescriptions.”

## 🎯 ② Customer and architect Q&A

### Q1: Does a live transcript establish typed service and WCAG AA conformance?

No. Retell describes live transcription as separate monitoring, disabled by default; its text can revise and does not mark exact speaking boundaries.[5] That does not prove typed input support or whole-task/assistive-technology acceptance.

W3C 1.2.4 concerns live synchronized media and explains its scope for two-way web multimedia calls; the live definition also distinguishes fully computer-generated content.[1] **Do not certify or exempt all AI voice apps categorically.** Review actual content, interaction, contract and applicable standards/law. Other keyboard/status requirements and user needs do not disappear.

2.1.1 concerns keyboard-interface operation; 4.1.3 concerns programmatically perceivable status changes without taking focus.[2][3] A text box, automated scan or this fixture's unit tests are not overall conformance evidence.

### Q2: Why does a “realtime/streaming” interface wait until the user finishes?

A connection does not guarantee interim model text. Under **Voice Live's standalone transcription surface**, `mai-transcribe-2` and `azure-speech` emit after audio submission, while specified paths such as `mai-transcribe-2-streaming` (preview) and `azure-llm-speech-streaming` offer particular intermediate outputs with distinct features/regions.[4]

Standalone transcription can run without a chat model/agent. It bills the selected transcription model's input audio without additional chat/agent/TTS charges; **transcription itself is not thereby free**.[4] Do not transplant native Speech SDK features to Voice Live wrappers or conversational transcription.

Interim/final text, timing, speaker indications and meaningful nonspeech information differ. A delta field is not complete-caption, accuracy or synchronization evidence. Measure first-caption text, final revision and first audio separately.

### Q3: Does selecting text immediately stop voice charges?

No. Interface selection, local capture, playback and server billing-session closure are different events. Silence on a retained session need not stop billing. Use reconciled final usage, not the text button, to claim reduced voice minutes.

Independent text should preserve approved business context/authority rather than blindly reuse media connections or infer consent from transcripts. Let users correct and confirm explicit drafts for important data; separate business receipts from display captions. See [cross-channel continuation](voice-cross-channel-continuation-selection-faq.en.md).

### Capability radar

Current Voice Live standalone transcription offers a non-chat/agent route with model-specific interim text.[4] LiveKit Session likewise distinguishes messages/text sending from media.[6] These are checked capability boundaries, not launch announcements or completed accessibility studies.

## 🧭 ③ Decision tree, architecture and sequence

```mermaid
flowchart TD
  A["User chooses support mode"] --> T{"Independent text?"}
  T -- Yes --> K["Qualify full keyboard workflow without microphone/playback"]
  T -- No --> V["Qualify capture, playback and operable controls"]
  V --> C{"Interim captions needed?"}
  C -- Yes --> M["Exact model/API supplies required healthy interim text"]
  C -- No --> F["Qualify requested turn-final/other output"]
  M --> Q{"Current path qualified?"}
  F --> Q
  Q -- No --> O["Offer independent text choice or accessible human help"]
  Q -- Yes --> B["Continue approved task; confirm before business action"]
  K --> B
```

```mermaid
flowchart LR
  U["User choice / keyboard"] --> V["Voice capture/playback"]
  U --> T["Independent text input/response"]
  V --> C["Conversation transcript or qualified standalone ASR"]
  C --> D["Caption display: interim, final, revisions"]
  V --> G["Business gateway: current context and authority"]
  T --> G
  D --> R["User-correctable/confirmed draft"]
  R --> G
  G --> B["Business API outcome"]
  B --> O["Accessible status/result presentation"]
  V --> L["Separate session usage/closure receipts"]
```

```mermaid
sequenceDiagram
  participant U as User
  participant I as Accessible interface
  participant T as Independent text service
  participant B as Business gateway
  participant V as Voice session
  U->>I: Choose text without microphone
  I->>T: Start qualified text path without prior audio permission
  T->>B: Continue approved context and explicit input
  B-->>I: Draft/result and perceivable status without stealing focus
  I->>V: Separately stop/close previous voice session if any
  V-->>B: Final usage or unknown
  B-->>B: Unknown usage is not saved free minutes
```

Rectangles describe responsibilities, not product icons. Make changes understandable/user-controlled; do not silently replace required captions with unusable audio-only service.

## 📊 ④ Cross-option matrix

| Dimension | Voice plus conversation transcript | Voice plus standalone captions/ASR | Independent text workflow |
| --- | --- | --- | --- |
| First audio/caption latency | Unmeasured; transcript need not mark exact speaking boundaries | Unmeasured; qualify interim/final and timing | Measure complete text tasks, not first audio |
| Naturalness/readability | Speech model plus clear revisions | ASR does not automatically improve speech/conformance | Readable, correctable keyboard/assistive workflow |
| Wording/confirmation | Transcript is not authority | Captions are not business confirmation | Explicit input and backend outcomes separate |
| Tools | Exact conversation SDK/API | Transcription alone is not chat/tool operation | Explicit text backend, authority and continuity |
| Cost | Verify included/separate transcript terms | Selected model's audio charge | Text operation; old voice charges do not vanish |
| Operations | Observation, revisions and failure state | Extra caption service, timing and data path | Truly independent input/response/business state |
| Fit | Qualified text assistance for voice users | Specialized transcription with accepted integration | Users completing tasks without voice |

No health inference for automatic routing. Conversation, captions and business records need distinct purpose/access/retention/deletion policies; caption display is not default full-text archiving.

## 🧪 ⑤ Per 10,000 minutes: meter modes, not buttons

**All rates are hypothetical, not Azure, Retell or LiveKit pricing.** Voice $0.10/minute, separately billed captions $0.01/minute, text $0.002/turn, common operations $200 and enabled-text operation $50. An actually included caption feature can use explicit zero incremental rate after verification; unknown is not zero.

| Synthetic case | Voice minutes | Caption minutes | Text turns | Declared plan |
| --- | --- | --- | --- | --- |
| Voice plus separately metered captions | 10,000 | 10,000 | 0 | **$1,300** |
| Some choose text, voice billing retained | 10,000 | 8,000 | 2,000 | **$1,334** |
| Server confirms lower voice usage | 8,000 | 8,000 | 2,000 | **$1,134** |
| Final voice usage unconfirmed | Settled portion only | Known scope | Known scope | Final plan `null` |

2,000 text turns are an independent workload, not converted from 2,000 voice minutes. The $200 difference comes from explicitly lower billed voice time, not caption/mute buttons. Actual contract TCO, caption accuracy and real user completion stay `null`.

First-caption, final-revision, first-audio and complete-task latency at 1/10/40 sessions are unmeasured; no assistive-technology/user study. The planner tests modality conditions and billing counterexamples, **not WCAG certification or deployability of a provider combination**.

[English 7-card](../site/caption-access-selection-cards.html) · [中文](../site/caption-access-selection-cards.zh-CN.html) · [Archived synthetic states/budgets](../experiments/voice-application-selection/caption-access.report.json).

Reproduce: `node --test experiments/voice-application-selection/caption-access.test.mjs`; regenerate: `node experiments/voice-application-selection/caption-access-reports.mjs`.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Define business tasks/standard scope, no blanket AI-voice certification or exemption.
- [ ] Offer user-controlled modes without medical/disability disclosure.
- [ ] Test caption output, typed input and independent text business paths separately.
- [ ] Complete text tasks despite microphone denial/autoplay blocking.
- [ ] Qualify exact interim/final/revision/timing/speaker capabilities.
- [ ] Test keyboard, focus, status, readability and assistive-technology workflows.
- [ ] Separate partial/final text, explicit confirmation and successful business receipts.
- [ ] Disclose caption failure and offer choice, not silent unusable fallback.
- [ ] Stop/reconcile capture, playback, cloud sessions and billing separately.
- [ ] No unsupported accuracy, completion, legal or conformance claims.

### Sources, freshness and limitations

1. [W3C: 1.2.4 Live Captions scope/definitions](https://www.w3.org/WAI/WCAG22/Understanding/captions-live.html).
2. [W3C: 2.1.1 Keyboard](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html).
3. [W3C: 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html).
4. [Microsoft: Voice Live standalone transcription, interim text and billing scope](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-voice-live-realtime-transcription).
5. [Retell Web Call transcript/media/input boundaries](https://docs.retellai.com/deploy/web-call).
6. [LiveKit Session media, messages and text sending](https://docs.livekit.io/frontends/build/sessions/).

> **Medium confidence in documented boundaries; actual accessibility unverified.** Checked 2026-12-23, not legal advice or a WCAG conformance statement. Verify actual Azure pricing, regions and preview terms through the [official calculator](https://azure.microsoft.com/pricing/calculator/) and current documentation. All example rates are hypothetical. AI-assisted research requires business, accessibility, UX, platform, privacy and procurement review.
