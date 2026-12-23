# Returning-customer voice: managed contact memory, application context or authoritative CRM facts?

> [中文](voice-contact-memory-crm-authority-selection-faq.md) | **English** · Checked 2026-12-24. All states/counts are **synthetic**; no real customer, number, audio, CRM access or memory write.

## 📌 ① Executive selection summary

**A brief can reduce repeated intake, but is not identity, a current account fact or a transaction receipt.** Design read/save/clear/future updates and source retention separately.

| Need | Consider | Does not establish |
| --- | --- | --- |
| Approved continuity/preferences | Managed memory or app-owned context | Current identity/authority |
| Web/mobile and precise purpose/object scope | Context behind a trusted gateway | Phone automatic-save support applies to web |
| Current orders/refunds/account results | Authorized business API with freshness evidence | Remembered refund request means refunded |
| Correction/withdrawal/deletion | Per-store lifecycle and receipts | Saving off, clearing a brief and deleting transcripts are equivalent |

The [offline workbench](../site/workflows/contact-memory.html) reviews fixtures, not platform settings/customer operations.

## 🎯 ② Customer and architect Q&A

### Q1: Why isn't matching a contact by phone number enough for sensitive account context?

Retell documents workspace phone-keyed contacts with memory shared across agents.[1][2] That describes a **storage association/scope**, not enterprise authentication. Shared/changed-number business cases still need trusted current-subject, purpose and object binding.

Use approved memory for continuity, not to skip required fresh authentication/confirmation. If product timing cannot enforce restrictions before a read, constrain content or disable that managed path in favor of your gateway. A fixture's `trustedSubjectBound=true` is not actual platform enforcement.

The memory prompt is workspace-wide, not a private agent prompt; edits affect future updates while agent read/save switches remain independent.[1] Do not put internally restricted notes into a shared contact brief.

### Q2: Does disabling saving or clearing memory erase historical data?

No. Retell separates reading/saving. Saving off stops future automatic updates without erasing stored memory; clearing does not disable future saves; prompt edits do not immediately rewrite every record.[1][2] Verify fields, transcripts, recordings, CRM copies and caches separately rather than infer universal erasure.

Automatic saving covers completed phone/SMS conversations, not web calls/chats. ZDR lacks the retained transcript required for that save path; the redacted-retention route uses redacted text. Failed/empty generation retains the prior brief—not a successful refresh.[1] Qualify SMS ending, settings, account and integration details.

### Q3: Why query business systems when synced CRM fields and memory already contain status?

A synchronized snapshot, conversation inference and current business result differ. Retell separates inbound sync, analysis mappings, outbound writes and activity logs; a healthy connection does not establish every field's freshness.[3]

“Requested refund” is not “refund complete”; a remembered address is not confirmation for this delivery. Apply current corrections to the current task; authoritative writes still need their own authorization/approval/results. Verify source version/time and preserve unknown.

### Capability radar

The checked distinctions are **built-in memory versus custom-field merge workflows/units**, and phone/SMS versus web/ZDR boundaries.[1][3] No same-day launch, measured personalization or reduced handling-time claim.

## 🧭 ③ Decision, architecture and sequence

![Memory and business-authority reference](../site/workflows/contact-memory-architecture.svg)

[Official Azure artwork terms](../assets/vendor/azure-v25/NOTICE.txt). Application reference, not a claim about a managed vendor's hosting.

```mermaid
flowchart TD
  A["Returning customer"] --> B{"Continuity or current account facts?"}
  B -- Continuity --> P["Trusted subject, purpose, read path and version"]
  P --> Q{"Managed capability fits actual channel?"}
  Q -- Yes --> M["Approved scoped contact brief"]
  Q -- No or unknown --> C["App-owned context or no read"]
  B -- Account facts --> R["Authorized business API and actual results"]
  M --> L["Separate read/save/correction/clear/source retention"]
  C --> L
  R --> L
```

```mermaid
flowchart LR
  U["Current user/purpose"] --> G["Trusted application gateway"]
  G --> M["Qualified memory read path"]
  G --> B["Authoritative business API"]
  M --> C["Continuity context, not authority"]
  B --> R["Current facts and receipts"]
  E["Approved ended conversations"] --> W["Separate save/merge/backfill"]
  W --> M
  W --> L["Lifecycle, errors and billing"]
```

```mermaid
sequenceDiagram
  participant U as User
  participant G as Gateway
  participant M as Memory path
  participant B as Business system
  U->>G: Continue service, correct details if needed
  G->>G: Verify current subject, purpose and read scope
  G->>M: Read only through qualified approved path
  G->>B: Independently query account/original operation
  B-->>G: Current result or unknown
  G-->>U: Continue and confirm current task, no invented completion
```

## 📊 ④ Selection matrix

| Dimension | Managed memory | App-owned context | CRM/business API |
| --- | --- | --- | --- |
| First speech/read timing | Unmeasured; read timing qualified separately | Unmeasured gateway/store path | Unmeasured; do not silently omit verification |
| Naturalness | Memory does not guarantee voice quality | Same | Not a speech engine |
| Wording/facts | Brief can omit details; fresh confirmation separate | Explicit purpose/version/corrections | Current authorized results with freshness |
| Tools/authority | Phone key is not authentication | Own trusted binding/access controls | Object/action authorization |
| Cost | Save runs/backfill/merges separately | Storage, models, governance, engineering | API/license/operational scope |
| Operations | Less integration, shared-scope/lifecycle review | More flexibility and responsibility | Own authoritative results/facts |

## 🧪 ⑤ Per 10,000 voice minutes: use operation units

10,000 voice minutes are background workload, not a memory-write counter. Counts are independently declared—not every call succeeds or every SMS message updates memory.

| Component | Published component / assumption | Amount |
| --- | --- | --- |
| Billable save runs | 1,400×$0.005/run | $7 |
| Processed backfill conversations | 600×$0.005/conversation | $3 |
| Custom-field merges | 800×$0.005/merge | $4 |
| Write components | Three separate units | **$14** |
| Governance/integration/support | Hypothetical allocation | $600 |
| Enumerated plan | Not complete voice/CRM cost | **$614** |

One contact with multiple backfilled conversations can incur multiple charges.[1] Built-in memory/custom merges can coexist; neither offsets the other automatically. No unverified read, voice/TTS, license or storage price is invented or assumed free; actual full TCO stays null.

Unknown billed run counts keep corresponding totals null. Even zero writes retain the declared $600 allocation. Reads/saves/CRM freshness, personalization and actual retention/deletion at 1/10/40 sessions are unmeasured.

[English 7-card](../site/workflows/contact-memory-cards.html) · [中文](../site/workflows/contact-memory-cards.zh-CN.html) · [Sealed data](../experiments/voice-application-selection/contact-memory.report.json).

Reproduce: `node --test experiments/voice-application-selection/contact-memory.test.mjs`; [generator](../experiments/voice-application-selection/contact-memory-reports.mjs).

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Separate matching key, trusted identity, purpose and authority.
- [ ] Qualify workspace/cross-agent scope, not private-agent assumptions.
- [ ] Enforce before restricted reads; otherwise constrain content/disable path.
- [ ] Track reading, saves, clearing, future updates and other retained stores.
- [ ] Never extend phone auto-save to web, ZDR or active conversations.
- [ ] Failed generation is not refresh; correction is not automatic CRM truth.
- [ ] Query/confirm current business facts and original outcomes independently.
- [ ] Price save runs, processed conversations and merges separately.
- [ ] Keep unknown billing/retention/effects explicit.
- [ ] Fixtures are not production authentication, privacy or erasure evidence.

### Sources and limits

1. [Contact Memory scope, switches, channels, retention and pricing](https://docs.retellai.com/features/contact-memory).
2. [Contacts: clearing, future updates and fields](https://docs.retellai.com/features/contacts).
3. [CRM sync, mappings, merges and activity logs](https://docs.retellai.com/integrations/crm-overview).

> **Checked 2026-12-24.** Component rates are not contract quotes. No customer lookup, memory access, IdP verification or CRM write. AI-assisted research requires business, data, identity, privacy, retention and procurement review.
