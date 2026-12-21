# Enterprise voice migration: ACS retirement, Teams support and feature parity are three different decisions

> [中文](voice-platform-lifecycle-cutover-selection-faq.md) | **English** · Checked 2026-12-22. Official lifecycle/capability guidance, synthetic local planning. No tenant eligibility query or migration.

## 📌 ① Executive decision

**Do not choose standalone ACS telephony as an unquestioned long-term default from an old architecture diagram.** The current Microsoft guide distinguishes retiring products from products with breaking changes, with a September 30, 2028 transition deadline.[1]

Number Management Direct Offer, Direct Routing, Rooms and Job Router are among retiring products. Calling SDK, Call Automation, Recording and Audio Streaming are among breaking-change products. Supported Teams-aligned configurations can continue for documented capabilities; attaching Teams does not preserve a retiring product or imply feature parity.

Foundry Speech has its own service/model/API lifecycle, not retirement merely because ACS changes. Select communications ingress, speech models and business orchestration independently. The guide was updated December 9; this is a finding checked today, not a new announcement today.

## 🎯 ② Customer and architect Q&A

### Q1: Is every ACS service already unavailable to new customers?

No. The October 23, 2026 onboarding/expansion restrictions concern retiring services. Supported Teams scenarios with breaking changes can still create required ACS resources. Existing-resource transition rights do not guarantee unlimited expansion.[1]

Check exact resource cohort, existing workloads, product and number eligibility. A price calculator or SDK package existing does not prove the customer can buy a retiring number offer. This local date-only model is conservative planning, not an actual service-enforcement clock.

### Q2: We can join a Teams meeting; does that preserve our real-time voice bot?

Not automatically. The official integration matrix distinguishes TPE Call Automation, client-side Teams Meeting interoperability and Click-to-Call to Teams voice apps.[1]

Meeting participation does not establish server-side recording, streaming or transcription. The TPE matrix documents audio **out** to an application; that alone does not establish bidirectional generated-audio injection.[2] Check every required operation, participant type, SDK, license, resource-account setting and PSTN route.

A documented controlled recognize/play workflow can fit a cascaded assistant; do not promise native full-duplex parity without actual support and testing. An AI or Dynamics webhook alone does not qualify an otherwise standalone ACS workload.

### Q3: Can we point new calls at another provider and declare migration complete?

No. Route new work only after target/rollback acceptance, then drain old calls. Reconcile unresolved transactions against the same business ledger; transfer scheduled-job ownership explicitly; archive required recordings and metadata.

ACS built-in recording files have a 24-hour download window; do not wait until 2028 to export them.[1] Customer-owned Blob files retain their own storage permissions/retention/billing. Number porting and rollback depend on carrier workflows, not a generic promise of zero downtime.

## 🧭 ③ Decision and reference architecture

![Official Azure services and separate lifecycle/cutover boundaries](../site/workflows/migration-architecture.svg)

The generic route-review box is application logic, not a vendor icon. [Official artwork provenance](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  P["Product and required operating lifetime"] --> C{"Retiring / breaking change / separate service?"}
  C -- Retiring --> R["Verify current cohort; replace before deadline"]
  C -- Breaking change --> T{"Exact supported Teams configuration?"}
  T -- No --> A["Alternative CPaaS/contact-center route"]
  T -- Yes --> V["Verify operations, licensing and major SDK"]
  C -- Speech/model --> M["Check its own lifecycle and region"]
  R --> B["Shared business ledger and rollback"]
  A --> B
  V --> B
  M --> B
  B --> D["Route new traffic; drain and reconcile old work"]
```

```mermaid
sequenceDiagram
  participant U as Customer
  participant N as New communications route
  participant O as Legacy route
  participant B as Shared business ledger
  N->>N: Target capability/number/consent/rollback acceptance
  U->>N: New service call
  N->>B: Claim current business ownership
  O->>B: Original uncertain operation reconciles
  B-->>N: Existing outcome, no replay
  O->>O: Drain calls/jobs and archive recordings
  O-->>N: Closure evidence, separate from new-route success
```

## 📊 ④ Selection matrix

| Dimension | Existing ACS transition | Documented Teams/TPE route | CPaaS + Azure speech / LiveKit/Pipecat |
| --- | --- | --- | --- |
| Best fit | Current workload with explicit migration plan | Actual supported Teams/Phone integration | Separately selected enterprise/customer ingress |
| Eligibility | Resource cohort, product, expansion constraints | Exact scenario/operations/participants, license and SDK | Country/number/carrier/platform terms |
| Voice/latency | Current behavior, not long-term feature promise | Recognize/play versus streaming directions verified | Native/cascaded model path tested independently |
| Naturalness/wording | No current measurements | No measured parity; controlled prompts where documented | Natural conversation does not remove business checks |
| Tools/handoff | Keep existing outcomes during transition | Verify each target and queue operation | Own business continuity across providers |
| Cost | Existing usage plus overlap/migration | Voice/model + Teams/Phone/PSTN + implementation | CPaaS/media/model/compute + integration and support |
| Operations | Growing lifecycle risk | Microsoft-aligned governance, narrower scenario scope | More choice, more integration ownership |

LiveKit currently documents US local/toll-free direct numbers in LiveKit Cloud and third-party provider integration.[3] That is not worldwide number coverage or an automatic replacement for every existing carrier/Teams feature. A managed agent is likewise not automatically a carrier or contact center.

## 🧪 ⑤ First-period TCO and cutover capacity

**Synthetic first period:** 10,000 target minutes × $0.12 = $1,200; 2,000 extra legacy overlap minutes × $0.08 = $160; 20 assumed licenses × $15 = $300; 20 engineering hours × $100 = $2,000; export setup $120. **Total $3,780.**

All rates are hypothetical, not Azure/M365/provider pricing. One-time engineering/export and temporary overlap must not be reported as recurring steady-state per-minute fees. Quote actual phone connectivity, licensing, model, number porting, support, storage/retention and taxes separately.

Fifty active old calls and ten new calls are sixty media sessions during overlap, but must not become two business writers for one case. Budget old/new capacity separately. The local model blocks cutover with unresolved writes and prevents a completion claim while legacy calls/jobs/recording chunks or closure evidence remain.

Latency/voice quality/call success/porting downtime are **not_measured**. Use explicit acceptance targets, then measure by old/new route and scenario; a vendor feature table is not an SLA for the whole application.

[Model](../experiments/enterprise-voice-workflows/migration.mjs) · [Workbench](../site/workflows/migration.html). Date-only planning treats the deadline day conservatively; verify exact contractual interpretation instead of assuming a midnight shutdown.

[English 7-card synthetic evidence](../site/workflows/migration-cards.html) · [中文](../site/workflows/migration-cards.zh-CN.html): fixed workflow cases and budgets, not measured model performance.

## 🛠️ ⑥ Launch checklist

- [ ] Inventory exact products, resource cohorts, numbers and existing workloads.
- [ ] Separate retirement, breaking changes and independent Speech/model lifecycle.
- [ ] Do not infer new-customer eligibility from old SDKs or price tables.
- [ ] Map every required Teams operation/participant/media direction to current documentation.
- [ ] Verify major SDK, licensing, resource accounts, number/country and PSTN connectivity.
- [ ] Keep one authoritative business owner and original-attempt reconciliation.
- [ ] Reassign scheduled jobs and preserve current identity/consent.
- [ ] Archive required recording chunks within actual download windows.
- [ ] Accept target and rollback before new traffic; drain old calls separately.
- [ ] Confirm provider closure and full first-period/steady-state cost separately.

### Sources

1. [Current ACS retirement and breaking-change guide](https://learn.microsoft.com/en-us/azure/communication-services/acs-retirement-and-breaking-changes-guide).
2. [TPE capability matrix](https://learn.microsoft.com/en-us/azure/communication-services/concepts/interop/tpe/teams-phone-extensibility-capabilities).
3. [LiveKit telephony and direct-number scope](https://docs.livekit.io/telephony/).

> Checked 2026-12-22. Official lifecycle and capability evidence is strong; customer eligibility, feature parity, real cost, performance and migration success remain unverified. Confirm current [Azure pricing](https://azure.microsoft.com/pricing/calculator/), product terms and scenario-specific support.
