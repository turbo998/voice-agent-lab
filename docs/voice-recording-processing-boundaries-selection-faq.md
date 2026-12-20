# 企业语音录音与数据边界选型：脱敏开关不能替代完整生命周期设计

> **中文** | [English](voice-recording-processing-boundaries-selection-faq.en.md) · 2026-12-21核验。AI辅助架构研究与隐私规划参考，不是法律意见或合规认证；无真实客户数据，所有容量/成本为synthetic。

## 📌 ① 核心选型结论速览

**分别管理实时处理、录音存储、转写/索引、工具日志与删除证据。** “模型不训练客户数据”“项目选EU”“打开录音脱敏”是不同声明，不能互相替代。先画数据流并明确每个副本的目的、处理方、地区、权限和生命周期。

LiveKit Cloud脱敏只覆盖其存储的会话数据，不覆盖应用自行收集的history、Egress录音或自有导出数据；默认关闭，且为best effort。[1] 项目数据地区与Agent部署/媒体接入地区不同。[2] Azure Voice Live的STT、TTS和LLM处理范围也需分别核对。[3] 自托管不会自动继承托管观测/脱敏服务。

## 🎯 ② 客户与架构师Q&A

### Q1：开平台PII脱敏就能放心录所有通话吗？

不能。先核对必要性、同意/适用依据与保留政策，再决定哪些内容录、谁能读。业务工具参数、原始音频、自有trace和索引可能仍有敏感信息。云端脱敏不等于实时输入不含PII，也不是所有副本都被处理。

LiveKit文档说明其脱敏在会话结束后的上传阶段运行，不影响实时会话；若所有检测模型失败，开启脱敏的项目不会存储未脱敏录音，而是返回可重试错误。[1] 这不保证应用自有存储安全。不要把“没有记录成功”静默当作已完成合规录音。

### Q2：EU/datazone配置是不是约束所有内容？

核对每一层。LiveKit项目数据地区在创建时选择且不可改，控制项目观测数据；Agent部署/媒体连接另选。[2] Azure Voice Live的输入识别、输出合成与LLM有不同处理范围，可能离开资源地区。[3] 工具后端、监控出口和备份也必须单独纳入。

Azure Foundry文档说明Models sold by Azure的DPA与训练使用边界，同时说明可选有状态功能会创建存储。[4] “不用于基础模型训练”不等于“没有存储或处理”。不能把一个产品的声明外推给其他模型供应商或全业务系统。

### Q3：全自托管是否天然更合规、成本更低？

企业获得更多控制，也承担识别/脱敏、录音、访问、保留/删除、恢复与审计责任。LiveKit托管观测不支持完全自托管媒体部署；自有OpenTelemetry出口需自行处理内容属性。[1][5] 不能在方案中默认这些能力已经存在。

删除请求应覆盖音频、转写、索引、缓存与备份策略，并保留最小化操作证据。具体法定留存与数据主体权利由法务确认，不以技术开关自动裁决。性能/成本也需实际存储和处理负载验证。

## 🧭 ③ 决策树、数据生命周期架构与删除时序

```mermaid
flowchart TD
  A["企业实时语音"] --> B{"需要记录哪些内容及目的？"}
  B --> C["最小化音频、转写、工具与日志"]
  C --> D{"托管范围覆盖所有副本？"}
  D -- 否 --> E["自有出口/录音/索引治理"]
  D -- 是 --> F["验证配置、SDK、失败策略与准确度"]
  E --> G["逐处理方与地区核对，法务复核"]
  F --> G
  G --> H["权限、保留、删除与可追踪证据"]
```

```mermaid
flowchart LR
  U["用户同意与语音"] --> I["实时模型/识别/合成处理"]
  I --> R["录音存储：最小权限与保留"]
  I --> T["转写/索引：单独生命周期"]
  I --> B["业务工具：最小必要数据"]
  B --> L["自有日志/trace：内容属性过滤"]
  R --> D["删除与备份策略协调"]
  T --> D
  L --> D
  D --> E["最小化审计证据与访问复核"]
```

```mermaid
sequenceDiagram
  participant U as 用户/合规请求
  participant C as 生命周期控制
  participant R as 音频与转写
  participant I as 索引/缓存
  participant A as 审计
  U->>C: 按适用政策提出保留/删除请求
  C->>C: 核对范围、授权与法定保留
  C->>R: 执行获批范围
  C->>I: 同步处理衍生副本
  R->>C: 实际结果，失败明确返回
  I->>C: 实际结果与残留策略
  C->>A: 最小化操作证据，不复制原始敏感内容
```

## 📊 ④ 横向选型矩阵

| 维度 | 托管观测/录音 | 自有观测出口与存储 | 完全自托管 |
| --- | --- | --- | --- |
| 首字/处理延迟 | 未测；录音上传不是实时首字 | 未测；过滤与出口另量测 | 未测；资源与处理链实测 |
| 音色自然度 | 所选语音路径，非脱敏决定 | 同左 | 模型/硬件配置实测 |
| 话术/日志控制 | 产品覆盖范围内配置 | 可显式过滤内容，需自己实现 | 全部由企业实现与验证 |
| 工具体验 | 不自动治理业务工具副本 | 工具权限/记录/删除归企业 | 同左，运维责任更多 |
| 每分钟成本 | 套餐、录音/存储/观测报价 | 处理、存储、审阅与运维 | 算力、治理工程与高可用 |
| 运维难度 | 验证默认与范围，不能“开关即合规” | 多出口与副本协调 | 责任最多，不自动更安全 |

LiveKit文档明确托管PII redaction无单独附加费，[1] 但这不覆盖自有数据出口，也不说明整个语音/观测栈免费。

## 🧪 ⑤ 每万分钟、容量与7-Card

**synthetic**：10,000分钟语音$0.10/min，自有出口处理/审计$0.02/min，存储/固定$100，人工复核500分钟×$0.50，示例总$1,550。自有处理费是规划假设，**不是LiveKit托管脱敏收费**。实际模型、录音、索引、备份、许可与地区费需报价。

假设录音平均64kbps，10,000分钟约`64,000÷8×600,000÷1,000,000,000=4.8GB`，不含双轨、备份、索引和元数据。不能把压缩音频容量当所有衍生数据容量；删除策略也要覆盖这些副本。

[封存报告](../experiments/voice-application-selection/privacy.report.json) · [中文7-Card](../site/privacy-selection-cards.zh-CN.html) · [English](../site/privacy-selection-cards.html)。没有实测脱敏准确率、延迟或合规结果，Card6明确标not measured，不画虚构延迟条。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 数据目的、类别、处理方、传输、存储与删除全生命周期列清。
- [ ] 同意/适用依据、最小化与法定保留经法务确认。
- [ ] 实时处理与话后脱敏分开，覆盖范围和默认开关核对。
- [ ] 应用history、Egress、自有trace、工具和索引单独治理。
- [ ] SDK/配置更新后验证脱敏与观测查询，不假定旧查询仍有效。
- [ ] 模型训练、存储、处理地区与分包方声明逐项核对。
- [ ] 录音/脱敏失败明确告警，不能成功形态回退。
- [ ] 权限按职责最小化，敏感原文不复制到一般日志。
- [ ] 删除协调音频、转写、索引、缓存与备份策略。
- [ ] TCO单列存储、衍生副本、处理、审阅与运营，未测值保留null。

### 官方来源

1. [LiveKit PII redaction](https://docs.livekit.io/testing/observability/pii-redaction/)。
2. [LiveKit project data residency](https://docs.livekit.io/testing/observability/data-residency/)。
3. [Azure Speech/Voice Live regions](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/regions?tabs=voice-live)。
4. [Azure Foundry Models data/privacy](https://learn.microsoft.com/en-us/azure/foundry/responsible-ai/openai/data-privacy)。
5. [LiveKit exported traces](https://docs.livekit.io/testing/observability/tracing/)。

> 2026-12-21核验；官方范围有来源，真实准确率/完整成本/合规未验证。Azure采购前复核 [Pricing Calculator](https://azure.microsoft.com/pricing/calculator/)、DPA与当期处理范围。
