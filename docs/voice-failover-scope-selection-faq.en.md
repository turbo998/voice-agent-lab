# Enterprise voice continuity: TTS fallback, realtime model swaps and business recovery are different scopes

> [中文](voice-failover-scope-selection-faq.md) | **English** · Checked 2026-12-24. Enterprise support/internal assistants. States and budgets are **synthetic**; no real faults, provider switches, calls, probes or business retries.

## 📌 ① Executive selection summary

**Name the layer before promising seamless recovery.** A backup TTS provider covers part of speech output; loading chat context does not establish lossless audio, identical voices or authorized tool replay.

| Mechanism | Checked scope | Does not establish |
| --- | --- | --- |
| LiveKit Inference fallback | Service-side STT/TTS, Python/Node clients | Plugin-equivalent partial-output/billing behavior |
| Plugin adapters | Agent-process STT/LLM/TTS in Python/Node | Unrestricted restart after text/tools/audio streamed |
| Realtime adapter | **Python; excludes full-duplex models** | Same mechanism in Node or every Gemini/GPT-Live API |
| Retell TTS fallback | Applicable TTS voice/provider layer | LLM, knowledge, carrier or entire platform migration |

This covers **component/model responsibility**, not carrier/network internals. [Business continuation](voice-cross-channel-continuation-selection-faq.en.md), [processing scope](enterprise-voice-processing-boundary-selection-faq.en.md) and [brand rights](enterprise-brand-voice-qualification-selection-faq.en.md) remain independent gates.

## 🎯 ② Customer and architect Q&A

### Q1: Does LiveKit provide one backup design for every native speech model?

No. Current docs distinguish Inference STT/TTS, plugin STT/LLM/TTS and a Python-only realtime adapter excluding full-duplex.[1] A provider plugin existing in Node does not establish this adapter's availability there.

Realtime also includes turn-based and full-duplex models. LiveKit classifies OpenAI Realtime as turn-based and GPT-Live/Gemini Live Duplex as full-duplex.[2] Record the **exact model, API, plugin and SDK**, not a universal “Gemini Live” category.

Supported realtime switching interrupts the agent, retains already-heard content in chat context, loads context into a new model and by default regenerates the interrupted reply. User audio arriving during switching is dropped.[1] That is not lossless audio or a promise users never repeat themselves. Recoverable errors follow different handling; cooldown is not a provider recovery SLA.

### Q2: Does backup TTS simply continue the second half of an interrupted sentence?

Not universally. LiveKit Inference can **replay the whole turn from its beginning** after partial audio, which cannot be recalled. Qualify backup voice, options and language separately. That service bills the turn once to the serving model, whose rate may differ.[1] **Do not generalize this billing contract to plugins, other clouds or every failed request.**

Plugin TTS defaults to no mid-utterance provider switch after audio starts; Python can warn/end early while Node reports a different error. Plugin LLMs also guard partial text/tool output.[1] This guide preserves defaults rather than promoting retry overrides as correctness guarantees.

Retell's TTS fallback covers voice providers, with different handling for platform versus custom/third-party voices.[3] That documentation does not qualify whole-agent, tool or carrier recovery. Similar voice descriptions do not establish brand rights or equivalent listening experience.

### Q3: Why reconcile tools if chat context transfers?

Chat context is not a transaction log. An original operation may have succeeded while its receipt remains pending. Read the original business outcome/current authority/draft; model reconnection or reply regeneration must not replay orders.

Prequalify backup language, processing scope, voice rights, tool contracts and capacity. SDK fallback does not automatically implement this planner's enterprise gates. Production must enforce them through approved configuration and supported interfaces, not silently permit unknown routes.

### Daily capability radar

The checked distinctions are **Python realtime/full-duplex eligibility and different Inference/plugin partial-output behavior**.[1][2] These are current documented capabilities, not claimed December 24 launches or measured recovery. Successful fallback may not emit a session error, so observe actual serving models, transitions and gaps.[1]

## 🧭 ③ Decision tree, architecture and sequence

![Fallback and application-control reference](../site/workflows/fallback-scope-architecture.svg)

[Official Azure artwork terms](../assets/vendor/azure-v25/NOTICE.txt). Application-control reference only—not a deployed system or media-network diagram.

```mermaid
flowchart TD
  A["Enterprise voice fault design"] --> B{"TTS, plugin model or realtime session?"}
  B -- TTS --> T["Check service/plugin partial-output differences"]
  B -- Plugin --> P["Check SDK, retries and partial text/tool guards"]
  B -- Realtime --> R["Check Python, turn-based models and compatible settings"]
  R --> D{"Full-duplex or unsupported runtime?"}
  D -- Yes --> H["Do not use this adapter; qualify another design/human exit"]
  D -- No --> Q["Prequalify language, scope, voice, tools and capacity"]
  T --> Q
  P --> Q
  Q --> E["Actual recovery tests; business/usage reconciliation"]
```

```mermaid
flowchart LR
  U["Customer / employee entry"] --> A["Agent orchestration and actual output state"]
  A --> P["Primary model"]
  A --> G["Prequalified backup list"]
  G --> F["Supported fallback mechanism"]
  A --> B["Original business operation/result"]
  P --> O["Serving model, gaps and usage evidence"]
  F --> O
  B --> O
```

```mermaid
sequenceDiagram
  participant U as User
  participant A as Agent application
  participant M as Model mechanism
  participant B as Business ledger
  M-->>A: Failure and partial-output state
  A->>A: Check exact mechanism and backup eligibility
  A->>B: Read original result for pending tools
  M-->>A: Supported fallback may replay speech or lose input
  A-->>U: Explain current state/clarify, no seamless claim
  A->>B: Reconcile, no automatic business-write replay
```

## 📊 ④ Cross-option matrix

| Dimension | Service-side TTS | Plugin cascade adapters | Turn-based realtime adapter |
| --- | --- | --- | --- |
| First speech/interruption/recovery | Unmeasured; partial speech can replay | Unmeasured; partial-output guards | Unmeasured; switching input-audio gap |
| Voice/naturalness | Independent backup listening/rights review | Qualify each TTS | Exact model/voice/context acceptance |
| Wording | Already-played audio cannot be recalled | No reckless restart after text/tools | Regeneration is not lossless continuation |
| Business | No transaction recovery | LLM adapter is not business idempotency | Context transfer does not authorize retries |
| Cost | Exact service billing contract | Actual failed/recovery/retry usage | Backup prices, reserve, tests and usage |
| Operations | Managed scope still needs gates/observation | More control and SDK/probe responsibility | Current Python/turn-based restrictions |

Ingress, identity, agent processes, knowledge, business services and human exits remain independent dependencies. Component fallback is not the whole service's availability SLA.

## 🧪 ⑤ Reserve planning per 10,000 billed minutes

**Every rate is hypothetical, not LiveKit/Retell pricing.** Primary 9,500 and backup 500 are explicitly declared billed scopes—not free failed/replayed audio assumptions.

| Component | Assumption | Amount |
| --- | --- | --- |
| Primary | 9,500×$0.08/minute | $760 |
| Backup | 500×$0.12/minute | $60 |
| Recovery probe allocation | 2,000 requests×$0.001 | $2 |
| Capacity/qualification reserve | Hypothetical fixed allocation | $600 |
| Operations | Hypothetical fixed allocation | $300 |
| Declared components | Unquoted scope excluded, not free | **$1,722** |

$0.001/probe is an internal planning allocation, not vendor synthesis pricing. LiveKit plugin probes can generate billable synthesis requests.[1] With 10,000 primary minutes, zero backup/probes and retained reserve/operations, the incident-free fixture still totals $1,700.

Actual full TCO, capacity, recovery latency and availability remain `null`. Unknown backup rates/final usage keep corresponding final totals null. Recovery, missing user input, repeated audio and business correctness at 1/10/40 concurrent calls are untested.

[Offline workbench](../site/workflows/fallback-scope.html) · [English 7-card](../site/workflows/fallback-scope-cards.html) · [中文](../site/workflows/fallback-scope-cards.zh-CN.html) · [Sealed data](../experiments/voice-application-selection/fallback-scope.report.json).

Reproduce: `node --test experiments/voice-application-selection/fallback-scope.test.mjs`; [generator](../experiments/voice-application-selection/fallback-scope-reports.mjs).

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Separate component, model-session and whole-service recovery scopes.
- [ ] Freeze exact model/API/SDK/runtime/mode.
- [ ] Never extend Python/turn-based support to Node/full-duplex.
- [ ] Test actual behavior after partial audio, text and tools.
- [ ] Preserve default guards; reply regeneration is not safe business retry.
- [ ] Prequalify backup language, data, voice, tools and capacity.
- [ ] Observe actual serving model/transitions, not just final errors.
- [ ] Reconcile original business operations and usage separately.
- [ ] Budget probes, failures, reserve, operations and unknowns.
- [ ] No seamless, recovery-time or availability claim without actual tests.

### Sources and limits

1. [LiveKit fallback mechanisms, SDKs, partial output and probes](https://docs.livekit.io/agents/logic/fallback-strategies/).
2. [LiveKit realtime types/features](https://docs.livekit.io/agents/models/realtime/).
3. [Retell TTS fallback scope](https://docs.retellai.com/build/tts-fallback).

> **Checked 2026-12-24.** Documented defaults/synthetic review are not actual interoperability, audio testing, contracts or production recovery evidence. AI-assisted research requires application, speech, identity, business, privacy, operations and procurement review.
