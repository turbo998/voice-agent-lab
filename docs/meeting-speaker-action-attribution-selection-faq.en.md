# Meeting actions: a diarization label is not an identity, and the speaker is not automatically the owner

> [中文](meeting-speaker-action-attribution-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic business metadata, no real meeting, voiceprint or task creation.

## 📌 ① Executive decision

Separate **speaker clustering → verified meeting identity → proposed action → named-owner approval → task-system result**. Do not assign tasks by roster order, guessed display names or the first `Guest-1` label.

Azure describes its speaker ID as a generic identifier, and examples contain `Unknown` interim labels.[1] AWS speaker labels likewise partition speech, not authenticate a named employee.[3]

Today's Deepgram check adds an important selection boundary: `diarize_model=latest` currently resolves differently for batch and streaming; v2 is batch-only, and legacy `diarize=true` is deprecated/pinned to v1. A self-hosted missing model can yield HTTP200 without speaker labels.[2] This is a finding checked today, not a newly announced release.

## 🎯 ② Customer and architect Q&A

### Q1: Can speaker 1 be the first attendee in the roster?

No. Speech cluster labels are not directory identities. A room microphone can contain several people; a stream restart can assign labels afresh; similar voices and overlapping speech can cause errors.

Keep unknown attribution visible. A separately verified stream-scoped mapping can support a draft; it is not voiceprint authentication. Final transcript status means processing finality, not truth.

### Q2: Someone says “Participant B should send the plan”; may we create B's task?

The speaker and suggested owner are distinct relations. Mentioning B does not mean B accepted. Require the named owner's explicit current approval through the trusted business workflow.

Bind approval to meeting/stream, source segment/revision, mapping version, plan revision and assignee. Corrections can change negation, deadlines or ownership; invalidate the old draft, not just its display text.

### Q3: What if the old task request timed out just before a transcript correction?

Reconcile the original write first. An unknown task result is not proof no task exists. Do not create a duplicate with a new summary and call it a correction.

Created tasks, edits, cancellations, notifications and audit retention need explicit task-system semantics. This example only proposes a plan; it does not perform authentication, infer action meaning or create tasks.

## 🧭 ③ Selection and reference architecture

![Official Azure services and separate speaker/action boundaries](../site/workflows/attribution-architecture.svg)

[Official artwork provenance](../assets/vendor/azure-v25/NOTICE.txt). The task-system box is application logic, not an invented vendor icon.

```mermaid
flowchart TD
  S["Scoped transcript segment"] --> W{"Existing task write pending/unknown?"}
  W -- Yes --> R["Reconcile original operation first"]
  W -- No --> F{"Final segment and current purpose?"}
  F -- No --> H["Wait or retain as draft"]
  F -- Yes --> I{"Unique verified stream-scoped identity mapping?"}
  I -- No --> U["Keep unattributed; review"]
  I -- Yes --> A["Propose named action owner, separate from speaker"]
  A --> C{"Exact current plan approved by owner?"}
  C -- No --> D["Draft and confirm"]
  C -- Yes --> T["Authoritative task API; reconcile result"]
```

```mermaid
sequenceDiagram
  participant S as Speech service
  participant M as Meeting app
  participant O as Named owner
  participant T as Task system
  S-->>M: Guest-1, segment revision 2
  M->>M: Verify current stream mapping to participant A
  M-->>O: Proposed task for participant B
  O-->>M: Approve exact plan revision 3
  S-->>M: Corrected segment revision 3
  M->>M: Invalidate old approval and review
  M->>T: Reconcile any original task attempt before new write
```

## 📊 ④ Selection matrix

| Dimension | Azure real-time diarization | Deepgram versioned diarizer | AWS Transcribe / managed meeting tool |
| --- | --- | --- | --- |
| Speaker output | Generic IDs; inspect interim/final behavior | Word labels; batch/stream version differs | Speaker partition labels / product-specific identities |
| Identity | External verified roster mapping | Not named-person authentication | Verify actual identity source, not display label |
| Latency/quality | Unmeasured DER/latency/overlap behavior | Unmeasured; pin resolved model/build | Unmeasured matched-audio quality |
| Wording/actions | Transcript finality is not truth or task acceptance | Same approval/action boundary | Summary/task features need source/revision exports |
| Tools | Current transcript/map/plan, then task backend | Same state model; inspect actual labels/metadata | Check corrections, tasks, exports and licensing |
| Cost | Source audio, processing, storage and review | Model/audio/hosting/diarizer scope and review | Speech or meeting licenses, summaries, storage/review |
| Operations | Own identity/approval and error review | Pin versions and detect missing diarizer | Managed workflow convenience, verify traceability |

Deepgram documents live outputs without batch `speaker_confidence`, and `diarize_info` is absent if no diarizer ran.[2] Absence is not a one-speaker success; HTTP success is not feature-success evidence.

## 🧪 ⑤ Ten-thousand-minute planning budget

**Synthetic:** 10,000 source-meeting minutes × $0.08 = $800; postprocessing $250; human review 2,000 minutes × $0.50 = $1,000; task integration operations $200. **Total $2,250.** Hypothetical, not provider pricing.

Source minutes are not multiplied by listener count unless the actual contract meters that way. Separate transcription streams, interpretation outputs, task writes and reviewer capacity. Fifty source streams do not mean fifty human reviewers or fifty accepted tasks per minute.

Actual diarization error, identity mapping accuracy, summary quality, action accuracy and latency are **not_measured**. Evaluate matched consented audio, overlaps, accents, room microphones, stream restarts, corrections and ownership labels before production.

[Model](../experiments/enterprise-voice-workflows/attribution.mjs) · [Workbench](../site/workflows/attribution.html) · [English synthetic 7-card](../site/workflows/attribution-cards.html) · [中文](../site/workflows/attribution-cards.zh-CN.html).

## 🛠️ ⑥ Launch checklist

- [ ] Distinguish speaker clusters, directory identity and action owner.
- [ ] Keep unknown speakers unattributed; never use roster order.
- [ ] Scope mappings to meeting/stream and verified mapping version.
- [ ] Review partial/final corrections without claiming finality proves truth.
- [ ] Check actual diarizer labels/build metadata, not only HTTP200.
- [ ] Verify batch/stream API, model and confidence-field differences.
- [ ] Require named-owner approval bound to the exact current source and plan.
- [ ] Invalidate changed transcript/map/assignee approvals.
- [ ] Reconcile pending/unknown original task writes before new requests.
- [ ] Measure real attribution/actions separately from synthetic state checks.

### Sources

1. [Azure real-time diarization and generic speaker IDs](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/get-started-stt-diarization).
2. [Deepgram diarizer versions, outputs and missing-model behavior](https://developers.deepgram.com/docs/diarization).
3. [AWS speaker partitioning](https://docs.aws.amazon.com/transcribe/latest/dg/diarization.html).

> Checked 2026-12-22. Official feature boundaries are sourced; customer audio/identity, effect, timing and full cost are unverified. Confirm current [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and provider/model terms.
