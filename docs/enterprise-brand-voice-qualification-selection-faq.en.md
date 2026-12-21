# Enterprise brand voice: recordings are not cloning rights, and consent is not platform eligibility

> [中文](enterprise-brand-voice-qualification-selection-faq.md) | **English** · Checked 2026-12-22. Synthetic asset metadata only; no real voice, talent identity, training upload or cloning. Not legal advice.

## 📌 ① Executive decision

First ask whether a standard licensed voice meets the business need. For a unique brand voice, independently verify **rights/purpose → provider eligibility → exact voice/model quality → current generation/playback scope**.

Azure custom voice is limited-access and requires a recorded talent-consent process.[1][2] ElevenLabs PVC currently permits creating only one's own verified voice; an enterprise holding a talent contract cannot simply treat that as permission to create the talent's PVC on another account. The documented sharing route is separate.[3]

Today's documentation also distinguishes Eleven v4 and realtime-oriented v4 Turbo, warns that a PVC can sound different across versions, and says these variants do not support SSML.[3] This is a capability checked today, not an announcement today or measured quality/latency.

## 🎯 ② Customer and architect Q&A

### Q1: We bought a recording; can we turn it into the company's voice?

A recording purchase, talent consent, training permission, brand-use scope and provider-account eligibility are different. Have qualified reviewers establish permitted languages, channels, purpose, duration and derivative-use terms.

Azure's professional-voice process uses a recorded consent statement and checks the talent against training speech.[2] ElevenLabs IVC requires rights/consent confirmation, while PVC has its own self-verification rules.[3][4] These workflows are not interchangeable, and provider approval is not a legal opinion for every business use.

### Q2: The voice ID stayed the same; why requalify a new model?

The voice/model pair can change accent, pronunciation, delivery, supported settings and output behavior. Pin actual versions and review the real customer scripts, languages and disclosure needs.

Current v4 documentation explicitly differs in supported controls/markup.[3] Do not silently drop SSML or route to an unqualified model. SSML support itself does not prove perfect pronunciation or verbatim audible delivery.

### Q3: If rights expire, isn't deleting the voice record enough?

Stop new synthesis and prevent queued or cached output outside current scope. Check current rights, asset/model revision, content revision, language/channel/purpose and review evidence before replay.

Application disable, endpoint retirement, provider-data requests and application-cache purge need separate receipts. Unknown remains unknown. No workflow can recall words already played or guarantee every downstream distributed copy is erased.

## 🧭 ③ Selection and reference architecture

![Official Azure services and separate brand-voice control boundaries](../site/workflows/brand-architecture.svg)

[Official artwork provenance](../assets/vendor/azure-v25/NOTICE.txt). The rights/retirement boxes are business workflows, not invented service icons.

```mermaid
flowchart TD
  B["Brand voice requirement"] --> S{"Standard licensed voice sufficient?"}
  S -- Yes --> V["Validate style, language, model and terms"]
  S -- No --> R["Review talent/training/use rights and duration"]
  R --> P["Verify actual provider/account eligibility"]
  P --> Q["Qualify exact voice/model and required controls"]
  Q --> U{"Current purpose, scope and rights epoch?"}
  U -- No --> X["Stop generation/replay; reconcile retirement receipts"]
  U -- Yes --> G["Guarded synthesis or reviewed cached playback"]
```

```mermaid
sequenceDiagram
  participant B as Brand owner
  participant A as Asset registry
  participant V as Voice provider
  participant P as Playback app
  B->>A: Reviewed purpose/locale/channel/expiry
  A->>V: Approved and qualified voice/model request
  V-->>A: Generated artifact reference
  B->>A: Rights epoch changed
  P->>A: Request cached playback
  A-->>P: Reject stale scope; do not replay
  A->>V: Separate provider retirement/data process
  V-->>A: Pending/confirmed receipt, not global erasure proof
```

## 📊 ④ Selection matrix

| Dimension | Standard catalog voice | Azure custom voice | ElevenLabs PVC / IVC |
| --- | --- | --- | --- |
| Best fit | Fast launch without unique talent model | Reviewed enterprise brand/talent workflow | Appropriate verified creator/sharing or IVC rights workflow |
| Eligibility | Voice/model/license terms | Limited access and explicit talent-consent process | PVC self-verification differs from IVC consent |
| Naturalness/latency | Unmeasured, test actual scripts | Unmeasured exact endpoint/model | Unmeasured exact variant/voice; marketing is not evidence |
| Wording/tools | Current supported controls and application policy | Qualify actual SSML/pronunciation controls | v4/v4 Turbo no SSML per current documentation |
| Languages/brand | Validate intended locale/style | Training/model/language scope needs review | Cross-language accent/output requires own review |
| Cost | Actual characters/tokens/plan and runtime | Preparation, training, hosting, generation and review | Plan/credits/model/PVC availability, generation and review |
| Operations | Least custom-asset lifecycle work | Strong enterprise integration, rights/endpoint lifecycle remains | Model/version/account-sharing and use-scope governance |

Self-hosting is another architecture option, not an exemption from code/weight/data licenses, rights or serving operations. This research makes no unverified commercial-use claim for a particular open model.

## 🧪 ⑤ First-period cost and capacity

**Synthetic normalized budget:** 10,000 output-audio minutes × assumed $0.06 = $600; recording/preparation $900; training $300; hosting $150; QA 200 minutes × $0.50 = $100. **Total $2,050.**

Output-minute rate is an illustrative normalization, not any provider's billing unit. Real character/token/credit tariffs require actual text/audio density and contract data. Separate one-time preparation/training from recurring hosting/generation and include requalification, privacy operations, media and taxes.

Fifty connected sessions do not imply fifty simultaneous synthesis requests. Size actual speaking demand, endpoint/model quotas and cache behavior; do not use expired rights to improve cache hit rate.

Likeness, MOS, cross-language quality, first audio and training completion time are **not_measured**. Published estimates are not a customer SLA. The local model only checks metadata gates and bounded retirement receipts.

[Model](../experiments/enterprise-voice-workflows/brand.mjs) · [Workbench](../site/workflows/brand.html) · [English synthetic 7-card](../site/workflows/brand-cards.html) · [中文](../site/workflows/brand-cards.zh-CN.html).

## 🛠️ ⑥ Launch checklist

- [ ] Decide whether a standard voice is sufficient before custom creation.
- [ ] Review training and use rights independently from recording possession.
- [ ] Verify actual provider/account/voice-creation eligibility.
- [ ] Distinguish Azure consent, ElevenLabs PVC and IVC rules.
- [ ] Qualify the exact voice/model, languages and controls on real approved scripts.
- [ ] Do not silently remove unsupported SSML or substitute a new model.
- [ ] Bind current purpose/channel/locale/expiry and rights revision to generation.
- [ ] Recheck reviewed cached audio against current content/asset/model/rights.
- [ ] Separate app disable, endpoint/data requests and cache-purge receipts.
- [ ] Never equate tracked receipts with global deletion or recalled speech.

### Sources

1. [Azure custom voice and limited access](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/custom-neural-voice).
2. [Azure professional voice talent consent](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/professional-voice-create-consent).
3. [ElevenLabs PVC verification, sharing and v4 behavior](https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/professional-voice-cloning).
4. [ElevenLabs IVC rights/consent workflow](https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/instant-voice-cloning).

> Checked 2026-12-22. Official scope is sourced; customer eligibility, legal rights, audio quality/timing and actual cost are unverified. Confirm current [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and provider agreements.
