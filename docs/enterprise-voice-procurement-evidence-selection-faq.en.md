# Enterprise voice procurement: a fast filler is not a business answer, and component P95 values do not add

> [中文](enterprise-voice-procurement-evidence-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic trace arithmetic and local workflow evidence, not a model benchmark or measured voice SLA.

## 📌 ① Executive decision

**Compare native, cascaded and managed platforms using the same customer-visible and business-outcome definitions.** Separate first audible progress, first meaningful reply, tool completion and verified case resolution.

Azure TTS distinguishes first-byte client latency, finish latency, network latency and first-byte service latency.[1] None alone measures “customer stopped speaking → first meaningful audio actually played.”

Export per-request evidence, preserve missing/interrupted/timeout denominators, separate provider/path/configuration cohorts, and quote cost per verified resolution alongside per-minute billing. Do not rank providers from synthetic arithmetic.

## 🎯 ② Customer and architect Q&A

### Q1: One vendor says 100ms, another 800ms; is the first eight times faster?

Not until clocks, start/end events, audio conditions and workload match. The first number may be a progress phrase or provider audio byte; the second may include endpointing, retrieval and client playback.

Define “meaningful reply” externally and review labels. “Please wait” is useful UX, but not a completed business answer. A model cannot certify its own answer's usefulness.

### Q2: Can we add STT P95, LLM P95 and TTS P95 to get application P95?

No. Percentiles do not generally add, stages can overlap, and tails need not occur on the same request. In a synthetic three-request example, stage P95 values sum to 1,800ms while directly paired end-to-end P95 is 1,000ms.

Measure the correlated request directly. Keep event clocks comparable; subtracting an unsynchronized server timestamp from a browser timestamp is not an end-to-end measurement.

### Q3: If completed calls look good, why keep failures in the report?

Completed-only P95 is conditional. The same 1,400ms P95 could cover nearly every request or only a small surviving subset. Report evidence coverage and failure/timeout/interruption reasons beside it.

Keep unknown business outcomes distinct from unresolved outcomes. Verified-resolution cost divides known total cost by verified resolved cases, with total/unknown counts shown; zero verified resolutions produces `null`, not free service.

## 🧭 ③ Decision and reference

![Official Azure evidence boundaries](../site/workflows/evidence-architecture.svg)

[Official artwork provenance](../assets/vendor/azure-v25/NOTICE.txt). The acceptance box is application logic, not a vendor icon.

```mermaid
flowchart TD
  Q["Supplier latency or unit-price claim"] --> D{"Same event definition and cohort?"}
  D -- No --> N["Normalize before comparison"]
  D -- Yes --> T{"Correlated client evidence, comparable clock?"}
  T -- No --> M["Mark missing; do not invent duration"]
  T -- Yes --> P["Compute completed-only percentiles"]
  P --> C["Show coverage and all eligible outcomes"]
  C --> B["Independent business resolution and full cost"]
  B --> A["Procurement decision, with explicit uncertainty"]
```

```mermaid
sequenceDiagram
  participant U as Customer client
  participant V as Voice platform
  participant B as Business system
  participant E as Evidence ledger
  U->>E: Speech-ended event on client clock
  V-->>U: Progress phrase
  U->>E: Progress played, not meaningful reply
  V->>B: Business lookup
  B-->>V: Verified current result
  V-->>U: Meaningful spoken answer
  U->>E: First meaningful audio played, same clock
  B->>E: Separate business outcome/operation ID
```

## 📊 ④ Procurement matrix

| Dimension | Native realtime | STT + LLM + TTS | Managed voice agent |
| --- | --- | --- | --- |
| Latency boundary | First model audio is not client playback | Component TTFT/TTFB is not whole conversation | Verify exact vendor event definition |
| Naturalness | Real audio review required | Real prosody/turn review required | Same matched tasks and audio |
| Wording/tools | Independent grounding/action verification | Visible text seam, still verify business fields | Tool traces and business receipts must export |
| Failure evidence | Interruptions/late output and unknown outcomes | Each stage's failures plus full-path result | Preserve timeouts/retries/vendor errors |
| Cost | Actual audio/context/model and media usage | STT/LLM/TTS/media/compute and operations | Plan/platform/model/media/telephony/support |
| Operations | Client and business evidence integration | More component traces to correlate | Less hosting, stronger export/contract review |
| Acceptance | Direct audible response + verified outcome | Same definition; do not sum stage P95 | Same definition, not dashboard screenshots alone |

Azure's metric definitions are component-specific.[1] LiveKit also distinguishes playback-based E2E, continuous-STT timing, pipeline TTFT/TTFB and realtime first-audio metrics.[3] A reply can begin generating before turn acceptance; that does not make provider timing equivalent to meaningful playback. Framework or vendor dashboards remain diagnostic inputs, not an enterprise application SLA.

## 🧪 ⑤ Ten-thousand-minute TCO and evidence

**Synthetic budget:** 10,000 runtime minutes × $0.12 = $1,200; human service/review 1,000 minutes × $0.50 = $500; fixed $300; retest reserve $300. **Total $2,300.** For 1,000 cases with 800 verified resolved, 100 unresolved and 100 unknown, cost per verified resolution is **$2.875**. All figures are hypothetical, not provider prices or measured outcomes.

With synthetic reply durations 500/900/1,400ms plus one interrupted turn, nearest-rank completed-only P95 is 1,400ms, measured coverage 3/4, and verified-within-1,000ms count 2/4. These exercise arithmetic only; real model/voice latency stays **null/not_measured**.

Use the same language/noise/tasks/concurrency tiers across platforms. Fifty idle sessions, fifty simultaneous speech turns and fifty slow-tool requests are different load tests. Record actual sample sizes, clock/label definitions, retries and every billed component.

[Model](../experiments/enterprise-voice-workflows/evidence.mjs) · [Workbench](../site/workflows/evidence.html). The companion seven-card synthetic workflow reports preserve their exact local inputs/results and scope; they do not supply missing model scores, probabilities or real-voice latency.

[English 7-card synthetic evidence](../site/workflows/evidence-cards.html) · [中文](../site/workflows/evidence-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Specify speech-end, progress, meaningful playback and business-completion events.
- [ ] Review meaningful-response labels independently.
- [ ] Correlate session/turn/operation and reject duplicate physical turns.
- [ ] Use comparable clocks; retain missing evidence as missing.
- [ ] Report completed-only percentiles with coverage and all eligible outcomes.
- [ ] Do not add component percentiles or mix provider/configuration cohorts.
- [ ] Keep business resolved/unresolved/unknown counts reconciled.
- [ ] Include retries, human work, media, storage, licenses and support cost.
- [ ] Seal exact input/revision/dependency evidence; drafts do not certify later revisions.
- [ ] Treat synthetic 7-card examples as teaching evidence, never measured model rankings.

### Sources

1. [Azure Speech SDK latency definitions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-lower-speech-synthesis-latency).
2. [Seven-card visual evidence format](https://github.com/turbo998/benchmark-harness-engineering/blob/main/docs/research/visual-report-card-format.md) — adapted for explicitly synthetic workflow evidence; unmeasured probability/latency charts are not fabricated.
3. [LiveKit session traces and distinct pipeline/realtime metrics](https://docs.livekit.io/reference/agents/session-traces/).

> Checked 2026-12-22. Metric definitions are sourced; customer audio/labels, production SLOs and complete prices remain unverified. Confirm current [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and provider contracts.
