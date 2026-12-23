# Enterprise mobile voice: web, PWA or native? Start with what happens when users switch apps

> [中文](mobile-voice-app-lifecycle-selection-faq.md) | **English** · Checked 2026-12-23. Field-service staff switching between voice help and parts/work-order apps. Architecture and **synthetic** states/costs only; no physical phones, microphone, background continuity or provider performance tested.

## 📌 ① Executive selection summary

**Evaluate web/PWA first for bounded foreground help; own native lifecycle integration when background audio is a genuine requirement.** Neither PWA installation, native SDK selection nor a granted microphone flag establishes universal background availability.

| Need | Consider | Do not assume |
| --- | --- | --- |
| Explicit, short foreground help | Browser/PWA | Hidden pages always disconnect—or always continue |
| Audio while switching work apps | Native iOS/Android or independently qualified cross-platform native | Shared UI qualifies both operating systems |
| Managed devices or restricted capture | Device policy and exact product eligibility | Installed SDK means authorized capture |
| Resume a business task | Current identity, media and original result review | Restored sound renews identity or authorizes order replay |

The [offline workbench](../site/workflows/mobile-lifecycle.html) changes fixture states/allocations, not permissions, recordings, cloud models or business systems.

## 🎯 ② Customer and architect Q&A

### Q1: Why consider native when browsers already support WebRTC?

This compares **application lifecycle responsibility**, not protocol rankings. MDN distinguishes visibility from background scheduling and documents audio/realtime exceptions; hidden does not universally mean disconnected.[1] It also does not guarantee capture under every mobile OS/browser, screen lock or memory condition.

LiveKit Swift separates privacy purpose declarations from background-audio capability setup. Apple describes specific background modes and recommends restraint.[2][3] Native gives integration options plus responsibility for grants, interruptions, device/OS compatibility and release testing—not immunity from suspension.

Native speech models and STT+LLM+TTS cascades both depend on the client lifecycle. A different cloud model cannot grant microphone access or revive a suspended app.

### Q2: Does Android permission-check success establish background startup eligibility?

No. Official guidance says a while-in-use permission check can return granted while creating a service requiring current access in the background remains ineligible. Qualify target and device OS versions against the actual rules.[4] Declaration, user grant, current lifecycle and real capture differ.

No permission bypass or silent background capture is proposed. Use supported user-visible startup/stop and managed-device policies. User denial, pause or end must be respected locally without waiting for cloud billing reconciliation.

Retell's native documentation assigns call creation to the backend and keeps private API keys out of applications. Call connection details are not enterprise identity.[5] Native connectivity, background continuity, business authority and task completion remain separate acceptance gates.

### Q3: Should switching away automatically close cloud sessions and cancel orders?

Do not treat one UI event as three service receipts. Hidden describes visibility—not confirmed cloud closure, final usage or unexecuted orders. Stop local capture/playback when requested, then reconcile server closure/usage; unknown remains unknown.

Returning to the foreground must not replay pending work. Read the original operation, check current identity/scope and confirm the next step. See [business continuation](voice-cross-channel-continuation-selection-faq.en.md); this topic does not reimplement transaction controls.

### Daily capability radar

This round rechecked native platform guides, Retell integration and OS requirements. Latest observed LiveKit releases were Swift `2.21.0` on December 7 and Android `v2.32.0` on December 9—**not December 23 launches**.[6][7] Release metadata establishes neither background behavior nor project compatibility or upgrade benefit. No invented daily breakthrough.

## 🧭 ③ Decision tree, reference architecture and sequence

![Mobile lifecycle and Azure reference](../site/workflows/mobile-lifecycle-architecture.svg)

[Official Microsoft artwork](../assets/vendor/azure-v25/NOTICE.txt) remains unchanged. Azure is an optional reference, not a deployment; application rectangles are not substitute service icons.

```mermaid
flowchart TD
  A["Enterprise mobile voice task"] --> B{"Genuine audio need while switching apps?"}
  B -- No --> W["Evaluate bounded foreground browser/PWA"]
  B -- Yes --> N["Evaluate native / cross-platform integration ownership"]
  W --> Q["Exact device, OS, SDK, grants and enterprise-policy testing"]
  N --> Q
  Q --> E{"Real background-path evidence?"}
  E -- Unknown --> H["Bound foreground or offer text/human help"]
  E -- Yes --> C["User-controlled operation; business/usage stay separate"]
```

```mermaid
flowchart LR
  U["Mobile visibility, permission and capture"] <--> V["Qualified native speech or STT+LLM+TTS"]
  U --> A["Application admission: current user and scope"]
  A --> B["Business API / original-operation ledger"]
  V --> R["Cloud-session / final-usage receipts"]
  U --> O["Minimal lifecycle evidence"]
  R --> O
  B --> O
```

```mermaid
sequenceDiagram
  participant U as User
  participant A as Mobile application
  participant V as Cloud voice
  participant B as Business ledger
  U->>A: Switch work app or end interaction
  A->>A: Respect mode/grants; hiding never starts capture
  A->>V: Request closure separately if ending
  V-->>A: Closure/final usage or unknown
  U->>A: Return to continue
  A->>B: Review current identity and original outcome
  B-->>A: Known result or pending reconciliation, not order replay
```

## 📊 ④ Cross-option matrix

| Dimension | Browser/PWA | Native iOS/Android | Cross-platform native |
| --- | --- | --- | --- |
| First speech/interruption/resume | Unmeasured by browser/OS | Unmeasured, including audio interruptions | Unmeasured separately on both OSs |
| Naturalness | Selected model/TTS and playback | Not inherently improved by native | Same |
| Wording control | Native/cascade and business policy design | Same | Same |
| Tools/identity | Backend admission/current object scope | Connection details are not business identity | Framework adaptation is not identity |
| Cost | Cloud usage, web maintenance, device qualification | Cloud still bills plus native maintenance/QA | Shared development does not remove OS qualification |
| Operations | Browser, permission, lifecycle, errors | Add lifecycle/audio interruption/release ownership | Add framework/plugin/SDK combinations |
| Fit | Explicit bounded foreground service | Real background need with native operating capacity | Existing cross-platform capability and per-OS testing |

LiveKit, Pipecat or Retell does not move OS lifecycle responsibility into a cloud model. Assign identity, tools, session and business observability ownership explicitly.

## 🧪 ⑤ Per 10,000 interactive minutes: never infer free time from hidden UI

**All rates/allocations are hypothetical, not vendor quotes.** Plan 10,000 attended cloud minutes plus 2,000 separately declared billable connection minutes: the explicit input is 12,000, not a number inferred from hidden/mute.

| Component | Foreground-first fixture | Native integration fixture |
| --- | --- | --- |
| Cloud component | Assumed 12,000×$0.08 = $960 | Same declared usage: $960 |
| App maintenance | Assumed $300 | Assumed $500 |
| Device/OS qualification | Assumed $500 | Assumed $1,200 |
| Support | Assumed $200 | Assumed $300 |
| Enumerated plan | **$1,960** | **$2,960** |

These are different explicit implementation allocations, **not proof native is always costlier or web always cheaper**. Complete telephony/model/storage/governance/contracts and actual TCO remain `null`. Only independently confirmed 10,000 billed minutes in the same budget scope produce $1,800 in the first fixture; the $160 difference comes from metering, not app switching.

Unreconciled usage keeps `finalSpecifiedPlan=null` even when $1,960 can be enumerated. Unknown minutes/rates remain null, not zero. Concurrency at 1/10/40, background continuity, resume timing, power and user outcomes are unmeasured.

[English 7-card](../site/workflows/mobile-lifecycle-cards.html) · [中文](../site/workflows/mobile-lifecycle-cards.zh-CN.html) · [Archived synthetic inputs/results](../experiments/voice-application-selection/mobile-lifecycle.report.json).

Reproduce: `node --test experiments/voice-application-selection/mobile-lifecycle.test.mjs`. The [generator](../experiments/voice-application-selection/mobile-lifecycle-reports.mjs) records input hashes. Static browser checks do not establish mobile product performance.

## 🛠️ ⑥ Presales and production acceptance checklist

- [ ] Specify foreground-only versus genuine background requirements.
- [ ] Separate user grants, current OS eligibility, capture and visible stop controls.
- [ ] Test exact device/OS/browser/SDK and enterprise policies, no universal background guarantee.
- [ ] No permission bypass, silent wake or disabled protections.
- [ ] Test switching, screen lock, revocation, audio interruptions and return behavior.
- [ ] Keep private credentials backend-side; connection details are not enterprise identity.
- [ ] Reconcile media, current identity, original business result and final usage separately.
- [ ] Read uncertain original operations before any retry; no automatic replay.
- [ ] Source billed-minute inputs independently of hidden/mute.
- [ ] No unsupported latency, power, availability or full-TCO commitments.

### Sources, freshness and limitations

1. [MDN visibility, scheduling and audio/realtime exceptions](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).
2. [LiveKit Swift permissions/background audio](https://docs.livekit.io/transport/sdk-platforms/swift/).
3. [Apple background-mode scope and restraint](https://developer.apple.com/documentation/xcode/configuring-background-execution-modes.md).
4. [Android service startup and while-in-use restrictions](https://developer.android.com/develop/background-work/services/fgs/restrictions-bg-start).
5. [Retell native integration/backend setup responsibilities](https://docs.retellai.com/deploy/native-web-call).
6. [LiveKit Swift 2.21.0](https://github.com/livekit/client-sdk-swift/releases/tag/2.21.0).
7. [LiveKit Android v2.32.0](https://github.com/livekit/client-sdk-android/releases/tag/v2.32.0).

> **Documented boundaries, unverified combined deployment.** Verification is not a release date. No physical-device, actual grant, cloud-bill or production-outcome evidence is claimed. AI-assisted research requires mobile, business, identity, privacy, operations and procurement review.
