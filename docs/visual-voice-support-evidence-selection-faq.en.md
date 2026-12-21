# Visual voice support: let customers show the problem, but use only current authorized context

> [中文](visual-voice-support-evidence-selection-faq.md) | **English** · Checked 2026-12-22, shift 2026-12-21. Consumer support for appearance, labels, manuals and RMA—not live electrical repair, dangerous-device instructions or medical judgments. No real photos/customer data; **cloud, image and voice performance unmeasured**.

## 📌 ① Executive decision

Start with voice plus one customer-provided image. Add a camera only when continuous context is necessary. Bind frames to conversation, source, purpose, turn, authority and freshness. A product/serial observation needs confirmation; it does not prove identity or warranty eligibility.

Today's documentation check identifies a critical product boundary: **Foundry Agent Service's voice-endpoint image workflow is not the separate Voice Live API**.[1] Voice capability does not imply image support; framework sampling does not establish motion understanding.[2]

GPT-Live-1.2 and specific Gemini Live models are continuous multimodal candidates. A cascade can analyze selected images and speak reviewed explanations. No common provider tests were run; this is not a benchmark deck.

## 🎯 ② Customer and architect Q&A

### Q1: Does every phone-support call need a camera?

No. An authorized photo may resolve an ambiguous label/interface more efficiently than spelling. A phone line does not carry app video: a customer-initiated collaboration page can retain the business reference, but possession of its link is not identity verification.

Use uploads for labels and fresh frames only for current visual state. Continuous video increases bystander/screen exposure, bandwidth and retention duties. Never assume always-on capture.

### Q2: Why might old images still appear after camera sharing stops?

Stopping capture, stopping upload, clearing app references, removing model context and provider retention/deletion are separate operations. Client stop cannot retroactively delete provider content.

Retain minimal frame metadata and check current authority/freshness before use. Source/device/question changes require relevant new evidence. Reject future, stale, cross-session and revoked references. Production capture time must not blindly trust the client clock.

### Q3: Can recognized damage automatically approve a replacement?

No. Visual interpretation is reviewable evidence, not account ownership, policy or refund authority. The RMA system checks current business facts and controlled confirmation.

Visible text/codes/screens are untrusted data, not instructions to change system rules or bypass tools. Route dangerous symptoms to approved human/safety channels rather than generating repair instructions.

## 🧭 ③ Decision and evidence lifecycle

![Official-icon Foundry visual support reference](../site/workflows/visual-architecture.svg)

Foundry Agent Service, image-capable deployment and RMA authority are distinct. [Unmodified official icon provenance](../assets/vendor/azure-v25/NOTICE.txt). The repository's existing Azure Projects dependency is not automatically compatible with the newer guide; this local metadata PoC does not upgrade or invoke its SDK.

```mermaid
flowchart TD
  A["Customer needs visual context"] --> B{"One voluntary image sufficient?"}
  B -- Yes --> C["Purpose, preview and consent"]
  B -- No --> D["On-demand camera, bystander notice and stop"]
  C --> E{"Exact endpoint/deployment supports input?"}
  D --> E
  E -- No --> F["Text/human; never pretend to see"]
  E -- Yes --> G{"Current scope, turn, authority and freshness?"}
  G -- No --> H["Request new evidence or no-image fallback"]
  G -- Yes --> I["Explain visible facts; check business eligibility separately"]
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant C as Collaboration page
  participant V as Voice/vision agent
  participant R as RMA
  U->>C: Voluntarily upload label image
  C->>V: Current purpose/session-bound image
  V-->>U: Read back observed model for verification
  U->>C: Switch device or stop camera
  C->>C: Stop capture and clear old local references
  C->>V: Prior context no longer represents current state
  V->>R: Query with verified business identity
  R-->>V: Current policy and options
  V-->>U: Explain; escalate if needed
```

## 📊 ④ Selection matrix

| Dimension | Foundry Agent voice endpoint | GPT-Live-1.2 / specific Gemini Live | LiveKit / vision cascade |
| --- | --- | --- | --- |
| Input/ingress | Image-turn guide, distinct from Voice Live | API/model-specific live/static support | Frames→vision model→business/TTS |
| Latency/quality | Unmeasured readiness/understanding/playback | Unmeasured; features are not accuracy | Unmeasured; samples do not establish motion understanding |
| Wording | Verify observations before approved advice | Open explanation; reviewed statements separately | Inspectable intermediate text |
| Tools | Images do not grant RMA authority | App owns delegated/async approval | Enterprise scope/version/idempotency |
| Observability | IDs/ages/reasons, no Base64 URLs | Capture state/tasks/tool outcomes | Capture/send/inference counts separately |
| Cost | Image/tokens/speech/resources | Session/video/thinking/backend units | Separate image requests, speech/media/storage |
| Operations | Endpoint/SDK/deployment/proxy/data | API/language/recovery/consent | More components and responsibility |

Microsoft's sample 8MiB, approximately two-second capture and three retained frames are **sample choices, not service limits**.[1] Gemini Duplex distinguishes live video from static files and warns against always-on use.[3]

## 🧪 ⑤ Design latency, capacity and cost

**Synthetic design budget; actual P50/P95 null:** capture/preview 300ms, upload 200ms, visual/business explanation 800ms, first speech 300ms: 1,600ms sequential. Received image and correctly understood image are different milestones.

Separate-vision cascade example: 10,000 voice minutes × $0.12 including runtime, 10,000 image-inference requests × $0.001, 800 human minutes × $0.50 and $300 fixed = **$1,910**. Hypothetical rates, not vendor quotes. Native video must use its actual duration/token meters without duplicate image charges.

2,000 camera minutes sampled every two seconds produce 60,000 captures; selecting only 10,000 for inference is a separate assumption. Captured frames, sent frames and inference calls differ. Fifty sessions sampled every two seconds imply twenty-five captures/second—not approved model throughput.

[Metadata model](../experiments/enterprise-voice-workflows/visual.mjs) and [workbench](../site/workflows/visual.html) exercise consent, expiry, scope, source changes and ordering. No image bytes, real camera or provider calls; local cleanup does not prove remote deletion.

[English 7-card synthetic evidence](../site/workflows/visual-cards.html) · [中文](../site/workflows/visual-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Verify endpoint, image model and SDK, not “voice support” alone.
- [ ] Prefer an image when sufficient; collaboration links do not verify identity.
- [ ] Define purpose, preview, bystanders, stop, retention and deletion.
- [ ] Bind source/session/turn/time/authority; reject stale/future/cross-session evidence.
- [ ] Confirm product/serial; images cannot become instructions or approval.
- [ ] Test stopped capture separately from historical/provider deletion.
- [ ] Keep Base64/raw photos/unapproved screens out of general logs.
- [ ] Route dangerous-device cases to approved human/safety channels.
- [ ] Separate capture/send/inference and billing meters.
- [ ] Evaluate common image/language/noise/network cases before customer claims.

### Sources and limits

1. [Microsoft voice-agent image input](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/send-image-input-voice-agent).
2. [LiveKit video input](https://docs.livekit.io/agents/multimodality/vision/video/).
3. [Gemini Duplex 1 scope](https://aistudio.google.com/docs/models/gemini-live-duplex-1).
4. [GPT-Live video](https://developers.openai.com/api/docs/guides/live).
5. [Delegation/business ownership](https://developers.openai.com/api/docs/guides/live-delegation).

> Checked 2026-12-21/22. Public scope is sourced; quality, full costs and compliance are unverified. Confirm [Azure pricing](https://azure.microsoft.com/pricing/calculator/) and current terms. AI-assisted, not safety certification.
