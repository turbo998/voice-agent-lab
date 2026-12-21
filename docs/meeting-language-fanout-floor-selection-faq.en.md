# Meeting interpretation: generate by language, deliver by listener, and give humans the translation floor

> [中文](meeting-language-fanout-floor-selection-faq.md) | **English** · Checked 2026-12-22. No real meeting/audio calls; workloads synthetic. Accuracy, lag and capacity unmeasured.

## 📌 ① Executive decision

Translation demand depends on active sources/target languages, not listener count alone. Forty English listeners can hear original audio while thirty Chinese/twenty Spanish listeners use two planned target streams. This does not guarantee shared billing or redistribution rights.

Human takeover suppresses AI interpretation. Overlap needs an explicit source-track/floor/human policy. Reviewed minutes remain separate from live translation.

Azure standard multi-target rules are not universal Live Interpreter configuration; dedicated Gemini Translate has target-language sessions and no business tools; LiveKit autoSubscribe defaults to on.[1–3]

## 🎯 ② Customer and architect Q&A

### Q1: Do ninety participants require ninety translation models?

No. Plan by meeting/source/target and distribute permitted streams. Generation and delivery are different resources: two translations can still require ninety downlinks.

Never share private content across meetings. Map language aliases explicitly. Missing required languages pause or visibly downgrade service; partial service requires explicit policy.

### Q2: What happens when people overlap or an interpreter joins?

A trusted meeting controller chooses source/owner, not voice similarity. Critical meetings can use one floor; overlap keeps original audio and triggers separate tracks or human handling.

Human translation priority need not remove approved original audio/captions, but old AI output must stop. Default subscriptions can produce multiple simultaneous voices; test actual clients.

### Q3: Dedicated translation, Azure or custom cascade?

Evaluate dedicated services for less integration. STT→terminology translation→TTS offers inspectable text but more components.

Translation is not a business agent. Preserve source evidence for numbers/negation/names/decisions. Played audio cannot be recalled; issue corrections explicitly. Evaluate sustained lag and long sessions, not only initial audio.

## 🧭 ③ Decision and reference

![Official Azure meeting language-fanout reference](../site/workflows/meeting-architecture.svg)

Language media channels require a meeting/media implementation; Azure Speech does not automatically provide the entire conference workbench. [Icon terms](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  A["Participants choose language"] --> B{"Authorized meeting and active source?"}
  B -- No --> C["Original audio, clarify/separate/human"]
  B -- Yes --> H{"Human interpreter owns floor?"}
  H -- Yes --> I["Suppress AI interpretation"]
  H -- No --> L["Merge targets; original-language listeners hear source"]
  L --> V{"All required paths verified?"}
  V -- No --> P["Expose missing targets; partial only if explicit"]
  V -- Yes --> T["Generate per target, deliver by permission, meter separately"]
```

```mermaid
sequenceDiagram
  participant H as Meeting control
  participant T as Translation
  participant M as Media
  participant U as Listener
  H->>T: Authorized meeting/source/targets
  T->>M: Separate Chinese/Spanish audio
  U->>M: Select language; original audio separate
  H->>T: Human takeover
  T->>M: Stop old AI output
  M-->>U: Explicit human channel
  H->>H: Decisions require separate evidence/review
```

## 📊 ④ Selection matrix

| Dimension | Azure translation/Live Interpreter | Dedicated Gemini Translate | Custom cascade + media |
| --- | --- | --- | --- |
| Ingress/targets | Verify exact resource/features | Actual target/session boundaries | Own sources/targets/subscriptions |
| Timing/naturalness | Unmeasured initial/lag/correction | Unmeasured customer path | Unmeasured per-stage/media |
| Text control | Feature-specific | Continuous translator, not business agent | Terminology and human checkpoints |
| Tools/minutes | Independent authority/review | No business tools | Media does not approve actions |
| Observability | Source/target/audio/characters/revisions | Target/direction tokens/lifecycle | Capture/generation/delivery |
| Cost | Targets/characters/synthesis/media | Input/output per target plus delivery/people | Models/GPU/operations/media/review |
| Operations | Less integration, meeting control remains | Session duration/recovery/targets | Maximum responsibility/control |

Azure's illustrative documentation prices are not current customer quotes.[1]

## 🧪 ⑤ 10,000-source-minute budget and capacity

Google publishes $3.50/million audio input tokens, $21/million output and 25 tokens/second.[4] **Synthetic** 10,000 source minutes, two independent targets and equal output duration:

`2×10,000×60×25/1,000,000×(3.50+21)=$735`.

Ninety listeners with one audio subscription each give 900,000 listener-minutes. Assumed media $0.001/min = $900; forty interpreter hours at $40 = $1,600; fixed $300: **$3,535**. Media/people/fixed and equal durations are assumptions. Taxes/minutes/recording/extra characters/search/licenses remain separate.

Twenty meetings × two targets = forty target sessions, not approved quota. Ninety listeners are not ninety model sessions. Multiple subscriptions, bidirectionality and overlapping sources alter actual demand.

**Synthetic budget:** source selection 200ms, translation/synthesis 700ms, delivery/playback 150ms = 1,050ms sequential, not measured P95 or sustained lag.

[Planner](../experiments/enterprise-voice-workflows/meeting.mjs) and [workbench](../site/workflows/meeting.html) test target deduplication, original listeners, overlap, human priority and explicit partial service—not translation/media performance.

[English 7-card synthetic evidence](../site/workflows/meeting-cards.html) · [中文](../site/workflows/meeting-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Define meeting/source/translation ownership and human priority.
- [ ] Validate original-language bypass and shared target topology.
- [ ] Confirm redistribution rights and actual billing.
- [ ] Map aliases; expose missing required languages.
- [ ] Test overlap/takeover/obsolete audio.
- [ ] Control autoSubscribe and actual simultaneous playback.
- [ ] Trace revisions and review critical entities/decisions.
- [ ] Test limits/reconnect/late join without duplicate playback.
- [ ] Separate translation/listener/recording/minutes/human costs.
- [ ] Measure customer language/noise/accent/load before SLAs.

### Sources

1. [Azure multi-target scope](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-translation).
2. [Gemini translation configuration](https://aistudio.google.com/docs/live-api/live-translate).
3. [LiveKit subscription defaults](https://docs.livekit.io/transport/media/subscribe/).
4. [Gemini translation prices](https://aistudio.google.com/docs/models/gemini-4-live-translate).

> Checked 2026-12-22. Public scope/prices are sourced; customer quality, timing, full costs and allocations unverified. Confirm Azure [pricing](https://azure.microsoft.com/pricing/calculator/) and feature terms.
