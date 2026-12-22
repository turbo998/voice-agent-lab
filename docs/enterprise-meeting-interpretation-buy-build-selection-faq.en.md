# Enterprise meeting interpretation: Teams, Azure Speech or a custom real-time service?

> [中文](enterprise-meeting-interpretation-buy-build-selection-faq.md) | **English** · Checked 2026-12-22. No historical savings, translation-error or speaker-accuracy claims are inherited without current evidence. All budgets are **synthetic**.

## 📌 ① Executive selection summary

**A meeting product, speech API and general real-time model occupy different purchasing layers.** Evaluate built-in Interpreter first when Teams, language and client requirements fit. A custom service needs requirements such as an owned meeting app, event headsets or cross-platform delivery.

| Route | Best initial fit | Do not assume it includes |
| --- | --- | --- |
| Teams simultaneous interpretation | Supported Teams meetings/VoIP and personal listening | A pooled allowance, PSTN, events or an embeddable arbitrary-app API |
| Teams consecutive interpretation | Shared bilingual turn-taking in small groups | Simultaneous interpretation's 20-hour allowance or billing |
| Azure Speech translation / separate STT+translation+TTS | Owned UI, language distribution, terminology and review workflows | A Teams joining bot, meeting seats, playback clients or a complete meeting product |
| Native real-time APIs such as Gemini Live | Owned interactive speech/multimodal experiences | An approved meeting bot, fixed interpreter behavior or participant-wide authorization |
| Specialist interpreters or human/AI collaboration | High-consequence negotiation or financial material | Zero errors; terminology preparation, review and accountability still matter |

Product boundaries are sourced in [1]–[3]. Fit recommendations are architectural judgments, not model-quality rankings.

## 🎯 ② Customer and architect Q&A

### Q1: Why build if Teams already has Interpreter?

The integrated feature reduces meeting integration work, not every language, endpoint or event constraint. Current management documentation lists nine simultaneous-interpretation languages and distinguishes supported meetings, VoIP, clients and Windows Rooms from unsupported PSTN, Teams events and Android Rooms.[1]

The same page describes **consecutive interpretation** separately: meetings rather than calls; enabled by the organizer on desktop; two shared languages; at most 50 participants, ideally 10–15.[1] That is not the same experience as continuously selecting a private interpreted audio track. Validate eligibility before comparing model token prices.

### Q2: Do 80 licenses with 96,000 included minutes cover 80,000 listener-minutes?

Do not silently turn a per-user allowance into a shared pool. The simultaneous-interpretation documentation lists license prerequisites and 20 hours per user per month. Access beyond included hours is subject to available capacity, not a promise of unlimited metered continuation.[1]

In the synthetic example, usage is `1,800, 200, and 1,000 minutes for each of the other 78 users`: 80,000 total. Even below 96,000 aggregate minutes, the first user exceeds 1,200 minutes by **600**. Extra access and pricing remain unresolved, so complete TCO is `null`, not an invented overage fee.

**Consecutive interpretation consumes Copilot Credits separately**, billed through the eligible organizer's applicable policy and subject to distinct prerequisites.[1] Do not offset it using simultaneous interpretation hours. Procurement should confirm current product naming, licensing, spending policy, organizer and guest conditions.

### Q3: Is building just sending audio to a model and playing translated speech?

That is only the speech-processing path. The enterprise still owns authorized media acquisition, participant notice, language subscriptions, echo isolation, moderator controls, source/translation correlation, failure fallback, permissions and review.

Azure Speech distinguishes standard real-time translation from Live Interpreter. The latter supports unspecified input language and language switching; personal voice requires access approval.[2] Gemini Live model/API combinations also have different interaction and capability boundaries.[3] None establishes permission or support for joining arbitrary meetings.

Allow correction of amounts, negation and decisions before producing source-linked draft minutes. Updating text cannot retract already-played mistranslation; important corrections should be spoken explicitly. Translation, meeting facts, speaker identity and action approval are separate records. Fluent speech must not automatically become a CRM commitment.

### Capability radar

The practical 2026-12-22 finding is to **separate Teams simultaneous and consecutive interpretation experience, eligibility, allowances and billing**, and distinguish Azure standard translation from Live Interpreter.[1][2] This is a verification date, not a launch announcement. No unsupported historical prices or accuracy claims are carried forward.

## 🧭 ③ Decision tree, reference architectures and interaction sequence

```mermaid
flowchart TD
  A["Enterprise multilingual meetings"] --> B{"Entirely within supported Teams scope?"}
  B -- Yes --> C{"Personal continuous listening or group bilingual turns?"}
  C -- Personal --> D["Check simultaneous languages, clients, per-user license and usage"]
  C -- Group --> E["Check consecutive organizer eligibility, Credits and participant count"]
  B -- No --> F["Custom service: authorized media ingress and governance first"]
  F --> G{"Must intermediate text be reviewable?"}
  G -- Yes --> H["Separate STT, translation, TTS and review"]
  G -- No --> I["Evaluate Live Interpreter / native real-time APIs"]
  D --> J["Same business corpus; retain humans for high-consequence material"]
  E --> J
  H --> J
  I --> J
```

```mermaid
flowchart LR
  subgraph BUY["Buy the meeting experience"]
    T["Supported Teams client"] --> P["Teams meeting and Interpreter"]
    P --> L["Personal listening / shared consecutive mode"]
    P --> A["Admin policies, licensing and usage"]
  end
  subgraph BUILD["Build a cross-channel service"]
    M["Authorized media source"] --> O["Sessions, notice and moderator controls"]
    O --> S["Speech translation / separate cascade / native model"]
    S --> F["Target-language tracks"]
    F --> D["Listener subscriptions and playback"]
    O --> R["Source references, translation revisions and draft minutes"]
    R --> H["Human review before publication"]
  end
```

```mermaid
sequenceDiagram
  participant U as Speaker
  participant S as Translation service
  participant L as Listener
  participant N as Minutes system
  participant H as Moderator and reviewer
  U->>S: Statement, amount or negative condition
  S-->>L: Current audio identified as AI interpretation
  S->>N: Source segment and translation revision
  U->>S: Clarification or correction
  S-->>L: Explicit correction where needed
  N->>H: Source-linked draft minutes
  H-->>N: Approve or revise
  Note over N,H: Interpreted speech is not approved minutes; a speaker label is not authorization
```

Rectangles describe application boundaries and do not impersonate vendor icons.

## 📊 ④ Cross-option matrix

| Dimension | Teams Interpreter | Custom Speech/cascade | Custom native real-time speech |
| --- | --- | --- | --- |
| First audio / interpretation lag | Unmeasured; test listening and correction experience | Unmeasured; test first translation, complete meaning and revisions | Unmeasured; model first audio is not useful translation |
| Naturalness and voice | Mode, settings, client and supported language dependent | Exact TTS/voice eligibility dependent | Exact model, voice and language dependent |
| Script control | Meeting product configuration boundaries | Text review seams, not zero-error guarantees | Natural output still needs external controls |
| Tools and minutes | Verify required exports | Build correlation, citations and approval | Build them; translation cannot approve writes |
| Cost units | Simultaneous licenses/per-user usage; separate consecutive Credits | Audio, characters, synthesis, delivery, operations and review | Exact model units, session fan-out, delivery and review |
| Operations | Less media implementation, still policy and usage administration | More components and revision governance | Fewer components do not remove meeting governance |
| Fit | Supported Teams experience | Owned channels and review/distribution requirements | Owned multimodal interaction; interpreter behavior needs testing |

## 🧪 ⑤ TCO per 10,000 meeting minutes, capacity and seven cards

Common teaching workload: **10,000 meeting minutes, three target languages, 60% speech activity, 600 characters per active target-audio minute, 80,000 listener-minutes**. This produces 18,000 active target-audio minutes and 10,800,000 translated characters. One full-duration native session per target instead creates 30,000 session-minutes. Replace silence, output, character and token meters with actual contract definitions.

| Synthetic route | Components | Result |
| --- | --- | --- |
| Teams simultaneous | 80 seats×assumed incremental $40 +$200 operations | **$3,400 known subtotal**; unresolved 600-minute access/cost means **total null** |
| Teams consecutive | Current Credits consumption and quote unconfirmed | **null**; no borrowed simultaneous allowance |
| Separate cascade | STT $200 +translation $162 +TTS $216 +delivery $160 +operations $800 +review $500 | **$2,038** |
| Custom native | Assumed 30,000 session-minutes×$0.08 +delivery $160 +operations $600 +review $500 | **$3,660** |

**Every USD rate is hypothetical, not a Microsoft or Google quote.** Cascade assumptions: STT $0.02/source-minute, translation $15/million characters, TTS $20/million characters, delivery $0.002/listener-minute; review is 1,000 minutes×$0.50. This is a separate-component cascade, not bundled Azure translation with duplicate charges. Already-purchased licenses change incremental input, not the fact that the whole service has costs.

Capacity has separate `rooms×target-language sessions` and `rooms×listener distribution` dimensions. Ten rooms with three targets need 30 language sessions, not ten. Additional same-language listeners should reuse authorized outputs where supported rather than automatically spawning another model per listener. Verify sharing rights and actual service limits. Test 1/10/50 rooms, language switches, overlapping speech and fallback; these are planned tiers, not demonstrated capacity.

[中文7-Card](../site/meeting-procurement-selection-cards.zh-CN.html) · [English](../site/meeting-procurement-selection-cards.html) · [Archived evidence](../experiments/voice-application-selection/meeting-procurement.report.json). Synthetic selection cards omit unmeasured latency bars.

Reproduce: `node --test experiments/voice-application-selection/meeting-procurement.test.mjs`; regenerate: `node experiments/voice-application-selection/meeting-procurement-reports.mjs`.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Build an eligibility matrix for exact meeting/call/event form, languages and clients.
- [ ] Separate simultaneous/consecutive modes and organizer/listener/Rooms licensing.
- [ ] Check individual allowances; leave extra access and pricing unresolved until confirmed.
- [ ] Verify authorized media access, moderation and participant notice before building.
- [ ] Meter target-language generation and listener delivery separately.
- [ ] Use the same corpus for terms, names, amounts, negation and overlapping speech.
- [ ] Evaluate lag, semantic completeness and correction experience, not first audio alone.
- [ ] Preserve source, translation revisions, speaker labels and review separately.
- [ ] Keep specialist review for high-consequence material; independently approve minutes and CRM writes.
- [ ] Verify recording, translated-audio, caption and export behavior rather than assuming AI speech is recorded.

### Sources and freshness

1. [Teams Interpreter modes, licensing and client scope](https://learn.microsoft.com/en-us/microsoftteams/interpreter-agent-teams).
2. [Azure Speech translation and Live Interpreter](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation).
3. [Gemini Live API exact-model capability differences](https://aistudio.google.com/docs/live-api/capabilities).

> **Verified 2026-12-22. High confidence in documented boundaries; customer eligibility, pricing, production quality and latency remain unverified.** Check the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and contracts before commitments. AI-assisted research requires meeting-platform, procurement, governance and language-expert review.
