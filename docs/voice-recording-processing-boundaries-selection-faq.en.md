# Voice recording and processing: a redaction switch is not a lifecycle design

> [中文](voice-recording-processing-boundaries-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted architecture/privacy planning, not legal advice or certification. No customer data; capacities/costs are synthetic.

## 📌 ① Executive selection summary

**Manage live processing, recordings, transcripts/indexes, tool logs and deletion evidence separately.** No-training, EU project storage and redaction are different claims. Map every copy's purpose, processor, region, access and lifecycle.

LiveKit redaction covers its stored session data, not app history, Egress or custom exports; it is off by default and best effort.[1] Project data region differs from deployment/media ingress.[2] Azure Voice Live STT/TTS/LLM scopes also require separate review.[3] Fully self-hosted deployments do not inherit managed observability/redaction.

## 🎯 ② Customer and architect Q&A

### Q1: Does enabling PII redaction justify recording everything?

No. Establish necessity, consent/applicable basis and retention first. Raw audio, tool parameters, custom traces and indexes may still contain sensitive content. Cloud redaction does not mean live processing is PII-free or all copies are covered.

LiveKit runs redaction during post-session upload. If all detection models fail, enabled projects reject unredacted uploads with a retryable error.[1] Your own stores remain your responsibility. Recording failure cannot silently become compliance success.

### Q2: Does EU/datazone constrain every component?

Check each layer. LiveKit project data region is chosen at creation and immutable; agent deployment/media routing are separate.[2] Azure Voice Live processing may differ across recognition, synthesis and LLM inference.[3] Tools, monitoring and backups need independent review.

Azure Foundry describes DPA/training boundaries while optional stateful features create storage.[4] No foundation-model training does not mean no storage/processing. Do not extrapolate one service's terms to other providers or the business system.

### Q3: Is full self-hosting inherently cheaper or compliant?

It offers control and adds detection, storage, access, retention/deletion, recovery and audit duties. Managed LiveKit observability excludes fully self-hosted media; custom traces need content filtering.[1][5]

Coordinate approved deletion across audio, text, indexes, caches and backup policy, retaining minimized operation evidence. Legal requirements need qualified review, not a software switch.

## 🧭 ③ Decision, lifecycle architecture and deletion flow

```mermaid
flowchart TD
  A["Enterprise voice"] --> B{"What content and purpose require recording?"}
  B --> C["Minimize audio/text/tools/logs"]
  C --> D{"Managed coverage includes every copy?"}
  D -- No --> E["Own export/recording/index governance"]
  D -- Yes --> F["Verify defaults, SDK, failures and accuracy"]
  E --> G["Review processors/regions and legal requirements"]
  F --> G
  G --> H["Access, retention, deletion and evidence"]
```

```mermaid
flowchart LR
  U["Consent and speech"] --> I["Live model/STT/TTS processing"]
  I --> R["Recording storage: access and retention"]
  I --> T["Transcript/index lifecycle"]
  I --> B["Minimized business tools"]
  B --> L["Custom logs/traces: content filtering"]
  R --> D["Deletion and backup coordination"]
  T --> D
  L --> D
  D --> E["Minimized audit evidence"]
```

```mermaid
sequenceDiagram
  participant U as User/policy request
  participant C as Lifecycle control
  participant R as Audio/text stores
  participant I as Index/cache
  participant A as Audit
  U->>C: Retention/deletion request under applicable policy
  C->>C: Verify scope, authority and mandatory retention
  C->>R: Approved action
  C->>I: Coordinate derived copies
  R->>C: Actual result, explicit failures
  I->>C: Actual result and residual policy
  C->>A: Minimal evidence, no copied sensitive source
```

## 📊 ④ Selection matrix

| Dimension | Managed observability/recording | Custom exports/storage | Fully self-hosted |
| --- | --- | --- | --- |
| Latency | Unmeasured; upload is not first audio | Unmeasured export/filtering | Unmeasured resources/pipeline |
| Naturalness | Selected speech route | Same | Model/hardware |
| Content control | Covered product settings | Explicit filtering, custom implementation | Enterprise-owned |
| Tools | Does not govern all business copies | Enterprise access/retention/deletion | More operations |
| Cost | Plan/recording/storage/observability | Processing/storage/review/operations | Compute/governance/availability |
| Operations | Verify defaults/scope | Coordinate exports/copies | Most responsibility |

LiveKit lists no separate redaction surcharge,[1] not free total voice infrastructure or coverage of custom exports.

## 🧪 ⑤ 10,000-minute cost, storage and 7-card evidence

**Synthetic:** voice $0.10/min, custom-export/audit processing $0.02/min, $100 fixed storage and 500 human-review minutes at $0.50 gives $1,550. Custom processing is a planning assumption, **not a LiveKit redaction charge**. Quote models, recordings, indexes, backups, licenses and regions separately.

At assumed average 64kbps, 10,000 recording minutes are approximately 4.8 decimal GB, excluding channels, backups, indexes and metadata. Audio bytes are not total derived-data storage.

[Sealed report](../experiments/voice-application-selection/privacy.report.json) · [English 7-card](../site/privacy-selection-cards.html) · [中文](../site/privacy-selection-cards.zh-CN.html). No redaction accuracy, latency or compliance outcome was measured; Card6 explicitly shows not measured without fabricated bars.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Inventory purpose, category, processor, transfer/storage/deletion.
- [ ] Obtain legal review of consent/basis, minimization and retention.
- [ ] Separate live processing from post-call redaction.
- [ ] Govern history, Egress, traces, tools and indexes independently.
- [ ] Revalidate SDK/settings and observability queries after upgrades.
- [ ] Check training/storage/processing/subprocessor terms separately.
- [ ] Alert explicitly on recording/redaction failures.
- [ ] Minimize access; keep sensitive content out of general logs.
- [ ] Coordinate deletion across all derived copies/backup policy.
- [ ] Itemize storage, processing, review and operations; keep unmeasured fields null.

### Official sources

1. [LiveKit PII redaction](https://docs.livekit.io/testing/observability/pii-redaction/).
2. [LiveKit data region](https://docs.livekit.io/testing/observability/data-residency/).
3. [Azure Voice Live regions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions?tabs=voice-live).
4. [Azure Foundry data/privacy](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy).
5. [LiveKit exported traces](https://docs.livekit.io/testing/observability/tracing/).

> Checked 2026-12-21. Public scope is sourced; accuracy, full costs and compliance are unverified. Recheck Azure [pricing](https://azure.microsoft.com/pricing/calculator/), DPA and current processing terms.
