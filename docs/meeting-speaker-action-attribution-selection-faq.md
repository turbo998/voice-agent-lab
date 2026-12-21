# 企业会议行动项选型：Guest-1不是身份，说话的人也不自动成为负责人

> **中文** | [English](meeting-speaker-action-attribution-selection-faq.en.md) · 2026-12-22核验。仅合成业务元数据，不进行真实会议、声纹或任务创建。

## 📌 ① 核心选型结论速览

将**说话人聚类→已验证会议身份→行动项草稿→具名负责人确认→任务系统结果**分开。不能按参会顺序、猜测姓名或首次`Guest-1`标签自动派任务。

Azure明确speaker ID是泛化标识，示例中也出现`Unknown`中间结果。[1] AWS speaker label同样只是语音分区，不认证某位员工。[3]

今日Deepgram核验有明确选型影响：`diarize_model=latest`在batch/stream当前可解析到不同版本；v2仅batch，旧`diarize=true`已弃用且固定v1；自托管缺少对应模型还可能HTTP200但没有speaker标签。[2] 这是今日核验，不宣称今日新发布。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：speaker 1不就是参会名单的第一个人吗？

不是。说话人cluster不等于目录身份；同一会议室麦克风可包含多人，流重启可能重新分配标签，相似声音与重叠发言也可能识别错误。

未知归属保持可见。独立核验的、当前音频流范围身份映射可支持草稿，但不是声纹认证。转写final只表示处理结束，不证明内容真实。

### Q2：有人说“让B发方案”，就能直接给B建任务吗？

谁说话与建议谁负责是两种关系；提到B不等于B接受。应通过可信业务流程取得具名负责人的当前明确确认。

确认绑定meeting/stream、源片段/修订、身份映射版本、行动计划版本与assignee。修订可能改变否定词、期限或归属，要作废旧草稿确认，而不只是改界面文字。

### Q3：转写刚修订，旧建任务请求又超时了，怎么办？

先对账原写入。任务结果未知不等于不存在；不能换个摘要再建一条，就宣称完成修正。

既有任务、编辑、取消、通知和审计保留需要明确任务系统语义。本例只形成计划，不认证身份、不理解真实行动意图，也不建任务。

## 🧭 ③ 选型、参考架构与修订时序

![官方Azure图标与发言/行动项边界](../site/workflows/attribution-architecture.zh-CN.svg)

[官方图标来源](../assets/vendor/azure-v25/NOTICE.txt)。任务系统是业务逻辑框，不冒充厂商服务图标。

```mermaid
flowchart TD
  S["范围明确的转写片段"] --> W{"已有pending/unknown任务写入？"}
  W -- 是 --> R["先核对原操作"]
  W -- 否 --> F{"final片段且用途仍有效？"}
  F -- 否 --> H["等待或仅保留草稿"]
  F -- 是 --> I{"当前流内有唯一已核验身份映射？"}
  I -- 否 --> U["保持未知归属并复核"]
  I -- 是 --> A["建议具名负责人，与说话人分离"]
  A --> C{"该负责人已确认精确当前计划？"}
  C -- 否 --> D["草稿与确认"]
  C -- 是 --> T["权威任务API，核对结果"]
```

```mermaid
sequenceDiagram
  participant S as 语音服务
  participant M as 会议应用
  participant O as 具名负责人
  participant T as 任务系统
  S-->>M: Guest-1，片段修订2
  M->>M: 核验当前流映射为参会者A
  M-->>O: 建议由参会者B完成任务
  O-->>M: 确认精确计划版本3
  S-->>M: 片段修订为3
  M->>M: 旧确认失效并复核
  M->>T: 新写入前核对原任务尝试
```

## 📊 ④ 多方案横向矩阵

| 维度 | Azure实时diarization | Deepgram版本化diarizer | AWS Transcribe/托管会议 |
| --- | --- | --- | --- |
| 说话人输出 | 泛化ID，核验中间/最终行为 | 词级标签，batch/stream版本不同 | speaker分区/产品特定身份 |
| 身份 | 外部核验目录映射 | 不认证具名个人 | 核验真实身份来源，不只显示名 |
| 首字/效果 | DER/时延/重叠表现未测 | 未测；固定实际模型/build | 同音频质量未测 |
| 话术/行动 | final不证明事实或任务接受 | 同样的确认/动作边界 | 摘要/任务须导出来源与修订 |
| 工具/状态 | 当前转写/映射/计划，再业务后端 | 同样状态模型，检查标签/元数据 | 检查修订、任务、导出与许可 |
| 成本 | 源音频、处理、存储与人工 | 模型/音频/自托管/diarizer与复核 | 语音或会议许可、摘要、存储/复核 |
| 运维难度 | 自担映射、确认与错例审查 | 固定版本并检测diarizer缺失 | 托管较方便，溯源需核验 |

Deepgram文档明确live输出不包含batch的`speaker_confidence`；若diarizer没运行，`diarize_info`缺失。[2] 缺失不是“成功识别单人”，HTTP成功也不是功能成功证据。

## 🧪 ⑤ 每万分钟测算与并发

**synthetic**：源会议10,000分钟×$0.08=$800；后处理$250；人工核对2,000分钟×$0.50=$1,000；任务集成运维$200，合计**$2,250**。全部是假设，不是报价。

源会议分钟不自动乘听众数，除非实际合同如此计费。转写流、同传输出、任务写入与复核人员分别规划；50个会议源流不等于50名复核人员，或每分钟50个已接受任务。

真实diarization错误率、身份映射准确率、摘要质量、行动项准确率与时延均为**not_measured**。上线前用同一批已授权音频，覆盖重叠、口音、会议室麦克风、流重启、修订与任务归属标签。

[本地模型](../experiments/enterprise-voice-workflows/attribution.mjs) · [工作台](../site/workflows/attribution.html) · [中文7-Card合成证据](../site/workflows/attribution-cards.zh-CN.html) · [English](../site/workflows/attribution-cards.html)。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 说话人cluster、目录身份和行动负责人分开。
- [ ] Unknown不猜姓名，不以参会顺序绑定。
- [ ] 映射限定meeting/stream与当前已核验版本。
- [ ] 审查partial/final修订，不把final当正确性证明。
- [ ] 检查实际标签/diarizer build，不只看HTTP200。
- [ ] 核验batch/stream、API、模型与confidence字段差异。
- [ ] 具名负责人确认精确当前来源与计划。
- [ ] 转写/映射/assignee变化后旧确认失效。
- [ ] pending/unknown原任务先核对，不重复建。
- [ ] 实测真实归属与行动项，不用合成状态检查替代。

### 来源

1. [Azure实时diarization与泛化speaker ID](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/get-started-stt-diarization)。
2. [Deepgram diarizer版本、输出与缺模型行为](https://developers.deepgram.com/docs/diarization)。
3. [AWS speaker partitioning](https://docs.aws.amazon.com/transcribe/latest/dg/diarization.html)。

> 2026-12-22核验。官方功能边界有来源；客户音频/身份、效果、时延和完整成本未验证。采购前复核[Azure定价](https://azure.microsoft.com/pricing/calculator/)与厂商/模型条款。
