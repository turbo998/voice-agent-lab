# Enterprise voice QA: post-call extraction, managed AI QA or a shared review pipeline?

> [中文](voice-qa-coverage-review-selection-faq.md) | **English** · Checked 2026-12-24. Customer-service improvement, not automatic employee appraisal, discipline or legal certification. All counts, labels and review effort are **synthetic**; real calls/model evaluations: 0.

## 📌 ① Executive selection summary

**Structured extraction, sampled evaluation and confirmed business outcomes are different contracts.** Ask who was covered, omitted and independently reviewed before celebrating a pass rate.

| Need | Consider | Does not establish |
| --- | --- | --- |
| Transcript summaries/categories | Post-call extraction | Actual orders/refunds/cases succeeded |
| Trends in a defined cohort | Managed sampled QA | Population coverage or gold-standard labels |
| Cross-platform criteria and appeals | Enterprise evidence pipeline plus independent review | Better accuracy/lower cost merely because self-built |
| Actual task completion | System-of-record receipts | LLM `call_successful` replaces business facts |

This adds **sample coverage and evaluator review**, not another [realtime latency guide](enterprise-voice-procurement-evidence-selection-faq.en.md) or [supervisor-audience design](contact-center-supervision-private-coaching-selection-faq.en.md).

## 🎯 ② Customer and architect Q&A

### Q1: Why are analysis fields absent after a call ends?

Retell distinguishes `call_ended` from `call_analyzed`: extraction asynchronously reads transcripts; the former excludes final `call_analysis`. Wait for analyzed output or use Get Call. Unconnected/no-conversation calls can also lack custom fields.[1][2] **Missing is not pass, nor silent failure imputation.**

Extracted fields interpret transcripts. An actual booking still needs the booking system's result. Do not auto-close a case merely because a summary says success.

### Q2: Are automatic WER/hallucination metrics and calibration human gold evidence?

No. Retell describes a retranscribed WER reference that can itself be wrong. Manual calibration overrides that call's evaluation, not future evaluator logic.[4] It is not retraining or demonstrated accuracy improvement.

Fix units: call pass/fail, hallucination per agent turn, recall per retrieval turn and word-level WER have different denominators. Do not treat different summary wording across documentation pages as an identical measurement contract; freeze exact fields, definitions, versions and evidence.[4]

Use managed QA to prioritize review, while independent reviewers inspect normal, flagged and missing cases, business facts, disagreement and appeal. Sentiment labels must not become mental-state, disability or employment-suitability inference.

### Q3: Does 83.3% sampled passing imply all 2,000 calls have 83.3% quality?

No. The synthetic population has 2,000 calls, 1,200 eligible, 200 selected and 180 completed labels: 150 pass, 30 fail. 83.3% is **150/180 scored calls**. Completed population coverage is only 9%, with 20 selected calls lacking output and 1,820 population calls lacking completed evaluation.

Retell cohort configuration supports agent/date/duration/disconnection/extraction filters plus sampling percentage and weekly caps.[3] Those choices affect representation; local arithmetic establishes no random design or population estimate. A less-complete fixture can show 90/100=90% passing with only 5% population coverage—not demonstrated improvement.

### Capability radar

This round checks extraction versus sampled QA and the limits of per-call calibration.[1][3][4] Verification is not launch day. No actual customer sample means no real evaluator accuracy, missed-issue rate or compliance-effectiveness claim.

## 🧭 ③ Decision, reference architecture and sequence

![QA evidence and optional Azure reference](../site/workflows/qa-coverage-architecture.svg)

[Official artwork terms](../assets/vendor/azure-v25/NOTICE.txt). Azure is an optional pipeline reference, not a deployed/qualified evaluator.

```mermaid
flowchart TD
  A["Enterprise voice quality improvement"] --> B{"Structured fields or evaluation?"}
  B -- Fields --> E["Async extraction, field presence and business receipts"]
  B -- Evaluation --> Q{"Managed cohort/metrics meet the purpose?"}
  Q -- Yes --> M["Preserve population, filters, sampling and completion counts"]
  Q -- No --> P["Shared pipeline with versioned criteria/evidence"]
  M --> H["Independent review, disagreement and appeal"]
  P --> H
  H --> R["Evidence-led improvement, no automatic certification/action"]
```

```mermaid
flowchart LR
  C["Authorized call evidence / original business facts"] --> J["Async work queue"]
  J --> E["Fixed-criteria extraction/evaluation"]
  E --> L["Label ledger: missing, pass and fail"]
  L --> H["Independent review"]
  H --> D["Adjudication without erasing original labels"]
  L --> O["Coverage dashboard with explicit units"]
  D --> O
```

```mermaid
sequenceDiagram
  participant C as Call platform
  participant E as Evaluation flow
  participant B as Business ledger
  participant H as QA reviewer
  C->>E: Call ended, analysis may remain pending
  E->>E: Await outputs; retain missing/retry state
  E->>B: Independently read relevant business facts
  E->>H: Labels, evidence and actual coverage
  H->>E: Review/disagreement, optionally override this call
  E-->>H: No presumed future evaluator retraining
```

## 📊 ④ Cross-option matrix

| Dimension | Post-call extraction | Managed AI QA | Shared pipeline + human |
| --- | --- | --- | --- |
| Latency | Async, not first audio; unmeasured | Throughput/completion measured separately | Queue, model and human periods differ |
| Naturalness | Transcript-only extraction cannot establish audio quality | Qualify audio inputs/metric definitions | Select appropriate evidence, not text as sound |
| Criteria control | Field prompts are not business facts | Thresholds/weights; keep critical gates independent | Versioned criteria, hard requirements and review |
| Tools/results | Still verify system-of-record outcomes | Model judgment is not tool side-effect confirmation | Associate original outcomes, never replay transactions |
| Costs | Exact model's per-call analysis unit | Analyzed minutes and remaining credits | Models, storage, queue, operation and review |
| Operations | Events, missing fields, versions and sync | Add cohorts, samples, definitions and adjudication | More cross-platform/evidence ownership |

## 🧪 ⑤ QA scope per 10,000 call minutes

The synthetic population is 2,000 calls/10,000 minutes, with **independently declared 900 QA-billable minutes**. Do not infer the entire bill from 180 outputs×five average minutes; failures/reruns/actual billing scope require reconciliation.

| Component | Scope | Amount |
| --- | --- | --- |
| Published Retell QA component | 900×$0.10/analyzed minute; explicit fixture credit balance 0 | $90 |
| Human review | Assumed 250 work minutes×$0.50 | $125 |
| QA operations | Hypothetical allocation | $300 |
| Criteria/adjudication work | Hypothetical allocation | $120 |
| Declared QA/review components | Not the whole voice service | **$635** |

Documentation describes the workspace's first 100 analyzed minutes free; **do not assume monthly renewal or a separate allowance for every project**.[5] Unknown actual credit keeps the platform fee/total `null`. Explicitly assuming 100 remaining fixture minutes yields $625. Unconfirmed final usage also keeps the final plan null.

Voice runtime, extraction, other models, storage/governance and unquoted scope are not zero; full TCO stays null. Twenty disagreements among 50 synthetic human reviews is a 40% fixture-subset disagreement fraction, not real evaluator accuracy.

Realtime first audio, QA throughput and actual label accuracy at 1/10/40 active calls are unmeasured. Define interactive SLOs separately from asynchronous completion targets.

[Offline calculator](../site/workflows/qa-coverage.html) · [English 7-card](../site/workflows/qa-coverage-cards.html) · [中文](../site/workflows/qa-coverage-cards.zh-CN.html) · [Sealed data](../experiments/voice-application-selection/qa-coverage.report.json).

Reproduce: `node --test experiments/voice-application-selection/qa-coverage.test.mjs`; [generator](../experiments/voice-application-selection/qa-coverage-reports.mjs).

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Separate extraction, QA, adjudication and actual business results.
- [ ] Preserve population, eligible, selected, complete, scored and reviewed denominators.
- [ ] Never silently turn absent/unknown/not-applicable into pass or failure.
- [ ] Freeze call/turn/word/retrieval-turn units, definitions and versions.
- [ ] Automated references are not human gold; single-call override is not retraining.
- [ ] Review normal, flagged and missing cases with disagreement/appeal.
- [ ] Keep critical business/permission gates outside compensating weighted averages.
- [ ] Qualify audio/transcript purpose, access, redaction and retention.
- [ ] Separate analyzed minutes, per-call extraction, staff work and credits.
- [ ] No unsupported population-quality, accuracy, legal or personnel conclusions.

### Sources and limits

1. [Retell extraction contract](https://docs.retellai.com/features/post-call-analysis-overview).
2. [Analysis events/field consumption](https://docs.retellai.com/features/post-call-analysis-consumption).
3. [QA cohorts, sampling and caps](https://docs.retellai.com/ai-qa/create-cohort).
4. [QA metrics, automated references and calibration](https://docs.retellai.com/ai-qa/terminologies).
5. [AI QA scope/pricing](https://docs.retellai.com/ai-qa/overview); [published components](https://www.retellai.com/pricing).

> **Checked 2026-12-24; not measured provider performance or a complete quote.** Fixtures do not certify evaluators, compliance or production effects. AI-assisted research requires business, QA, evaluation/statistics, privacy, employee-relations and procurement review.
