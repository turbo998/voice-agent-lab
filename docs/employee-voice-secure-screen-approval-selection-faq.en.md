# Employee voice-assistant FAQ: signed-in conversation, MFA and approval of this action are separate

> [中文](employee-voice-secure-screen-approval-selection-faq.md) | **English** · Verified 2026-12-24. Official identity/tool mechanisms and existing synthetic ticket replay; no real IdP, employee data or external writes.

## 📌 ① Executive selection summary

**Voice understands and prepares; a trusted business surface presents the exact sensitive action; the backend checks current authority and returns one verifiable outcome.** A familiar voice, previous login or spoken yes substitutes for none of these.

Prepare employee equipment-service drafts first. For sensitive data or high-impact actions, use a known enterprise app/site for review and established identity systems for policy-required step-up. Use mature authentication libraries rather than inventing tokens, OTP or voiceprint authentication.

Native, cascaded and managed platforms can all be entrypoints. **The hard gate is actual channel support for user identity, tool authority, exact-draft approval and business receipts—not convincing voice imitation.**

## 🎯 ② Customer and architect Q&A

### Q1: Doesn't joining the company voice room establish business permission?

No. LiveKit tokens govern media operations such as joining/publishing/subscribing and should come from a controlled production backend; they do not automatically grant CRM, procurement or employee-data access.[4] Participant identity is not automatically a verified employee principal.

Copilot Studio also separates who can chat from whether a tool uses maker credentials or the user's connection. For per-user data or delegated work, verify User authentication rather than lending a privileged maker connection to all visitors.[2][3]

### Q2: Does MFA approve every request mentioned earlier?

No. Authentication assurance establishes identity policy; authorization determines whether that principal may perform this action on this resource now; approval establishes intent for the exact draft. Changed amount, resource, recipient or revision needs appropriate new review rather than extending one MFA event indefinitely.

Entra authentication context can require additional policy for sensitive in-app actions, subject to supported user-sign-in applications, configuration and licensing.[1] **Do not hard-code a tenant's context ID or treat an `acrs` claim alone as proof that MFA occurred.** Microsoft notes that an unprotected context can still be issued. Verify actual policy binding, satisfied claims and business authority; use established token-validation libraries.

### Q3: Can a phone-only user read their verification code to the agent?

Do not make the model a collector of passwords, OTP or recovery information. Offer a pending action inside a known enterprise app so users authenticate and review directly. Otherwise retain a draft or use an authorized human process; never silently downgrade to spoken yes.

Copilot Studio's current tool-authentication page lists supported channels including Custom Website and Teams, and unsupported channels including Mobile App and Demo Website. This describes that **specific capability**, not all mobile development or the entire product.[2] Verify telephone/voice channels independently rather than inferring from chat login.

## 🧭 ③ Decision, reference architecture and interaction

```mermaid
flowchart TD
  V["Employee voice request"] --> P{"Restricted data or sensitive action?"}
  P -- No --> R["Authorized read / draft preparation"]
  P -- Yes --> A{"Channel supports required identity and tool authority?"}
  A -- No --> S["Known enterprise app / secure site / authorized human"]
  A -- Yes --> I["Established identity validation; policy-required step-up"]
  I --> C["Trusted UI presents exact draft and business effect"]
  S --> C
  C --> B["Backend checks principal, resource, action, revision and approval"]
  B --> E["Idempotent execution and business receipt"]
```

```mermaid
flowchart LR
  U["Employee voice client"] --> M["Media-session grants"]
  M --> O["Voice agent: understand, retrieve, draft"]
  O --> D["Business draft and operation ID"]
  D --> S["Separate trusted review surface"]
  S --> I["Established IdP / Conditional Access / user connection"]
  I --> B["Business authorization and approval gate"]
  S --> B
  B --> T["Enterprise system and verifiable receipt"]
  T --> O
  O --> U
```

Boxes represent responsibilities, not hand-drawn vendor icons. Keep identity and approval control planes separate from realtime audio data planes; do not place authentication secrets in model context.

```mermaid
sequenceDiagram
  participant U as Employee
  participant V as Voice agent
  participant S as Known enterprise UI
  participant I as Identity/policy
  participant B as Business backend
  U->>V: Prepare equipment-service request
  V->>B: Create unapproved draft
  B-->>S: Exact draft and revision
  U->>S: Inspect and request approval directly
  S->>I: Authentication / policy-required step-up
  I-->>S: Current identity-policy result
  S->>B: Principal-bound approval of this draft
  B->>B: Recheck authority/revision; execute idempotently
  B-->>V: Verified receipt, or unknown pending reconciliation
  V-->>U: Truthful result, never premature completion
```

## 📊 ④ Entry and platform comparison

| Dimension | Native voice + own backend | Controlled cascade + enterprise UI | Managed agent/connectors |
| --- | --- | --- | --- |
| First audio / approval wait | Unmeasured; review time separate | Same; text gate is not approval | Separate platform, identity-window and business completion |
| Naturalness | Actual model listening | Selected TTS and turn behavior | Actual model/voice |
| Wording control | Prompt cannot grant sensitive actions | Fixed readback and screen detail | Independent approval surface required |
| Tools | Minimal grants; backend rechecks | Draft/approve/execute separated | User versus maker connection |
| Per-minute economics | Models/media + waiting + identity integration | Speech + UI/identity/business systems | Platform/models + licenses/connectors + retained work |
| Operations | Own identity/policy integration | More components, clear ownership | Less deployment, channel/permission verification remains |

The selected identity/approval capability must work on the deployed channel. A development token server, demo page or screenshot does not establish production authorization.[2][4]

## 🧪 ⑤ Cost per 10,000 base assistant minutes, waiting and seven cards

**Synthetic budget:** 10,000 base assistant minutes at five minutes/task = 2,000 tasks. Assume 15% need approval: 300 approvals×0.75 wait minutes =225 extra voice-held minutes. Base voice `10,000×USD0.08=$800`; wait `$18`; assumed approval events `300×$0.01=$3`; period identity/policy allocation `$250`; integration allocation `$300`. **Total: USD1,371 per 10,000 base assistant minutes.**

If voice stays connected, actual connected time is10,225 minutes. Do not mix the base denominator and additional wait. Releasing voice while awaiting approval may reduce some runtime, but reconnect, identity recovery, quotas and UX need verification; **do not infer that every supplier stopped charging**.

All rates/waits are assumptions. Quote real identity licensing, connectors, telephone, storage, implementation, support and tax. This is not Entra/Copilot Studio license pricing. Separate active voice, awaiting approval and business execution; 300 approvals/month is not 300 concurrent calls.

The [local replay](../experiments/voice-economics/approval-report.mjs) reuses the [existing Business gate](../apps/retell-demo/server/business.ts) and MemoryStore: reject missing approval, wrong owner, wrong revision and revoked approval; three approved retries create one synthetic ticket. **It is not a new identity service or proof of real MFA, HTTP/CSRF boundaries, tenant isolation or atomic external writes.**

[Sealed result](../experiments/voice-economics/approval.en.report.json) · [English seven cards](../site/economics/approval-cards.html) · [中文](../site/economics/approval-cards.zh-CN.html). Run `node --import tsx experiments/voice-economics/approval-report.mjs`; no server, IdP or telephone calls.

## 🛠️ ⑥ Presales and release checklist

- [ ] Verify room identity, business principal and tool connection separately.
- [ ] Apply user permissions rather than default maker privilege.
- [ ] Use mature identity libraries; keep secrets out of prompts/transcripts/audio.
- [ ] Verify channel support for identity, connectors and authentication UI.
- [ ] Bind real step-up policy; context strings alone are not MFA evidence.
- [ ] Present exact draft, principal, resource, action and revision.
- [ ] Test changes, revocation, expired authority and duplicate execution.
- [ ] Reconcile unknown outcomes before retrying or claiming completion.
- [ ] Define waiting/disconnect/reconnect metering and identity recovery.
- [ ] Validate actual IdP, HTTP boundaries, policies and external systems separately.

### Sources, freshness and daily capability observation

1. [Entra authentication context for sensitive actions](https://learn.microsoft.com/en-us/entra/identity-platform/developer-guide-conditional-access-authentication-context).
2. [Copilot Studio tool authentication and channel matrix](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-enduser-authentication).
3. [Copilot Studio conversation authentication](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configuration-end-user-authentication).
4. [LiveKit frontend tokens and production backend](https://docs.livekit.io/frontends/build/authentication/).
5. [Defender sensitive-action step-up tutorial, updated December21](https://learn.microsoft.com/en-us/defender-cloud-apps/tutorial-step-up-authentication).

**Observed this round:** Microsoft supports policy reevaluation at sensitive actions rather than login alone, and Copilot Studio distinguishes conversation login from tool-user connections. Design per action/channel, not by adding one login before a voice demo. Documentation updates are not necessarily new launches; no tenant was tested.

> **Verified 2026-12-24.** Documented mechanisms/limits are supported; actual policies, licenses, channel suitability and business security remain unverified. Recheck the [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) and identity/platform contracts. AI-assisted; identity and business owners must review deployment together.
