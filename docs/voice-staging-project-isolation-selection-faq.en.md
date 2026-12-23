# Enterprise voice UAT: named staging deployment, separate project or self-hosted test?

> [中文](voice-staging-project-isolation-selection-faq.md) | **English** · Verified 2026-12-24. For support and sales-practice acceptance. Cases and arithmetic are **synthetic**. No deployment, source upload, key listing, credential access or actual business operation occurred.

## 📌 ① Selection summary

**Separating test traffic does not establish credential isolation. Paid staging does not inherit production warmth, graceful redeployment or identical telemetry.**

| Option | Suitable requirement | Boundary still owned |
| --- | --- | --- |
| Same-agent named non-production deployment | Shared-trust, interruptible synthetic testing | Shared secrets, sleep, redeploy disconnects and telemetry differences |
| Separate test project/account design | Separated operator rights, model keys and business data | Verify IAM, keys, tools, quotas and lifecycle; a project name proves none |
| Self-hosted test environment | Owned network, deployment and operational controls | Own isolation, patches, capacity, shutdown and observability |

The [offline workbench](../site/workflows/staging-boundary.html) is a local planning checklist, not a deployment controller. Neither separate projects nor self-hosting automatically establishes compliance, isolation or SLO approval.

## 🎯 ② Questions customers and architects should ask

### Q1: Does a staging deployment stop test code from seeing production credentials?

Current LiveKit documentation says an agent's deployments receive the same set of secrets. Selecting differently prefixed keys by deployment name is an application convention, **not a permission boundary denying that process access to other injected credentials**. Per-deployment secret isolation is still described as planned.[1]

Shared named deployments therefore suit explicitly accepted shared-trust synthetic testing, not a requirement that test code cannot access production credentials. Hard separation needs a separately designed test project/identity/model account and business backend, followed by verification of actual access scopes.

LiveKit documents personal, service-account and agent project keys as having the same project access scope despite different ownership.[5] Ownership type is not automatically reduced privilege. Member removal and credential revocation also differ by key type and need separate lifecycle review. No actual key was generated, inspected or tested here.

### Q2: Why can paid staging cold-start and disconnect a call on redeploy?

Non-production deployments sleep when idle on every plan. Paid production's warm behavior does not carry over. A non-production restart/redeploy immediately disconnects active sessions without production's drain period, and non-production rollback is unsupported.[1][2]

Production rollout/rollback normally gives old instances up to one hour to finish active sessions. That is neither indefinite survival nor automatic business completion.[1][2] Long acceptance sessions and demonstrations need a deliberate lifecycle choice, not an assumption that available staging is uninterrupted staging.

Warm containers, prewarmed child processes, provider connection warm-up and caller-heard first audio remain different states; a base `prewarm()` method may do nothing.[6] No cold-start or first-audio measurement occurred here, and vendor descriptions are not presented as our P95.

### Q3: If scenarios target staging, why verify SDK routing and logs?

The checked named-deployment requirements are Python `livekit-agents>=1.6.0` and Node `@livekit/agents>=1.7.1`. Older SDK workers can register as production: non-production dispatch misses them while they may serve production traffic.[1] **The minimum SDK for another feature, such as simulations, is not necessarily sufficient for deployment namespaces.**

An omitted deployment targets production. An invalid deployment name is rejected, not silently redirected.[1] Review project, agent, deployment, SDK registration and the actual receiving worker together. Do not execute ambiguous default-target commands.

Currently only production emits built-in Agent Insights metrics. Staging needs explicit environment-specific logs/custom telemetry.[1] Missing metrics are not zero errors. Verify whether tools, model accounts, recordings and stores still reach production. Secret updates trigger a restart, so their impact also needs review.[3]

### Capability radar

This round examines **the actual isolation and lifecycle boundaries of named deployments**, not “staging exists, therefore acceptance is complete.”[1] Verification date is not release date. No tenant inspection, deployment drill, isolation test or model inference occurred.

## 🧭 ③ Decision, reference architecture and sequence

![Test environment boundaries](../site/workflows/staging-boundary-architecture.svg)

Azure icons identify optional application components, not LiveKit internals. Preserve the [official icon terms](../assets/vendor/azure-v25/NOTICE.txt).

```mermaid
flowchart TD
  U["Support / practice UAT"] --> I{"Hard credential/operator isolation required?"}
  I -- Yes --> P["Separate test project / identity or self-hosted design"]
  I -- No --> S["Consider same-agent named deployment"]
  S --> L{"Sleep and redeploy disconnects acceptable?"}
  L -- No --> P
  L -- Yes --> R["Verify target, SDK, test backend and telemetry"]
  P --> R
  R --> H["Independent human review; no name-based approval"]
```

```mermaid
flowchart LR
  T["Authorized test operator"] --> R["Exact project / agent / deployment route"]
  R --> A["Voice application under test"]
  K["Reviewed credentials / IAM scopes"] --> A
  A --> B["Synthetic business backend and test data"]
  A --> M["Explicit model account / usage"]
  A --> O["Environment logs and actual client measurements"]
  O --> G["Separate isolation, lifecycle and SLO acceptance"]
```

```mermaid
sequenceDiagram
  participant R as Reviewer
  participant E as Target test environment
  participant B as Test business backend
  participant O as Environment observations
  R->>R: Verify trust boundary, target, SDK and credentials
  R->>E: Execute only after separate authorization (not done here)
  E->>B: Synthetic/permitted test requests only
  E->>O: Record actual worker, version, environment and usage
  R->>E: Exercise sleep/redeploy only in an authorized scenario
  O-->>R: Session outcomes, missing observations and errors, never invented zeros
```

## 📊 ④ Selection matrix

| Dimension | Same-agent named deployment | Separate test project design | Self-hosted test |
| --- | --- | --- | --- |
| First audio / cold start | Sleeps when idle; actual first audio unmeasured | Exact plan/deployment determines behavior, not project name | Own warmth/scaling; actual first audio still needs measurement |
| Voice naturalness | Actual model/voice; unmeasured | Same; a separate key does not improve voices | Same; self-hosting does not imply owning every model |
| Script control | Same-task business acceptance still required | Qualify the exact candidate | Same, plus runtime-version ownership |
| Tools/credentials | Agent secrets shared; prefixes are not access isolation | Verify IAM, model keys, data and operators | Verify networks, secret injection and business access |
| Per-minute cost | Separate plan, compute, inference and test operations | Same, with account/license allocations | Compute, redundancy, operations and external models |
| Operations | Fewer deployment tasks, not all production semantics | More environment, permissions and cost ownership | More patching, scaling, drain and observability |

Named deployment counts are not realtime session quotas: documentation lists Build 0, Ship 2, Scale 5 and Enterprise 5/customizable per agent; sleeping deployments still count.[1] Two deployments do not mean two calls. Some free allowances are shared across a user's free projects, and Enterprise quotas may be workspace-scoped. Separate projects are not a quota-bypass strategy.[4]

## 🧪 ⑤ Test budget per 10,000 business minutes and concurrency

10,000 production voice minutes are background only. This plan independently declares **200 test audio minutes and 12 awake compute hours**, not measured usage or quoted vendor prices.

| Component | Internal assumption | Specified amount |
| --- | --- | --- |
| Test audio allocation | 200 min × $0.10 | $20 |
| Awake compute allocation | 12 h × $0.08 | $0.96 |
| Environment maintenance | Explicit allocation | $300 |
| Specified subtotal | Excludes unpriced items | **$320.96** |

Plan fees, production voice, transport, storage, egress and tax are not assumed free. Platform subscription and complete contract TCO remain `null`. Unknown test minutes also leave this calculation's subtotal `null`. Explicitly zero test audio produces $300.96 but no longer represents the original audio-acceptance workload.

The following only illustrates a **declared concurrent-session pool**: a hypothetical limit of 20, with 18 reserved for production and zero occupied by other tests, leaves 2 test slots. A planned reservation does not create actual provider capacity.

| Test concurrency request | Declared remaining | Local plan result | Actual P95 / stability |
| --- | --- | --- | --- |
| 1 | 2 | Reviewable | Not measured |
| 10 | 2 | Hold; do not silently truncate to 2 and claim the original plan passed | Not measured |
| 40 | 2 | Hold | Not measured |

This is not account quota discovery. RPM/TPM cannot be directly substituted for session slots. Keep unknown limits unknown, and verify shared upstream, workspace and model-account constraints even with separate projects.

[English seven cards](../site/workflows/staging-boundary-cards.html) · [中文](../site/workflows/staging-boundary-cards.zh-CN.html) · [Sealed data](../experiments/voice-application-selection/staging-boundary.en.report.json). Reproduce with `node --test experiments/voice-application-selection/staging-boundary.test.mjs`; [generator](../experiments/voice-application-selection/staging-boundary-reports.mjs).

This late source-only round does not expand the frozen fourteen-topic personal-homepage payload.

## 🛠️ ⑥ Presales and acceptance checklist

- [ ] Separate test traffic, credentials and business-data boundaries.
- [ ] Use shared-secret named deployments only for accepted shared-trust testing.
- [ ] Verify IAM, model accounts, tools and operators in separate projects.
- [ ] Check the actual SDK namespace support, not another feature's minimum.
- [ ] Specify project, agent and deployment; avoid ambiguous production defaults.
- [ ] Do not assume non-production redeploy preserves active sessions.
- [ ] Test paid staging's sleep behavior; warmth and first audio are separate evidence.
- [ ] Distinguish built-in coverage from custom telemetry; missing data is not zero.
- [ ] Review secret updates, member removal and service-key lifecycles separately.
- [ ] Model deployment count, session concurrency and RPM/TPM independently.
- [ ] Separate test/production spend and keep unpriced components explicit.
- [ ] Local plan review is not deployment, isolation, compliance or readiness proof.

### Sources and limits

1. [LiveKit Non-production Deployments](https://docs.livekit.io/deploy/agents/deployments.md): targets, SDKs, secrets, lifecycle, metrics and counts.
2. [Deployment Management](https://docs.livekit.io/deploy/agents/managing-deployments.md): production rollouts, drain and cold starts.
3. [Secrets Management](https://docs.livekit.io/deploy/agents/secrets.md): injection and updates.
4. [Quotas and Limits](https://docs.livekit.io/deploy/admin/quotas-and-limits.md): meters, limits and shared scopes.
5. [Project API Keys](https://docs.livekit.io/reference/api/projects/keys/): project permissions and ownership.
6. [Agent Server Options](https://docs.livekit.io/agents/server/options/): prewarming and lifecycle.

Architecture research only, not a penetration test, actual account inspection or production isolation implementation. Recheck exact versions, accounts, contracts and operational evidence before deployment.
