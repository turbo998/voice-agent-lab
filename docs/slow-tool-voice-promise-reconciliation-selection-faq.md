# 慢速CRM/RAG语音架构选型：可以先安抚，不能提前承诺“已经办成”

> **中文** | [English](slow-tool-voice-promise-reconciliation-selection-faq.en.md) · 2026-12-21核验。AI辅助研究；案例、时间与费率为synthetic，非供应商/客户实测。

## 📌 ① 核心选型结论速览

**安抚、事实答案与业务完成是三个不同状态。** 语音层负责自然解释等待；业务层负责权限、工具执行和结果核对；审计层比较口头承诺与真实工单/订单状态。不要把HTTP成功、工具已提交或AI说“好的”当成业务成功。

LiveKit async tools提供progress与filler两类通道：前者进入模型上下文，后者直接播放等待语音。[1] GPT-Live委派允许语音与后端解耦，但权限、确认和业务记录仍由应用负责。[2] 原生、级联与委派都需相同结果门控，框架不能自动补齐企业语义。

## 🎯 ② 客户与架构师Q&A

### Q1：查询需要几秒，怎样不让客户觉得机器人死机？

先说明“正在查询”，只在真实阶段变化时更新。静默间隙可播放简短非承诺性等待话术，不反复刷长文或盖过用户。明确最大等待与人工/回拨出口；不得无限循环“马上好了”。

区分等待播报和最终答案的延迟。仅优化安抚首字不说明业务更快；评测必须同时看最终事实、客户放弃率与任务完成率。

### Q2：客户打断后，旧工具结果到达怎么办？

绑定请求与当前业务版本。更正日期/商品/账户使旧回答计划失效，旧回调不得覆盖新答案。工具是否实际执行需另查；停止音频不等于撤销已提交交易。结果未知先按请求ID核对，不自动重复不可逆写入。

只读查询可按当前授权重新发起；写操作必须由受控确认和幂等层放行。模型不生成`approved=true`代替用户确认。

### Q3：怎样证明机器人没有“说成功、实际失败”？

每个完成性口播关联工具请求ID、当前版本、授权与业务结果。`pending`只可说进展；`failed`明确失败；`unknown`核对状态；成功写入还需观察到业务提交。录音/转写的“承诺”与CRM事实做话后对账，但脱敏与留存需独立治理。

纯谓词PoC只能验证状态逻辑，不验证事件签名、事务一致性或真实平台。人工复核仍适用于高风险或结果含糊的业务。

## 🧭 ③ 决策与参考架构

```mermaid
flowchart TD
  A["工具结果"] --> V{"当前版本与授权有效？"}
  V -- 否 --> X["抑制旧结果 / 重新鉴权"]
  V -- 是 --> S{"业务状态"}
  S -- pending --> P["仅播报进展"]
  S -- unknown --> U["核对请求状态"]
  S -- failed --> F["明确失败与出口"]
  S -- succeeded --> C{"写操作提交已观察？"}
  C -- 是或只读 --> R["报告当前事实"]
  C -- 否 --> U
```

```mermaid
flowchart LR
  User["浏览器/App/电话"] <--> Voice["原生/级联/委派语音"]
  Voice --> Jobs["任务状态：版本、授权、超时与幂等"]
  Jobs --> Tools["CRM / ERP / RAG"]
  Jobs --> Gate["完成性口播门控"]
  Gate --> Voice
  Voice --> Audit["录音/承诺提取与业务对账"]
  Tools --> Audit
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant V as 语音
  participant B as 业务状态
  U->>V: 请求调整预约
  V-->>U: 正在核对可选时间
  V->>B: 当前版本任务
  U->>V: 打断，更改日期
  V->>B: 使旧回答版本失效
  B->>V: 旧版本成功回调
  V->>V: 不播旧成功；核对已执行状态
  B->>V: 当前事实
  V-->>U: 准确解释结果，必要时重新确认
```

## 📊 ④ 横向选型矩阵

| 维度 | 阻塞级联 | 框架异步工具（LiveKit/Pipecat候选） | 双工委派后端 |
| --- | --- | --- | --- |
| 首字/最终答案 | 未测；等待易暴露 | 两个里程碑分开测 | 进展与事实分别测 |
| 音色自然度 | TTS盲评 | 所选TTS/模型盲评 | 双工模型盲评 |
| 话术控制 | 中间文本易检查 | progress与filler分清 | 语音与业务规则分开 |
| 工具体验 | 状态透明但可能阻塞 | 框架支持非阻塞，业务结果仍自管 | 需管理委派、取消与结果核对 |
| 每分钟成本 | 组件+等待+人工 | 模型/通道+重复进展与运行 | 会话时长+后端/工具+人工 |
| 运维难度 | 组件级故障定位 | 异步版本与队列复杂度 | 多层任务与恢复更复杂 |

不要把Pipecat普通function calling示例自动等同为与LiveKit完全相同的async/filler功能；逐项验证实际版本。[1][3]

## 🧪 ⑤ 每万分钟、并发与7-Card

**synthetic**：10,000 AI分钟×$0.10，运行$200，人工核对500分钟×$0.50，总$1,450。若2,000通工具等待每通增加6秒计费，则额外200分钟×$0.10=$20；重复查询、后端token与客户重拨另计，不默认为零。这不是任何平台报价，也不能证明异步必然省钱。

30语音会话，每会话平均1.5在途只读任务=45平均任务（synthetic）。工具池配额、超时与限流另规划；语音并发不等于数据库/RAG吞吐。不能盲目并行依赖写操作。

[状态门控PoC](../experiments/voice-application-selection/promise.mjs) · [合成报告](../experiments/voice-application-selection/promise.report.json) · [中文7-Card](../site/promise-selection-cards.zh-CN.html) · [English](../site/promise-selection-cards.html)。复现：`node --test experiments/voice-application-selection/promise.test.mjs`。真实音频延迟、对账准确率与模型能力未测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 安抚、事实与完成三种状态明确，口播不越过业务证据。
- [ ] 进展仅基于真实阶段；等待话术有上限与人工出口。
- [ ] 请求ID/版本/授权绑定回调，旧与未来版本均拒绝。
- [ ] 打断音频与取消业务分开管理，未知结果先核对。
- [ ] 写入有当前确认和幂等，模型不能自批。
- [ ] 口头承诺与实际工单/订单对账；失败明确告知。
- [ ] 两种延迟分别量测，不拿安抚首字冒充任务完成。
- [ ] 录音/转写最小权限、同意、脱敏和留存独立审批。
- [ ] 并发工具、后端token、等待和重拨纳入TCO。
- [ ] 真实框架版本注入超时、重复回调、改口与状态未知。

### 官方来源

1. [LiveKit async tools](https://docs.livekit.io/agents/logic/tools/async/)。
2. [GPT-Live delegation](https://developers.openai.com/api/docs/guides/live-delegation)。
3. [Pipecat function calling](https://docs.pipecat.ai/pipecat/learn/function-calling)。
