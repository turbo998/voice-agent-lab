# 企业语音平台迁移选型：ACS退役、Teams继续支持与功能对等，是三个不同决策

> **中文** | [English](voice-platform-lifecycle-cutover-selection-faq.en.md) · 2026-12-22核验。官方生命周期/能力文档与本地合成规划；不查询租户资格、不执行迁移。

## 📌 ① 核心选型结论速览

**不要拿旧架构图，把独立ACS电话接入当成无需核验的长期默认方案。** 当前微软指南区分“退役产品”与“发生breaking change的产品”，迁移期限为2028-09-30。[1]

Number Management Direct Offer、Direct Routing、Rooms、Job Router等属于退役产品；Calling SDK、Call Automation、Recording、Audio Streaming等属于breaking-change产品。后者可在文档支持的Teams场景中继续，但接上Teams既不能保留退役产品，也不代表原功能全部对等。

Foundry Speech有独立服务/模型/API生命周期，不因ACS变化就被一并退役。通信接入、语音模型、业务编排应分开选型。官方指南12月9日更新，本条是今天核验的发现，不宣称今天新公告。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：是不是所有ACS服务现在都不能给新客户用了？

不是。2026-10-23起的接入/扩展限制针对退役服务；符合支持范围的Teams breaking-change场景仍可创建所需ACS资源。旧资源的过渡使用权也不等于无限扩容权。[1]

必须核对具体产品、资源批次、既有工作负载和号码资格。有SDK包、有价格计算器，不证明该客户现在能购买退役的号码服务。本地模型仅作日期级保守规划，不模拟服务的真实执法/停服时钟。

### Q2：能加入Teams会议，原来的实时语音机器人就能继续了吗？

不能直接推导。官方矩阵区分TPE Call Automation、客户端Teams Meeting interoperability，以及呼叫Teams语音应用的Click-to-Call。[1]

会议接入不证明有服务器端录音、流音频或转写；TPE矩阵写明把音频从通话**输出**给应用，不等于已经证明可把生成音频双向注入。[2] 每项操作、参与者类型、SDK、许可、resource account、PSTN接入都要核对。

文档明确支持的Recognize/Play可适配受控级联助手；没有证据前不能承诺原生全双工对等。只连接AI服务，或给Dynamics发webhook，也不能自动给独立ACS场景取得长期支持资格。

### Q3：把新电话指向另一个平台，迁移不就完成了吗？

新目标与回退验收后才切新流量，旧通话应原地排空；未知交易继续查原业务台账，预约回拨明确转移owner，必要录音及元数据及时归档。

ACS内置录音临时文件只有24小时下载窗口，不能等2028年才导出。[1] 已存入自有Blob的文件仍遵循自身权限、保留和计费；号码携转及回退取决于运营商流程，不能泛称“零停机”。

## 🧭 ③ 决策、参考架构与切换时序

![官方Azure图标与生命周期/切换边界](../site/workflows/migration-architecture.zh-CN.svg)

路由/能力审查是应用控制逻辑，不是虚构服务图标。[官方图标来源](../assets/vendor/azure-v25/NOTICE.txt)。

```mermaid
flowchart TD
  P["具体产品与所需运行年限"] --> C{"退役 / breaking change / 独立服务？"}
  C -- 退役 --> R["核对现有资格，期限前替换"]
  C -- breaking_change --> T{"是否精确符合受支持Teams配置？"}
  T -- 否 --> A["选择其他CPaaS/联络中心接入"]
  T -- 是 --> V["逐项核对操作、许可和大版本SDK"]
  C -- Speech模型 --> M["核对自身生命周期与地域"]
  R --> B["共享业务台账与回退"]
  A --> B
  V --> B
  M --> B
  B --> D["切新流量；旧会话与业务分别排空核对"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant N as 新通信接入
  participant O as 旧通信接入
  participant B as 共享业务台账
  N->>N: 目标能力/号码/许可/回退验收
  U->>N: 新客服通话
  N->>B: 取得当前业务owner
  O->>B: 核对原未知业务操作
  B-->>N: 返回既有结果，不重复执行
  O->>O: 排空旧通话/任务并导出录音
  O-->>N: 单独的关闭收据，不等于新路由成功
```

## 📊 ④ 多方案横向矩阵

| 维度 | 既有ACS过渡 | 明确受支持的Teams/TPE | CPaaS+Azure语音/LiveKit/Pipecat |
| --- | --- | --- | --- |
| 适用场景 | 当前工作负载且有迁移计划 | 实际符合Teams/Phone集成 | 独立选企业/客户通信接入 |
| 可用资格 | 产品、资源批次、扩展限制 | 精确场景/操作/参与者、许可和SDK | 国家、号码、运营商与平台条款 |
| 首音/语音 | 当前能力不是长期功能承诺 | 分别核验Recognize/Play与流方向 | 独立测试原生/级联模型路径 |
| 自然度/话术 | 当前未测 | 未实测对等；审定话术仅按支持范围 | 自然对话不能替代业务控制 |
| 工具/转接 | 过渡期间保持真实业务结果 | 每种转接目标与队列能力逐项验 | 应用负责跨平台业务连续性 |
| 成本 | 旧用量+并行期+迁移 | 语音/模型、Teams/Phone/PSTN与工程 | CPaaS/媒体/模型/算力、集成与支持 |
| 运维难度 | 生命周期风险增大 | 微软治理整合，具体场景边界更窄 | 选择更广，集成责任更多 |

LiveKit当前文档列明Cloud直供美国local/toll-free号码，并支持第三方接入。[3] 不能外推为全球号码覆盖，或所有运营商/Teams功能的自动替代。托管Agent平台也不天然等于运营商或联络中心。

## 🧪 ⑤ 首期TCO与切换容量

**synthetic首期假设**：目标10,000分钟×$0.12=$1,200；额外旧平台重叠2,000分钟×$0.08=$160；20许可×$15=$300；一次性工程20小时×$100=$2,000；导出配置$120，合计**$3,780**。

以上均非Azure/M365/运营商报价。一次性工程、导出和暂时重叠不能算成长期稳态每分钟费率；真实电话接入、许可、模型、号码携转、支持、存储保留和税费分别询价。

50个旧活跃通话+10个新通话，过渡时是60个媒体会话，但不能变成同一案件的两个业务writer。新旧容量分别预留。本地模型在未知写入未核对时阻止切换；旧通话/回拨任务/录音片段或关闭收据未完成时，不允许宣布迁移结束。

真实时延、音色、接通率和携转停机为**not_measured**。先定义验收目标，再按新旧路由和业务场景测；厂商功能表不是整条应用SLA。

[本地模型](../experiments/enterprise-voice-workflows/migration.mjs) · [交互工作台](../site/workflows/migration.html)。日期级规划对截止日保守处理，具体合同解释需确认，不能推断某时区零点精确停服。

[中文7-Card合成证据](../site/workflows/migration-cards.zh-CN.html) · [English](../site/workflows/migration-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 盘点具体产品、资源批次、号码与现有工作负载。
- [ ] 区分退役、breaking change和独立Speech/模型生命周期。
- [ ] 不由旧SDK/价目表推导新客户购买资格。
- [ ] 每项Teams操作、参与者与媒体方向映射当前文档。
- [ ] 核验大版本SDK、许可、resource account、国家号码与PSTN接入。
- [ ] 同一业务唯一owner，原尝试继续对账。
- [ ] 明确回拨任务owner，并保留当前身份与同意信息。
- [ ] 必要录音在真实下载窗口内完成归档。
- [ ] 切新流量前验目标/回退，旧通话单独排空。
- [ ] 单独确认旧平台关闭及首期/稳态完整费用。

### 来源

1. [ACS退役与breaking-change当前指南](https://learn.microsoft.com/en-us/azure/communication-services/acs-retirement-and-breaking-changes-guide)。
2. [TPE功能矩阵](https://learn.microsoft.com/en-us/azure/communication-services/concepts/interop/tpe/teams-phone-extensibility-capabilities)。
3. [LiveKit电话接入与直供号码范围](https://docs.livekit.io/telephony/)。

> 2026-12-22核验。官方生命周期与能力范围证据充分；客户资格、功能对等、真实费用/性能与迁移成功仍未验证。采购前核验[Azure价格](https://azure.microsoft.com/pricing/calculator/)、产品条款与场景支持。
