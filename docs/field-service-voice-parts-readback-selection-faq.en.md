# Field-service voice ordering: a recognized part name is not a confirmed SKU, unit or price

> [中文](field-service-voice-parts-readback-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic catalog/candidates only; no real speech or order API.

## 📌 ① Executive decision

**Treat speech as a candidate, the catalog as authority, and readback as confirmation of an exact business draft.** Twelve boxes of ten parts are 120 each; twelve each are not the same order.

Use native voice for natural conversation if appropriate, but route exact identifiers, quantities, units, price/currency and order writes through deterministic business controls. Cascaded STT exposes a text seam; it does not guarantee correct fields.

Current Azure guidance describes runtime phrase lists across supported recognition paths, including Voice Live; it is not custom-model training or a guarantee for every selected model/locale.[1] Deepgram currently documents mid-stream keyterm replacement for Nova-3 and Flux; legacy `keywords` syntax does not apply.[2] These are capabilities checked today, not newly announced today.

## 🎯 ② Customer and architect Q&A

### Q1: If we add the whole catalog to a phrase list, will order mistakes disappear?

No. Hints bias recognition, not product identity or units. Similar-sounding SKUs can remain ambiguous, and excessive vocabulary can affect quality and latency.[1] Use a relevant authorized subset, then resolve against the current tenant/catalog.

Keep “not heard,” “multiple plausible items” and “known item” separate. Do not select the first candidate or use overall WER as proof that critical business fields are correct.

### Q2: Why does a simple “yes” sometimes confirm the wrong quantity?

The confirmation may bind only a transcript or stale summary. Read back canonical SKU, requested quantity/unit, pack conversion, amount/currency and draft revision. Price, quantity or packaging changes require new confirmation.

Do not equate business revision with conversational turn: the next utterance “yes” naturally arrives in a later speech turn. It can confirm the unchanged draft; an actual draft change invalidates it.

### Q3: Can the agent submit once the draft is confirmed?

The order backend must recheck current stock, price, authorization and atomic write semantics. A stock read is not a reservation. Unknown stock is neither zero nor unlimited. This model only returns a plan; it never creates an order.

Separate shipping, substitutions, tax, multi-line orders, returns and inventory reservation. They require explicit business rules beyond this bounded single-line example.

## 🧭 ③ Selection, reference architecture and correction flow

![Official Azure speech and exact business-draft reference](../site/workflows/parts-architecture.svg)

[Official artwork provenance](../assets/vendor/azure-v25/NOTICE.txt). The generic order-service box is a business boundary, not a substitute vendor icon.

```mermaid
flowchart TD
  S["Speech candidate and current request"] --> C{"One exact authorized catalog item?"}
  C -- No --> Q["Clarify SKU; never choose first"]
  C -- Yes --> U{"Quantity and each/box explicit?"}
  U -- No --> Q
  U -- Yes --> D["Current price/stock; normalize base units"]
  D --> R["Read back exact business draft and amount"]
  R --> V{"Same draft explicitly confirmed?"}
  V -- No --> R
  V -- Yes --> B["Authoritative order API revalidates and commits"]
```

```mermaid
sequenceDiagram
  participant U as Technician
  participant V as Voice app
  participant C as Catalog
  participant O as Order backend
  U->>V: Twelve boxes of this part
  V->>C: Exact item, pack size, price and stock
  C-->>V: Ten each/box; 120 each total
  V-->>U: Read back SKU, 12 boxes, 120 each and current amount
  U->>V: Actually twelve each
  V->>V: New business draft; old confirmation invalid
  V-->>U: Read back twelve each and new amount
  U->>V: Confirm
  V->>O: Confirmed draft; backend revalidates atomically
```

## 📊 ④ Selection matrix

| Dimension | Azure Speech cascade | Voice Live / native voice path | Deepgram + LLM + TTS |
| --- | --- | --- | --- |
| Recognition control | Runtime hints/custom endpoint where supported | Verify exact recognition model/path | Nova-3/Flux keyterms by current support |
| Naturalness/first audio | Unmeasured; component seams observable | Unmeasured; natural conversation not field correctness | Unmeasured; model/TTS trade-offs |
| Wording | Approved canonical readback via TTS | Controlled business readback separate from free speech | Canonical draft before TTS |
| Tools | Catalog lookup and exact current draft | Model arguments are untrusted candidates | Same catalog and order gate |
| Data handling | Authorized vocabulary subset and retention | Endpoint/model-specific processing | Keyterms can appear in usage records; review redaction |
| Cost | STT/LLM/TTS + catalog + readback + review | Actual audio/model + tools + corrections | STT/LLM/TTS + hosting/media/review |
| Operations | More explicit seams, more integration | Less pipeline work, still own business correctness | Flexible providers, more component operations |

Azure phrase lists apply at runtime and are not batch-transcription support.[1] Deepgram keyterms replace the whole list during supported mid-stream updates; an empty list clears it. Keyterms are not the weighted legacy `keywords` parameter, and vendor illustrative confidence examples are not this application's measurements.[2]

## 🧪 ⑤ Ten-thousand-minute cost and capacity

**Synthetic:** base conversation 10,000 minutes, excluding extra readback; 2,000 additional readbacks × 18 seconds = 600 minutes. Total 10,600 × $0.11 = $1,166; 1,000 catalog queries × $0.002 = $2; 400 human-review minutes × $0.50 = $200; fixed $250. **Total $1,618.**

All rates/times are hypothetical, not vendor prices. Do not add readback again if already inside billed base minutes. Quote phone transport, storage, inventory reservation, tax and order-system integration separately.

Fifty active voice sessions do not imply fifty concurrent catalog writes. Size reads, confirmations and writes separately; readback extends occupancy and review affects staffing. Actual WER, exact-field accuracy, latency, correction rate and order success are **not_measured**.

Use matched real-audio samples, field-level labels, locale/noise conditions and the actual model/endpoints to compare providers. Local deterministic checks are not speech recognition results or a model benchmark.

[Model](../experiments/enterprise-voice-workflows/parts.mjs) · [Workbench](../site/workflows/parts.html).

[English 7-card synthetic evidence](../site/workflows/parts-cards.html) · [中文](../site/workflows/parts-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Resolve exact tenant/catalog SKU; retain ambiguity rather than selecting first.
- [ ] Verify phrase/keyterm support for the selected model, API and locale.
- [ ] Keep vocabulary relevant, authorized and appropriately logged/redacted.
- [ ] Explicitly distinguish each/box and current pack conversion.
- [ ] Use safe money/quantity units and authoritative currency metadata.
- [ ] Read back SKU, quantity, unit, conversion, amount and business revision.
- [ ] Let normal next-turn confirmation accept an unchanged draft.
- [ ] Reconfirm changed price, quantity, pack, currency or SKU.
- [ ] Revalidate stock/price/authority and idempotency in the real order backend.
- [ ] Measure critical-field errors and corrections; never substitute synthetic pass counts.

### Sources

1. [Azure runtime phrase-list behavior and boundaries](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/improve-accuracy-phrase-list).
2. [Deepgram keyterms, dynamic updates and usage privacy](https://developers.deepgram.com/docs/keyterm).

> Checked 2026-12-22. Official feature boundaries are sourced; real speech accuracy, timing and full cost are unverified. Confirm current [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and provider/model terms.
