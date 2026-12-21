# 企业语音客服RAG选型：相关引用不是业务授权，适用政策也不总是最新版

> **中文** | [English](voice-rag-policy-publication-selection-faq.en.md) · 2026-12-22核验。AI辅助方案研究；本地合成元数据，不调用真实搜索/身份/模型。实际检索、权限同步、语音准确率与时延未测。

## 📌 ① 核心结论速览

**先在查询时限制可见内容，再核对业务适用性，最后草拟语音解释。** 文档很相关、有引用、更新时间很新，都不证明客户有权看到，也不证明其市场/产品/订单适用。

不要把“最新发布”直接当“这笔旧订单应适用的政策”。适用版本和判定日期由权威业务系统选择；当前身份/权限仍须重新核对。政策/权限或客户意图变化后，旧缓存和晚到回答不能继续播放。

当前官方文档细分Foundry IQ（Azure AI Search）的原生权限过滤、应用security filters与preview特征：部分ACL来源和2026-10-01 API已GA，Purview sensitivity label enforcement仍标preview。[1] 不能把一个GA标题外推为所有权限/数据源/图片功能均生产可用。

## 🎯 ② 客户与架构师Q&A

### Q1：模型已引用“退货30天”，为什么还会答错？

可能引用了另一市场、产品、源语言、未批准草稿，或不同订单日期适用的版本。检索相关性是寻找候选，不是业务判定。业务上下文应包含市场、产品、权威适用版本、as-of日期和当前权限。

两份当前适用且获批的事实若互相矛盾，不应取top-one强答；先人工核对或查权威业务系统。引用只证明答复有所依据，不证明依据正确、适用或答案忠实引用。

### Q2：把权限字段放进索引，就算完成文档授权了吗？

不算。微软security-filter文档明确：普通字符串filter本身不是身份认证/授权；应用必须从可信身份取得principal/grant，并在每次查询正确应用。[2] 原生权限方案也有实际API、数据源、权限同步与支持子集。

**未授权正文不能先发给LLM，再靠提示词/答案过滤补救。** 本地PoC只演示元数据一致性，不执行真实认证或ACL。权限字段不能由普通文档正文、富化结果、模型参数或用户自报授权。

### Q3：电话聊到一半政策或权限更新，如何不播旧结论？

缓存键至少绑定业务适用政策、市场/产品、获准源语言和当前权限版本。回答计划带源turn与证据引用；权限变化要求重新查询，客户改口丢弃旧计划。订单历史适用条款与当前服务政策不同，应由业务规则选择，不盲目替换为最新版本。

慢检索时可先事实性安抚，但不得先说“已批准退款”。原生语音、级联和托管知识库都须遵守同样业务边界。LiveKit等框架支持外部RAG工具，不自动提供企业当前权限和政策发布治理。[3]

## 🧭 ③ 决策、参考架构与政策切换

![官方Foundry IQ图标的语音政策RAG参考](../site/workflows/policy-architecture.zh-CN.svg)

该图是Azure参考选项，Foundry IQ查询权限、应用业务适用性与实际退款系统是不同边界；APIM不自行实现政策真假判断。[官方图标许可](../assets/vendor/azure-v25/NOTICE.txt)。

```mermaid
flowchart TD
  A["客户业务问题"] --> P{"当前身份与查询权限链已验证？"}
  P -- 否 --> Q["先修复权限查询，不向模型暴露内容"]
  P -- 是 --> B["权威业务系统确定适用版本/日期/市场/产品"]
  B --> R["取获准且适用的证据，保留引用"]
  R --> C{"必需事实齐备且不冲突？"}
  C -- 否 --> H["明确不确定，重查或人工"]
  C -- 是 --> V{"当前权限版本与turn仍匹配？"}
  V -- 否 --> X["废弃旧计划，重新查询"]
  V -- 是 --> E["草拟可核对解释；业务动作另确认"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant V as 语音Agent
  participant B as 业务/权限控制
  participant S as 获准检索
  U->>V: 这笔订单可以退吗
  V->>B: 当前身份、订单与市场
  B-->>V: 适用v2和订单判定日期，不一定是最新v3
  V->>S: 按当前权限与业务范围查询
  S-->>V: v2获准事实及引用
  B-->>V: 权限版本发生变化
  V->>V: 不播旧回答，重新授权查询
  V-->>U: 准确解释当前可核对结果
```

## 📊 ④ 主要方案矩阵

| 维度 | Foundry IQ / Azure AI Search | LiveKit/Pipecat+自建RAG | 托管Agent知识库 |
| --- | --- | --- | --- |
| 接入与权限 | 按具体原生ACL或应用filter模式配置 | 工具可编程，企业负责可信身份与查询范围 | 上传知识不证明每用户/文档权限；逐项验证 |
| 首字/检索效果 | 未测；授权、查询、解释与首音分别量测 | 未测；源同步、模型/工具与播放分开 | 未测；不能将知识库命中率当业务成功 |
| 话术可控性 | 保留引用，适用性/冲突由业务控制 | 显式事实快照、审定片段与当前turn | 验证引用、受控条款和旧知识失效 |
| 工具/状态 | 搜索不批准退款、资格或交易 | 业务确认/幂等与内容解释分离 | 平台function calling不等于业务授权 |
| 可观测性 | 权限版本、适用政策、来源与重查原因 | 最小化trace，不保存未授权正文 | 导出源/版本、更新/删除与工具事实核对 |
| 成本 | 索引、查询/规划、embedding、模型与运营 | 数据/模型/GPU、运行与治理人力 | 套餐、知识库、模型、通道与服务费 |
| 运维难度 | 减少检索组件，仍需数据源与业务规则 | 最可控也承担最多责任 | 交付较快但受权限/导出/生命周期限制 |

Agentic retrieval的查询规划与classic hybrid/semantic retrieval也不同；不因使用“Agentic”就免除权限、业务版本或事实核对。[4]

## 🧪 ⑤ 每万分钟、时延与来源发布冻结

**synthetic**：语音/运行10,000分钟×$0.12、额外5,000查询×$0.003、索引规划固定$200、更新处理$50、人工核对500分钟×$0.50，合计**$1,715**。费率不是Azure报价；额外embedding/reindex、存储、媒体、税、许可需按实际合同补充，不默认为零。

**合成预算**：判停350ms、获准检索500ms、草拟解释300ms、可听首音300ms，共1,450ms，不是实测P95。权限重查或证据冲突时，应明确等待/人工出口，而不是通过跳过检查满足延迟数字。

容量区分语音会话、检索请求、索引更新和人工核对。50会话每分钟2次查询=100 query/min只是需求算例；Agentic规划可能产生更多子查询。实际token、配额和数据源吞吐需测，不能只看媒体并发。

[本地证据模型](../experiments/enterprise-voice-workflows/policy.mjs)和[工作台](../site/workflows/policy.html)检查范围、适用日期/版本、当前权限、旧turn、缺证据和冲突；不执行真实ACL或生成答案。

本专题同时归档[本班公开来源元数据](../experiments/enterprise-voice-workflows/source-checks.json)：观察窗口于05:15冻结，保留原始时间/HTTP状态/哈希而不保存完整页面。**hash、Last-Modified、HTTP200均不是政策真实性、服务可用性或模型性能证明**；文档语义仍需读原文复核。发布包须绑定实际Git revision与完整相对依赖，不能把早期草稿验收套用到新版本。

[中文7-Card合成证据](../site/workflows/policy-cards.zh-CN.html) · [English](../site/workflows/policy-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 确认查询权限来源、API/数据源范围与GA/preview边界。
- [ ] 身份和grant来自可信控制面，普通正文/富化/模型不能自报。
- [ ] 内容在进入LLM前已按权限裁剪，不能靠事后答案过滤补救。
- [ ] 权威业务系统确定适用版本与日期，不一律强推最新版。
- [ ] 市场、产品、源语言、批准状态与生效区间共同核对。
- [ ] 缺失或冲突的必需事实明确重查/人工，不取top-one硬答。
- [ ] 权限/适用范围/turn变化使旧缓存和回答失效。
- [ ] 引用只支持解释，不授予退款/业务写入权限。
- [ ] 索引更新、子查询、模型、人工治理与媒体费用完整核算。
- [ ] 最终发布按实际revision/依赖与真实检查收据验收；云/模型缺测保持null。

### 来源

1. [Document-level access控制与能力范围](https://learn.microsoft.com/en-us/azure/search/search-document-level-access-overview)。
2. [Security-filter pattern及其认证边界](https://learn.microsoft.com/en-us/azure/search/search-security-trimming-for-azure-search)。
3. [LiveKit外部数据与RAG](https://docs.livekit.io/agents/logic/external-data/)。
4. [Foundry IQ的classic/agentic RAG](https://learn.microsoft.com/en-us/azure/search/retrieval-augmented-generation-overview)。

> 2026-12-22核验。官方文档支持范围有来源，客户权限实现、实际效果/时延/完整价格未验证。采购前复核[Azure定价](https://azure.microsoft.com/pricing/calculator/)和具体API/功能条款。
