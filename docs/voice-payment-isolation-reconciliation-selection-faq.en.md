# Voice payments: pausing recording is not isolation, and a saved payment method is not a paid invoice

> [中文](voice-payment-isolation-reconciliation-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic business-state model; no payment credentials, calls or transactions. Not compliance or financial advice.

## 📌 ① Executive decision

Let the voice agent explain the invoice and hand off to a dedicated collection boundary. Prefer a hosted payment page when appropriate; if collecting during a call, isolate every model, transcription, recording, analytics and human-monitoring path before requesting sensitive input.

**A recording pause is one control, not proof of end-to-end isolation.** A payment token, authorization, capture, paid invoice and final bank settlement are different facts. Speak only the result verified by the payment and business backends.

Current Twilio documentation distinguishes `charge` from `tokenize`: omitted/zero `chargeAmount` tokenizes, not charges. It also documents specific IE1/AU1 connector availability.[1] This is a capability observed today, not a claim that it launched today.

## 🎯 ② Customer and architect Q&A

### Q1: Can the agent just listen to a card number after recording is paused?

Do not design this as a normal LLM tool. Recording, model input, streaming transcription, analytics, agent monitoring and downstream logs are separate consumers. Muting output does not detach input.

A hosted page keeps intentional credential entry outside the voice flow, but cannot guarantee a caller never volunteers sensitive speech. Use clear instructions, minimized retention and a tested incident path. An isolated in-call collector requires actual topology and failure testing, not boolean configuration claims.

### Q2: The browser returned “success”; may the agent say “paid”?

No. Confirm current tenant, invoice, version, amount, currency and payment attempt against trusted backends. Do not accept client query parameters, model assertions or raw unverified callbacks as payment evidence.

Tokenization saves a payment method; authorization reserves spending capacity; capture submits/records a charge according to the provider contract. A captured attempt still requires invoice reconciliation. Neither a paid invoice nor capture proves irrevocable final bank settlement.

### Q3: What if the customer changes the invoice or the result times out?

Do not blindly create another charge. Reconcile the original attempt and current business state. An old-version successful charge is still financial activity to account for, not an event to discard because the current conversational turn changed.

Separate a receipt projection from transaction execution. Refunds, reversals, partial payments and chargebacks need their own business rules; this local example does not implement them.

## 🧭 ③ Selection and reference architecture

![Official Azure reference with independent payment collection](../site/workflows/payment-architecture.svg)

The PSP box is an application boundary, not an invented vendor icon. Azure services do not certify the entire payment flow. [Official artwork provenance](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  I["Current trusted invoice and customer request"] --> P{"Existing pending/unknown attempt?"}
  P -- Yes --> R["Reconcile original attempt; no new charge"]
  P -- No --> C{"Hosted or fully isolated collection?"}
  C -- No --> X["Do not collect sensitive input"]
  C -- Yes --> S["Dedicated PSP collection"]
  S --> V["Verify payment backend and current invoice"]
  V --> T{"Token / authorized / capture / invoice paid?"}
  T --> A["Speak only the verified state; settlement distinct"]
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant V as Voice app
  participant B as Invoice backend
  participant P as Hosted PSP
  U->>V: Pay this invoice
  V->>B: Current invoice/version/amount/currency
  B-->>V: Confirmed immutable request
  V-->>U: Enter details only in dedicated payment flow
  U->>P: Independent payment entry
  P-->>B: Provider evidence, verified server-side
  V->>B: Reconcile current invoice and original attempt
  B-->>V: Capture exists; invoice update pending
  V-->>U: Payment is being confirmed, not yet marked paid
```

## 📊 ④ Selection matrix

| Dimension | Azure voice + hosted PSP | Twilio Pay + connector | Framework/managed voice platform |
| --- | --- | --- | --- |
| Collection | App-selected hosted boundary | Dedicated in-call collection; connector/mode scope | Must integrate an appropriate collector |
| Voice naturalness/first audio | Unmeasured; natural conversation outside payment | Payment prompts differ from open conversation | Model choice does not prove isolation |
| Wording | Approved invoice facts and current ledger | Tokenize/charge outcomes must be distinguished | Tool return is not business truth |
| Tools | Invoice confirmation and original-attempt reconciliation | Verify connector/account/region/language and outcomes | Check retries, export and callback semantics |
| Isolation | Intentional credential entry outside model | Verify all parallel consumers and PCI requirements | Recording toggle alone is insufficient |
| Cost | Voice/runtime + PSP + operations + recovery | Telephony/Pay/connector/processor + operations | Platform/model/media/collector/processor |
| Operations | Own identity, state and reconciliation | Less collection integration, same business duties | Validate contractual scope and observability |

Azure recording APIs support pause/resume, but that is not model-input isolation.[2] Current ACS retirement/breaking-change guidance also constrains standalone telephony selection; do not treat historical ACS diagrams as new-customer eligibility.[3]

Twilio's Pay Connector guide requires PCI Mode and warns that account-wide log redaction cannot be undone. Review the account boundary before enabling it; no account configuration was changed in this research.[4]

## 🧪 ⑤ Ten-thousand-minute planning budget

**Synthetic assumptions:** 10,000 voice/runtime minutes × $0.12 = $1,200; 2,000 billed transactions × $0.10 = $200; $40,000 gross payment volume × 2% = $800; fixed operations $300; human reconciliation 500 minutes × $0.50 = $250. **Total $2,750.**

All rates are invented planning inputs, not Azure/Twilio/PSP prices. Gross volume itself is not a cost; only modeled fees are. Failed-attempt fees, refunds, disputes, taxes, phone transport, licenses and minimum commitments need explicit quote lines and must not silently become zero.

For 50 voice sessions, payment collection concurrency is the observed fraction actually collecting, not all 50 by default. Capacity must cover separate collectors, invoice APIs and reconciliation workers. Little's law needs measured arrivals/duration; neither is measured here.

A synthetic 650ms acknowledgment budget (350ms endpointing + 300ms first audio) says nothing about customer entry time or processor completion. Payment confirmation latency is **not_measured**; never promise success to satisfy a response-time target.

[Model](../experiments/enterprise-voice-workflows/payment.mjs) · [Workbench](../site/workflows/payment.html). No actual payment, callback verification, isolation or PCI assessment occurs. This is architecture research, not a model benchmark.

[English 7-card synthetic evidence](../site/workflows/payment-cards.html) · [中文](../site/workflows/payment-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Confirm invoice tenant/version/amount/currency before collection.
- [ ] Distinguish consent to discuss an invoice from payment authorization.
- [ ] Select hosted or demonstrably isolated collection.
- [ ] Verify every model/transcript/recording/analytics/monitoring consumer.
- [ ] Keep raw credentials out of prompts, tools and operational traces.
- [ ] Authenticate provider evidence using established integrations, server-side.
- [ ] Separate tokenization, authorization, capture, invoice reconciliation and settlement.
- [ ] Reconcile uncertain/changed-invoice attempts before any retry.
- [ ] Test partial payments, refunds, disputes and disconnect recovery separately.
- [ ] Verify actual product lifecycle, region/connector support, contracts and total cost.

### Sources

1. [Twilio Pay modes, regions, connectors and outcomes](https://www.twilio.com/docs/voice/twiml/pay).
2. [ACS recording controls and current scope](https://learn.microsoft.com/en-us/azure/communication-services/concepts/voice-video-calling/call-recording).
3. [ACS retirement and breaking-change guide](https://learn.microsoft.com/en-us/azure/communication-services/acs-retirement-and-breaking-changes-guide).
4. [Pay Connector prerequisites and irreversible PCI Mode](https://www.twilio.com/docs/voice/tutorials/how-capture-your-first-payment-using-pay).

> Checked 2026-12-22. Product statements use official documentation; implementation, compliance, payment success, timing and real cost are unverified. Confirm current contracts and the [Azure calculator](https://azure.microsoft.com/pricing/calculator/).
