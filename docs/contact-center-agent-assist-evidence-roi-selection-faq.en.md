# Agent-assist selection: compact verifiable suggestions and evidence before ROI claims

> [中文](contact-center-agent-assist-evidence-roi-selection-faq.md) | **English** · Checked 2026-12-21. AI-assisted; no actual agents/customer data. ROI/workloads are synthetic, not provider/model tests.

## 📌 ① Executive selection summary

**AI reception, human-agent assistance and after-call work are distinct workflows.** AI handles bounded tasks, transfers current context, and a copilot offers short, sourced, editable suggestions. Business permissions and accountable humans still control commitments/actions.

Microsoft states AI content is a suggestion requiring review/editing, with different availability requirements for Q&A, summaries and guidance.[1] Evaluate native workspace features first; use custom RAG sidecars for existing systems/precise rules. A managed voice bot is not automatically an agent-assist desktop.

In this example, 1,000 calls saving twenty seconds yield only about $166.67 capacity value against $300 cost: approximately -$133.33. Break-even is thirty-six seconds/call. These are synthetic thresholds, not measured gains.

## 🎯 ② Customer and architect Q&A

### Q1: Why do agents ignore AI suggestions?

They cannot read long passages while listening. Show one relevant suggestion, brief evidence and an optional next step. Agents can ignore/edit/request sources. Do not auto-send risky commitments.

Bind suggestions to the current customer/version/authority. Missing policy evidence stays uncertain. Measure adoption, incorrect suggestions, customer outcomes and reading burden together.

### Q2: How can suggestions avoid crossing conversations?

Scope Q&A, references, drafts and actions to the conversation/business object; invalidate unfinished suggestions on switches. Microsoft documents conversation-specific context and switch/end behavior.[1] Custom systems must implement their own authority, versions, cancellation and desktop receipts.

Share authoritative business facts across AI/human handoff, not unbounded customer audio history. Govern recording/text/exports separately.

### Q3: Can summaries auto-close cases, and how should ROI be calculated?

Start with drafts separating requests, executed actions, unfinished commitments and follow-ups. Cite business results. No observed refund means no “refunded” summary. Humans review risky/uncertain work.

Value released capacity or avoided costs—not automatic cash/headcount savings. Compare equal-difficulty calls, repeat calls, resolution and quality; deduct models/platforms, review, reading burden and operations. No real controlled trial means no claimed productivity/ROI improvement.

## 🧭 ③ Decision, three-workflow architecture and interaction

```mermaid
flowchart TD
  A["Contact-center modernization"] --> B{"Automated reception or human assistance?"}
  B -- Reception --> C["Bounded AI tools and human exit"]
  B -- Assistance --> D{"Native workspace meets needs?"}
  D -- Yes --> E["Verify native Copilot availability"]
  D -- No --> F["Custom RAG sidecar and scoped desktop"]
  C --> H["Current-context human handoff"]
  E --> G["Compact sourced editable suggestions"]
  F --> G
  H --> G
  G --> I["After-call drafts, state reconciliation and review"]
```

```mermaid
flowchart LR
  U["Browser/app/phone caller"] --> A["AI reception"]
  A --> H["Current context and human takeover"]
  H --> Agent["Human agent"]
  Agent --> T["Authorized transcript/current events"]
  T --> R["Authoritative business/knowledge RAG"]
  R --> C["Compact suggestion, source and next step"]
  C --> Agent
  Agent --> B["Business authorization/confirmation"]
  B --> S["Actual CRM state"]
  T --> W["After-call draft"]
  S --> W
  W --> Review["Review then save"]
```

```mermaid
sequenceDiagram
  participant C as Caller
  participant A as Agent
  participant R as Assist RAG
  participant B as Business system
  C->>A: Return policy and special discount
  A->>R: Current-conversation question
  R-->>A: Short suggestion and current policy source
  A->>A: Review/edit; no automatic discount promise
  A->>B: Authorized confirmed action
  B-->>A: Actual result
  R-->>A: Draft completed actions and follow-ups
  A->>B: Review then save
```

## 📊 ④ Selection matrix

| Dimension | Native workspace Copilot | Custom voice/RAG sidecar | Managed reception + separate assist |
| --- | --- | --- | --- |
| Latency | Unmeasured suggestion versus first audio | Unmeasured transcription/search/generation/desktop | Separate reception/handoff/assist |
| Naturalness | Human dialogue, not text-suggestion quality | Actual selected audio path | Bot voice separate from assist |
| Wording | Reviewed suggestions/configuration | Explicit sources/version/authority | Model/phone/desktop boundaries |
| Tools | Workspace/configuration-specific | Custom desktop/confirmation/idempotency | Reception tools do not approve drafts |
| Cost | Seats/plans/features/processing | Models/STT/RAG/desktop/operations | Reception/assist/human/transfer |
| Operations | Less integration, still business governance | Most custom responsibility | Cross-platform context/state |

Public functionality requires customer PoC. Validate speech, suggestions and final state together.[2]

## 🧪 ⑤ 10,000-minute cost, break-even and 7-card evidence

**Synthetic:** 2,000 assisted minutes within 10,000 total; 1,000 assisted calls. Variable cost $0.025/min plus $250 fixed totals $300. Saving twenty seconds/call at $0.50 loaded human cost/min:

`Capacity value=1,000×20/60×0.50≈$166.67`; net approximately `-$133.33`; break-even `300/(1,000×0.50)×60=36 seconds/call`.

This is capacity value, not cash savings. Review/reading time may reduce it; repeat-call/quality benefits are unmeasured. Quote seats/licenses, reception, recording/RAG and review separately.

Fifty agents are not necessarily fifty continuous model tasks. Events, search and generation need separate limits; averages cannot guarantee peak suggestion delivery.

[Sealed report](../experiments/voice-application-selection/assist.report.json) · [English 7-card](../site/assist-selection-cards.html) · [中文](../site/assist-selection-cards.zh-CN.html). Latency/adoption/accuracy/ROI are unmeasured. [Public-source revision metadata](../experiments/voice-application-selection/source-observations.json) is sealed at the research-window end for document provenance only—not cloud/speech measurement.

## 🛠️ ⑥ Presales and launch checklist

- [ ] Separate reception, assistance and after-call responsibilities/costs.
- [ ] Verify actual native plan/admin/channel availability.
- [ ] Provide short sourced editable/ignorable suggestions.
- [ ] Bind customer/conversation/version/authority; prevent crossed context.
- [ ] Keep uncertain policies pending; no invented discounts.
- [ ] Reconcile drafts with actual tools/CRM state.
- [ ] Approve recording/text/export/index lifecycle.
- [ ] Run equal-difficulty controlled time/quality/repeat-call comparisons.
- [ ] Separate capacity value from cash benefits and deduct all costs.
- [ ] Keep unmeasured results null; humans own publication/actions.

### Official sources

1. [Microsoft Contact Center workspace Copilot](https://learn.microsoft.com/en-us/dynamics365/contact-center/use/use-copilot-contact-center-workspace).
2. [OpenAI voice task evaluation](https://developers.openai.com/cookbook/examples/audio/voice_agent_evaluation).
3. [Microsoft AI agents/Copilot categories](https://learn.microsoft.com/en-us/dynamics365/contact-center/use/overview-ai-agents-copilot-features).
