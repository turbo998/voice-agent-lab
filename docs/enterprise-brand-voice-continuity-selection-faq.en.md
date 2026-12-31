# Enterprise brand voice FAQ: continuity across native speech, TTS and self-hosted paths

> [中文](enterprise-brand-voice-continuity-selection-faq.md) | **English** · Verified 2026-12-31
> For live support, approved scripts, showroom avatars and multilingual channels. Official support/license evidence plus **synthetic** budgets and QA plans; no real voice was collected or cloned.

## 📌 ① Executive selection summary

**One brand identity does not make one voice ID portable across every model, API and platform.** Select the asset type—preset, prompt-generated or authorized recording-based voice—before selecting its execution paths.

| Requirement | First option | Qualification |
| --- | --- | --- |
| Fast launch without replicating a person | Preset or compliant prompt-generated voice | No implied exclusivity or cross-API portability |
| Consistency across native dialogue and separate TTS | An asset explicitly supported by both APIs | Listening tests per model, locale and channel |
| Approved wording, markup or recordings | Separate TTS/player | Naturalness is not a content-release gate |
| Self-hosting and long-term scale | Review exact CosyVoice/Fish versions and weights | Code, weights, human rights and operations separately |

Do not trade required brand eligibility for “full duplex,” or promise equal latency and control merely because two voices sound similar.

## 🎯 ② Questions customers and architects should ask

### Q1: Can a voice designed in Live also read approved text through TTS?

**Creation type matters.** Current OpenAI documentation distinguishes:[1]

- **Prompt-generated voices:** GPT-Live only, not Text to Speech, Realtime or audio Chat Completions. Free creation is not free usage, and uniqueness is not guaranteed.
- **Recording-based voices:** Multiple audio APIs are documented, but creation is restricted to eligible customers and requires matching consent/reference recordings. Prompt-to-voice availability does not grant recording-based access.

The current LiveKit GPT-Live plugin also does not support a text-only GPT-Live response with separate TTS.[2] Asset/API compatibility and a framework's seamless in-session switching are different claims.

**Overnight release update:** [LiveKit 1.9.8](https://github.com/livekit/agents/releases/tag/livekit-agents%401.9.8), published at 03:42 BJT on 2027-01-01, says hosted OpenAI TTS defaults to a Realtime path that may rephrase, Azure/custom TTS retain HTTP defaults, and the ElevenLabs default voice changes. A “TTS component” label is not a verbatim-playback guarantee. Pin and qualify the exact path and voice; do not generalize to all platforms. No upgrade or listening test was performed here.

### Q2: Does a signed talent agreement let an administrator clone the voice on every platform?

No. Rights, platform verification and account eligibility are separate.

Azure professional voice requires approved access, eligible training language/region, written permission and recorded talent consent.[3][4] ElevenLabs Professional Voice Cloning currently permits cloning only your own voice. Another person must create and verify their voice through the supported process and then share it where supported; an administrator cannot substitute for that verification.[5]

Google replication supports specified TTS models and Tier 3 Gemini Live 1/4 Live projects, but not Gemini Live Duplex 1.[6] Verification on one platform does not satisfy another platform's access or consent requirements.

### Q3: Does self-hosting remove the restrictions and make one voice cheap everywhere?

It changes operational ownership, not rights boundaries. At the pinned revisions, CosyVoice's repository LICENSE is Apache-2.0, while Fish Speech uses the **Fish Audio Community License** with commercial thresholds, Hosted Service and attribution conditions—not a generic Apache/MIT grant.[7][8] Review exact weights, datasets, dependencies and deployment shape separately. This is not legal advice.

Include GPU residency/headroom, scaling, loading, asset access, upgrades, regression and incident response. A demo proves neither real concurrency nor cross-language consistency or production support.

Also separate voice creation from synthesis data controls. OpenAI says voice creation is incompatible with ZDR while eligible GPT-Live generation can use ZDR.[1] Google's persistent voice IDs and client-managed voice keys have different storage/expiry semantics.[6] “Sessions are not stored” does not describe asset creation, caches or already distributed recordings.

## 🧭 ③ Decision, architecture and sequence

[Offline asset/budget workbench](../site/service-design/voice-continuity-workbench.html) · [Official-icon Azure reference SVG](../site/service-design/voice-continuity-architecture.svg). No human voice is uploaded; the Azure option does not depict other vendors' implementation.

```mermaid
flowchart TD
  A["Enterprise brand voice"] --> B{"Must replicate a real person?"}
  B -- No --> C["Preset or prompted asset; verify APIs and exclusivity"]
  B -- Yes --> D["Rights plus platform verification and eligibility"]
  C --> E{"Asset type supported on both Live and TTS paths?"}
  D --> E
  E -- No --> F["Choose another asset or an explicit split-path brand policy"]
  E -- Yes --> G["Qualify model, locale and channel"]
  F --> G
  G --> H["Approved release, cache scope and retirement"]
```

```mermaid
flowchart LR
  subgraph Control["Control plane"]
    R["Rights, talent consent and platform eligibility"]
    V["Asset version / model / locale / channel directory"]
    Q["Listening, terminology, content and release approval"]
    X["Retirement, provider actions and cache receipts"]
  end
  R --> V
  V --> Q
  Q --> N["Native realtime path"]
  Q --> T["Separate TTS / approved recording"]
  Q --> S["Licensed self-hosted path"]
  N --> U["Audible customer output"]
  T --> U
  S --> U
  X -.constrains new use and replay.-> V
```

Boxes represent responsibilities, not substitute vendor icons. Avatar video is an additional output layer; a TTS voice does not grant avatar or likeness rights.

```mermaid
sequenceDiagram
  participant B as Brand owner
  participant A as Architecture and procurement
  participant V as Voice platform
  participant Q as Listening and release
  B->>A: Languages, channels and brand requirements
  A->>V: Verify asset type, APIs, rights and eligibility
  V-->>A: Supported scope and outstanding conditions
  A->>Q: Exact model/voice/locale/channel matrix
  Q->>Q: Test numbers, names, terminology and complete wording
  Q-->>B: Measured evidence or explicit gaps
  B-->>A: Approve bounded scope
  A->>A: Bind asset/content versions and retirement owner
```

## 📊 ④ Platform and route matrix

| Dimension | Azure professional voice | OpenAI custom voices | ElevenLabs PVC | Gemini replication / self-hosting |
| --- | --- | --- | --- | --- |
| First audio/useful answer | Unmeasured on actual endpoint | Test Live and TTS separately | Test exact model/stream | Test model/API/GPU separately |
| Naturalness | Target-language recordings | Creation type and model pair | Source material, language and model | Live and Duplex differ; self-hosting needs listening |
| Wording control | Approved text/markup gate | Prompt voices are not universal TTS | Clone fidelity is not content control | Native and playback paths separately |
| Tools | Upper business agent owns tools | Voice does not change authorization | Same | Self-hosting does not supply a workflow |
| Cost/minute | Preparation, training, hosting, synthesis | Actual session/API meters and eligibility | Exact package/generation charges | Model meters or GPU/operations/licenses |
| Operations | Access, training and asset lifecycle | Asset type, API and data controls | Verification, sharing and versions | Tier/storage or complete self-hosted operations |

Unmeasured does not mean a tied zero score. Decide explicitly whether fallback may use another voice; do not silently substitute a different speaker when the approved asset is unavailable.

## 🧪 ⑤ Cost per 10,000 minutes, QA matrix and seven cards

**All prices are assumptions, not supplier profiles.** Monthly customer connection time is 10,000 minutes, with 35% assistant speech: 3,500 output minutes. The native profile uses USD0.05/connected minute plus USD0.02/connected minute for other components; cascade uses USD0.08/output minute plus USD0.03/connected minute.

Each path has three locales × two channels = six QA cells, twelve scripts/cell and three planned generations/script: 216 clips. At twelve output seconds/clip, QA audio is 43.2 minutes. Twenty review seconds/clip gives 72 labor minutes at USD1.50/minute: USD108. Both paths together plan 432 clips; **none was generated**.

Native QA assumes an additional sixty connected minutes; cascade QA meters 43.2 output minutes. Preparation is USD800/native and USD1,200/cascade; cascade hosting USD100/period. Each period repeats the same QA plan.

| Synthetic USD budget | Native duration profile | Controlled cascade profile |
| --- | ---: | ---: |
| Customer + QA voice meter | 503.00 | 283.46 |
| Other customer components | 200.00 | 300.00 |
| QA labor | 108.00 | 108.00 |
| Period hosting | 0.00, assumed | 100.00 |
| Initial preparation | 800.00 | 1,200.00 |
| First period total | **1,611.00** | **1,991.46** |
| Subsequent period, same load/QA | **811.00** | **791.46** |

At speech duty 20%→35%→60%, cascade recurring cost becomes USD671.46→791.46→991.46; native remains USD811 because connected duration is fixed. **Output minutes are not connected customer minutes.** This sensitivity proves neither equal naturalness nor eligibility. Quote actual rights, training, telephony, avatar video and omitted items separately.

[Model](../experiments/voice-service-design/voice-continuity.mjs) reuses [brandBudget](../experiments/enterprise-voice-workflows/brand.mjs). [Sealed JSON](../experiments/voice-service-design/voice-continuity.en.report.json) · [English seven cards](../site/service-design/voice-continuity-cards.html) · [中文卡片](../site/service-design/voice-continuity-cards.zh-CN.html). No fabricated similarity, MOS, probability or latency bars.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Separate preset, prompted and recording-based assets.
- [ ] Do not collect a person's voice when replication is unnecessary.
- [ ] Complete talent verification, written rights and platform access independently.
- [ ] Record asset type/version, exact model and supported API.
- [ ] Use an explicit split-path policy when portability is absent.
- [ ] Listen by language/channel for numbers, terminology, names and complete wording.
- [ ] Approve content and voice quality separately.
- [ ] Review code, weights, hosted-service conditions and talent rights with legal.
- [ ] Separate creation, generation, storage, cache and distributed-output duties.
- [ ] Keep connected time, output audio, QA audio and review labor distinct.

### Sources, freshness and daily capability watch

1. [OpenAI custom voice types, APIs and data controls](https://developers.openai.com/api/docs/guides/custom-voices.md).
2. [LiveKit GPT-Live plugin boundaries](https://docs.livekit.io/agents/models/realtime/gpt-live/).
3. [Azure professional voice eligibility](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/professional-voice-create-project).
4. [Azure talent consent](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/professional-voice-create-consent).
5. [ElevenLabs Professional Voice Cloning](https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/professional-voice-cloning).
6. [Google replication, tiers and storage](https://aistudio.google.com/docs/voice-replication).
7. [Pinned CosyVoice LICENSE](https://github.com/FunAudioLLM/CosyVoice/blob/06becc8476ae40d1cb9afe8143e7311e650a301c/LICENSE).
8. [Pinned Fish Speech LICENSE](https://github.com/fishaudio/fish-speech/blob/0f8a12e8a651062fdee9c33a894bdccd3a8513f1/LICENSE).

**Capability watch:** OpenAI distinguishes prompted from recording-based assets; Google distinguishes Live 1 replication from Duplex support. These broaden design choices without establishing cross-API portability, a release today or locally verified quality.

> **Verified 2026-12-31.** High confidence in documented support and license texts; legal interpretation requires counsel, and actual quality, latency, prices and account eligibility remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and vendor terms. AI-assisted; human review required.
