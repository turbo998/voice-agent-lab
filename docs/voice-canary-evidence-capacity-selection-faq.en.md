# Voice rollout acceptance: zero errors are not zero risk; reserve fallback capacity

> [中文](voice-canary-evidence-capacity-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted; all trial counts/rates are synthetic. Statistical examples are not production-safety evidence or release approval.

## 📌 ① Executive selection summary

**Validate dialogue, tools, final state and runtime reliability together.** Task failure in a valid run differs from a failed evaluation run. Natural confirmation does not prove backend success.[1] Start offline/shadow, then bounded canary, preserving stable/human capacity.

With ideal independent trials, zero failures in 100 trials still has a one-sided 95% upper failure bound of approximately **2.95%**; 300 gives approximately **0.99%**. These are synthetic mathematical examples, not measured rates. Stratify languages and critical tasks.

## 🎯 ② Customer and architect Q&A

### Q1: Why is a vendor's “100% success” demo insufficient?

Inspect the denominator: valid runs, all attempts or selected successes? Runner crashes, missing audio and timeouts cannot be silently removed or indiscriminately labeled model mistakes. Report execution validity separately from conditional task success.

Passing requires corrected intent, tool arguments, authorization, final state and spoken confirmation to agree. Missing audio cannot prove naturalness; missing business state cannot prove successful refunds/bookings.

### Q2: How is a zero-failure bound calculated?

For zero failures in iid Bernoulli trials, `(1-p)^N=1-confidence`, so `p_upper=1-(1-confidence)^(1/N)`. At 95%, N=100 gives about 2.95%; N=300 about 0.99%. No valid trials means null. Observed failures cannot use this zero-failure formula.

Real calls have correlation, drift and selection bias. The calculation explains limited evidence, not universal safety. Holdouts, critical cases, human blind review and business approval remain necessary.

### Q3: Does a 5% canary require only 5% of peak capacity?

No. Bursts, long tools and escalations can concentrate load. Set hard candidate, backend and fallback limits with stable-path/queue exits.

Rollback stops new candidate admission first and handles active calls through supported drain/recovery. It cannot discard authority, tasks or recording. LiveKit documents rolling deployment/drain behavior,[2] not automatic business rollback.

## 🧭 ③ Acceptance, rollout architecture and fallback

```mermaid
flowchart TD
  A["Candidate voice route"] --> B{"Valid evidence and critical cases?"}
  B -- No --> X["Fix runner/business defects; collect evidence"]
  B -- Yes --> C{"Stratified quality, capacity and fallback reviewed?"}
  C -- No --> X
  C -- Yes --> D["Human-approved bounded canary"]
  D --> E{"Critical failure / overload / evidence anomaly?"}
  E -- Yes --> R["Stop new admission; drain or recover"]
  E -- No --> H["Collect evidence; no automatic mean-score expansion"]
```

```mermaid
flowchart LR
  U["Browser/app/phone"] --> A["Admission and version router"]
  A --> S["Stable route"]
  A --> C["Bounded candidate"]
  C --> B["Enterprise authorization/tools/state"]
  S --> B
  C --> F["Reserved human/stable fallback"]
  B --> E["Audio/events/tools/final-state evidence"]
  E --> G["Runtime validity, task success, quality and cost"]
```

```mermaid
sequenceDiagram
  participant U as Caller
  participant R as Admission
  participant C as Candidate
  participant S as Stable/human
  U->>R: New call
  R->>C: Candidate within hard quota
  C->>R: Critical business failure
  R->>R: Stop new candidate admission
  R->>S: Supported context-preserving recovery
  S-->>U: Continue service and explain state
  R->>R: Preserve evidence; review before expansion
```

## 📊 ④ Acceptance-path matrix

| Dimension | Offline/shadow | Small canary | Full traffic |
| --- | --- | --- | --- |
| First audio/naturalness | Replay/synthetic is not real environment | Measure actual language/noise | Stratified continuous monitoring |
| Wording | No live write effects; verify expectations | Authority/confirmation/state reconciliation | Same controls |
| Tools | Distinguish simulation/reads/real state | Budgets/timeouts/idempotency | Peak and recovery validation |
| Cost | Replay/inference/review additional | Stable/candidate/shadow/fallback | Actual full-stack cost |
| Operations | Harness/evidence management | Dual version/drain/fallback | Drift, response and audit |

This compares rollout methods, not model performance. Synthetic speech, recorded replay and independent simulated callers are different evaluation modes.[1]

## 🧪 ⑤ 10,000-minute cost, capacity and 7-card evidence

**Synthetic:** 10,000 user minutes; 95% stable at $0.095/min, 5% candidate $0.125/min; 1,000 additional shadow minutes at $0.08; 100 review minutes at $0.50; $300 fixed.

`9,500×0.095+500×0.125+1,000×0.08+100×0.50+300=$1,395`. Shadow is additional to user minutes. Rates are not vendor quotes; licenses, recording and business fallback-agent minutes need separate accounting.

Voice, tools, shadow and humans have distinct quotas. A traffic percentage cannot replace a hard cap; test candidate limit ten and overflow recovery.

[Math/gate PoC](../experiments/voice-application-selection/canary.mjs) · [Synthetic report](../experiments/voice-application-selection/canary.report.json) · [English 7-card](../site/canary-selection-cards.html) · [中文](../site/canary-selection-cards.zh-CN.html). Run `node --test experiments/voice-application-selection/canary.test.mjs`. Output is evidence collection or manual review, never automatic release approval.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Separate attempts, valid runs, runner failures and task failures.
- [ ] Maintain independent holdouts and language/channel/task strata.
- [ ] Reconcile intent/corrections/authority/tools/state/speech.
- [ ] Do not hide missing audio or runner errors.
- [ ] Apply zero-failure math only under stated assumptions; null for no samples/nonzero failures.
- [ ] Require critical cases, blind review and compliance separately.
- [ ] Reserve hard candidate/backend/human limits and overflow exits.
- [ ] Stop new admission; drain/recover active calls.
- [ ] Itemize shadow, reruns, review and fallback cost.
- [ ] Seal model/prompt/tool/voice versions; accountable humans approve release.

### Official sources

1. [OpenAI voice evaluation](https://developers.openai.com/cookbook/examples/audio/voice_agent_evaluation).
2. [LiveKit deployment management](https://docs.livekit.io/deploy/agents/managing-deployments/).
3. [LiveKit observability scope](https://docs.livekit.io/testing/observability/).
