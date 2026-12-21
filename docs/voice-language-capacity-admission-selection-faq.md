# 企业多语种语音容量选型：新连接速率不是并发，媒体配额也不是模型容量

> **中文** | [English](voice-language-capacity-admission-selection-faq.en.md) · 核验：2026-12-22。AI辅助方案研究。只读规划与合成负载，不查询客户订阅，不修改现有trial运行限额；真实承载/排队P95/模型效果未测。

## 📌 ① 核心结论速览

**语种兼容、连接创建速率、媒体连接数、模型处理量、业务任务池、人工回退与支出预算分别准入。** 不能拿页面中的一个“100”承诺100并发，也不能把未知配额当零或无限。

当前Azure官方文档列Voice Live S0每资源100新连接/分钟、每会话≤60分钟，并明确**没有单独的并发会话配额**；实际同时会话还依赖时长与底层模型部署限制。[1] LiveKit Inference则分别约束STT/TTS/realtime连接与LLM RPM/TPM，媒体额度不是推理额度。[2] 这些不是本客户已批准容量。

本仓库已有真实trial预算预留逻辑，保留其reserved/active/uncertain口径不变；新工作台只解释生产选型维度，不提高本地或云端限额。

## 🎯 ② 客户与架构师Q&A

### Q1：100新连接/分钟为何不能直接写“100并发”？

速率控制新建；并发衡量仍活跃的会话。会话长度、重连、模型token、电话创建速率和后端等待都会改变占用。100/min不是100 simultaneous，也不能只乘最长60分钟推导可保障6,000会话。

先核对当前资源/项目/工作区、型号、地区、套餐和获批限额，再用实际分布负载测试。生成新API key不增加项目配额；Gemini文档明确项目级限额同时约束多维度，并另有支出速率限制。[3]

### Q2：客户切到某个长尾语种，主路径还有空位，为什么要拒绝？

该语种的STT、判停、LLM、TTS、工具术语与人工出口可能没有完整验证。媒体空位不证明业务可服务。语种路径pending/unsupported时，提供已批准文本/人工/回拨，不静默改英语，也不把“听得懂”当“可以执行退款”。

多语种模式也可能共享同一模型池。LiveKit文档说明Nova-3 multilingual计入Nova-3额度，而非按账单行独立拥有新额度。[2] 复制模型别名或语种配置不能增加实际容量。

### Q3：拥塞时直接burst，是否比人工回退便宜？

要看真实计费与业务质量。Retell官方文档区分工作区并发、CPS、入站预留与burst，burst附加费适用于**在burst开始的整通电话时长**，不是仅超限秒数。[4] 不能在本地计算器里只对高峰那几十秒加价。

人工回退也要真实可接听、有上下文回执和队列时限；不是通话平台显示可转接就算容量。准入后先原子预留预算/槽位，再创建；创建结果未知继续占用并对账，不提前释放造成超卖。

## 🧭 ③ 多维准入决策与参考架构

![官方Azure图标的语音准入参考](../site/workflows/admission-architecture.zh-CN.svg)

APIM不自行实现业务预算事务；应用准入控制器负责核对快照与原子预留，Cosmos DB是可选持久化，业务队列与人工队列分开。[官方图标许可](../assets/vendor/azure-v25/NOTICE.txt)。

```mermaid
flowchart TD
  A["请求新语音会话"] --> L{"目标语种全链路已验证？"}
  L -- 否 --> F["已批准文本/人工/回拨"]
  L -- 是 --> Q{"新建速率、媒体、模型、业务池快照已核对？"}
  Q -- 未知/过期 --> V["刷新与核对，不猜可用容量"]
  Q -- 是 --> H{"要求的人工预留和费用上限满足？"}
  H -- 否 --> F
  H -- 是 --> R["原子预留应用资源与预算"]
  R --> C["创建供应商会话"]
  C --> U{"创建/结束回执可确认？"}
  U -- 否 --> K["保留uncertain预留并对账"]
  U -- 是 --> S["按真实生命周期结算"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant A as 准入
  participant P as 配额与预算台账
  participant V as 语音供应商
  U->>A: 请求支持的语种
  A->>P: 核对独立单位并原子预留
  P-->>A: 预留回执或明确拒绝
  A->>V: 创建会话
  alt 创建已确认
    V-->>A: 实际会话ID
    A-->>U: 开始服务
  else 结果未知
    A->>P: 标uncertain，不释放
    A-->>U: 说明等待/人工出口
  end
```

## 📊 ④ 平台横向矩阵

| 维度 | Azure Voice Live | LiveKit Inference / 自建Pipecat | Retell / Gemini等托管模型 |
| --- | --- | --- | --- |
| 接入与额度单位 | 新连接/min、会话时长、底层部署模型 | 媒体、逐模型连接、LLM RPM/TPM；自建另核供应商 | 工作区并发/CPS/burst，或模型/项目多维限额 |
| 首字/自然度 | 未测；拥塞与实际语种单列 | 未测；STT/LLM/TTS及排队分别测 | 未测；不能由付费套餐推断质量 |
| 话术可控性 | 过载明确出口，不播虚假成功 | 自定义降级，但不能绕过语种验证 | 验证实际fallback与受控播报 |
| 工具/业务容量 | 模型配额不包含CRM池 | 应用需协调全部组件 | 托管通话仍受企业后端/人工容量 |
| 可观测性 | 连接拒绝、模型限流、业务排队分开 | 逐模型/语种/阶段原因码 | 核对workspace/project与实际调用meter |
| 每分钟成本 | 实际模型与音频/token、通道 | 媒体/模型/算力/运行与多池费用 | 平台/模型/电话、burst整通时长或支出速率 |
| 运维难度 | 减少集成，不免容量治理 | 责任最多、可按语种定制 | 平台代运行，账户与超限策略仍需治理 |

## 🧪 ⑤ 容量模型、延迟预算与TCO

平均到达20通/分钟、平均4分钟得到80**平均**活跃通话，不是P95容量或获批限额。新建突发、重连、工具请求和人工升级应分别压测。控制器对**一条新请求**检查每个约束，不把RPM、token、槽位直接取`min()`合成“总并发”。

**合成准入预算**：快照读取100ms、策略核对50ms、原子预留150ms、会话创建700ms、可听首音300ms=1,300ms顺序预算。它不包含交互式登录/人工排队，也不是实测SLA；快照过期或未知时不能成功形态回退。

**每万分钟synthetic**：语音+运行$0.12/min、人工溢出1,000分钟×$0.50、固定$300、容量预留规划$50，合计**$2,050**。费率不是供应商报价；号码、税、许可、录音、额外token、重连和等待另计。

Retell公开burst附加$0.10/min仅作单位解释：若500分钟通话在burst模式开始，则可能附加$50，不能只按其“超限片段”算。本方案默认不启用任何实际burst、扩额或付费能力；合同与具体通话类型需核对。[4]

[只读准入模型](../experiments/enterprise-voice-workflows/admission.mjs)和[交互工作台](../site/workflows/admission.html)显式展示unknown、rate/model/人工缺额和未支持语种；**推荐reserve_then_create不代表已经预留**。生产可复用仓库[trial预算实现](../apps/retell-demo/server/budget.ts)的事务预留/uncertain思路，但不能把试验固定限额当生产配置。

[中文7-Card合成证据](../site/workflows/admission-cards.zh-CN.html) · [English](../site/workflows/admission-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 每项quota写清单位、scope、模型/地区、当前批准值与核验时间。
- [ ] 连接速率、媒体/模型并发、RPM/TPM、支出速率与业务池分别限流。
- [ ] unknown与过期快照不变成零或默认无限容量。
- [ ] 每语种验证完整路径、术语与人工出口，不静默默认英语。
- [ ] 同模型别名/多语种共享池按官方口径计量。
- [ ] 原子预留后才创建，unknown创建不提前释放。
- [ ] 人工预留是真实可接听容量，不只是转接API存在。
- [ ] 超限/队列超时有明确文本、回拨或人工服务出口。
- [ ] burst、重连、静默/等待、多腿与模型token费用单列。
- [ ] 用客户峰值、长会话、重连与语种混合测试后，才承诺并发和SLA。

### 官方来源

1. [Azure Speech/Voice Live quotas](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-services-quotas-and-limits)。
2. [LiveKit Cloud与逐模型配额](https://docs.livekit.io/deploy/admin/quotas-and-limits/)。
3. [Gemini项目/模型与支出速率限额](https://aistudio.google.com/docs/rate-limits)。
4. [Retell concurrency、CPS、入站预留与burst](https://docs.retellai.com/deploy/concurrency)。

> 2026-12-22核验。官方文档范围有来源，但没有读取客户账户获批限额或实测承载。Azure价格/地区/配额可能变更，采购前核对[Pricing Calculator](https://azure.microsoft.com/pricing/calculator/)和当前资源配置。
