# 联络中心上下文交接选型：接通人工，不等于坐席收到正确交接单

> **中文** | [English](contact-center-context-receipt-selection-faq.en.md)  
> 核验日期：2026-12-20。面向企业客服负责人和 Cloud & AI Solution Architect。本文是架构研究，不是客户案例或模型实测；金额、容量与时间预算均明确标为 **synthetic（合成假设）**。AI 辅助整理，产品与合规承诺需人工复核。

## 📌 ① 核心选型结论速览

**先保住客户通话，再确认业务交接。** 企业最重要的验收问题不是“有没有 transfer API”，而是坐席是否在接听时看到**当前版本、当前客户、正确队列、允许访问**的交接内容。

优先在现有 CCaaS 坐席桌面增加轻量上下文服务，而不是为一个机器人替换整套联络中心。把音频连接成功与桌面读取成功分开记录；只有指定坐席接受职责、媒体连接和交接单回执都满足应用条件，才申请释放 AI 通道。**此规则是应用设计，不是任何平台原生保证**；平台转接若会先移除机器人，应改用支持保留通道的参与者/会议流程，或依靠原 CCaaS 的回退机制。

**当日能力与平台边界核验**：ACS 官方文档已列出电话服务退役通知，并说明 Product Terms 更新后 Call Automation、Call Recording、Audio Streaming 仅支持列出的 Teams 互通场景；新建普通 PSTN 项目不能按旧教程无条件选 ACS。[1] Vapi 官方文档明确 GPT-Live 不支持 assistant-based warm transfer；Retell 的 Transfer Call 适用于电话而非 web call。[3][4] 这些是核验到的文档事实，**不是声称今天发布的新能力**。

## 🎯 ② 客户与架构师 Q&A

### Q1：供应商说“带上下文转人工”，还需开发什么？

至少约定四份证据：转接操作结果、媒体接通事件、授权坐席桌面的读取回执、坐席接管确认。ACS 的 `CallTransferAccepted` 描述转接成功和与目标连接，不能证明某个 CRM 页面已加载。[1] Retell/Vapi 的暖转功能也不能替代企业自己对摘要准确性、CRM 授权和工单归属的验收。

交接单保存“客户刚才说了什么、已核实什么、未完成什么、下一步建议”；**建议不是已执行事实**。核身应传递有有效期、受众和授权范围的证明引用，而不是模型生成的 `kyc=true`。电话号码和语音相似性都不能单独作为身份凭证。

### Q2：客户在等待时改口，旧摘要会不会误导坐席？

每次重要更正递增交接版本。桌面回执必须绑定 `tenant + session + destination + version`，并核对有效期与服务端授权。旧版本到达不得覆盖新版本；回执重试应幂等。仅有“已发送摘要”日志不够，因为消息可能排队、被拒绝或进入错误队列。

CRM 查询慢时先播报事实性的安抚话术：“我正在核对信息，请稍等”；不要提前说“已经批准退款”。客户要求人工时停止劝留；队列不可用则明确告知，并按客户同意进入回拨或原服务通道。

### Q3：用原生语音、级联还是混合？怎样不虚报节省？

自由解释可选 GPT-Realtime/Gemini Live；需要逐字审阅的退款条款、身份提示和权限确认用审定文本加 TTS。混合方案不是天然更便宜：保留两条路径、双会话上下文、录音和坐席辅助都要计费。

不要用“AI 分流率”直接乘人工工资。转人工通话通常更复杂，需测剩余坐席时长、客户重复陈述比例、重拨率和放弃率。本文没有平台首字延迟或自然度实测，因此不给供应商填虚构排名。

## 🧭 ③ 可视化决策与参考架构

```mermaid
flowchart TD
  A["客户要求人工 / AI 超出权限"] --> B{"现有 CCaaS 可保留客户通道并回退？"}
  B -- 是 --> C["优先外挂上下文服务 + 原队列"]
  B -- 否 --> D["先验证参与者/会议或托管暖转能力"]
  C --> E{"目标坐席已授权读取当前交接单？"}
  D --> E
  E -- 否 --> F["保留通道 / 更新版本 / 明确回退"]
  E -- 是 --> G{"媒体连接 + 坐席接管确认？"}
  G -- 是 --> H["申请释放 AI 通道；保留审计与辅助"]
  G -- 否 --> F
```

```mermaid
flowchart LR
  subgraph Data["实时交互数据面"]
    U["浏览器 / App / 电话"] <--> V["现有 CCaaS 或媒体接入"]
    V <--> N["原生语音：自由对话"]
    V <--> T["级联：审定文本 + TTS"]
    V <--> H["人工坐席"]
  end
  subgraph Control["业务控制面"]
    O["会话编排：打断 / 安抚 / 转接"] --> C["交接单：版本与访问控制"]
    C --> D["坐席桌面读取回执"]
    O --> R["CRM / 知识库：只读优先"]
    D --> G["媒体事件 + 坐席接受 + 当前回执门控"]
  end
  V --> O
  G --> V
  C --> A["合规录音引用 / 质检与留存策略"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant O as 编排服务
  participant C as 上下文服务
  participant D as 人工桌面
  participant V as 通话平台
  U->>O: 请求人工，稍后更正订单诉求
  O-->>U: 我正在为您接入人工
  O->>C: 保存新版本交接单
  O->>V: 请求保留通道的接管流程
  C->>D: 推送不含凭证的交接引用
  D->>C: 授权读取当前版本
  D->>O: 读取回执与接管确认
  V->>O: 媒体连接成功
  O->>O: 核对当前版本、目标与有效期
  alt 条件齐备
    O->>V: 申请释放 AI 通道
  else 缺证据 / 超时
    O-->>U: 明确说明等待或回拨选择
  end
```

## 📊 ④ 横向选型决策矩阵

| 维度 | 自建 LiveKit Agents / Pipecat | ACS + 受支持 Teams 场景 | Retell / Vapi 托管暖转 |
| --- | --- | --- | --- |
| 接入与 ownership | 应用管理编排，媒体可托管或自建；两框架并非同一层产品 | 必须先核对退役通知、许可及具体 Teams 场景 | 减少通话编排开发；按电话提供方、模型逐项核对 |
| 首字音频延迟 | 未测；统一从用户实际语音结束到可听语音计时 | 未测；接入与模型分别采集 | 未测；不能拿平台宣传值替代客户路径 |
| 音色自然度 | 由选择的模型/TTS 决定，盲评 | 与语音模型/TTS 配置相关 | 与模型、音色和话术配置相关 |
| 话术可控性 | 可显式审定文本再合成 | Play/TTS 与应用策略结合 | 需验证受控播放与模型配置，不以 prompt 保证逐字正确 |
| 工具与交接体验 | 自己实现回执、超时、打断后失效 | action-event API；自建桌面证据 | 暖转减少流程代码，但桌面与 CRM 证据仍属企业 |
| 每分钟成本 | 按媒体、模型、算力、录音和运维报价 | 按实际支持场景与合同报价 | 分清平台、模型、电话、多腿等待与辅助费用 |
| 运维难度 | 责任最多；也最易定制证据链 | 受平台范围约束，仍需业务状态管理 | 通话运行托管，但集成、数据与回退仍需运营 |

LiveKit 支持 Python/Node.js、多智能体 handoff 和多提供商集成；Pipecat 是 Python pipeline 框架，也提供可选托管。[5][6] **框架 handoff 不是自动拥有人工电话暖转**，需验证所选接入与应用工作流。

## 🧪 ⑤ 并发、每万分钟 TCO 与 7-Card

**所有以下价格是假设输入，不是任何厂商报价。** 统一口径：10,000 分钟 AI 通道 + 3,000 分钟转人工处理；原生语音 $0.12/min、级联 $0.07/min、电话 $0.015/min、运行与录音 $0.01/min、固定 $200、人工 $0.50/min。混合按 60% 原生 + 40% 级联的**实际计费分钟**分配；不是按通话条数分配。

| 路线 | AI 与平台小计 | 转人工成本 | 总计（synthetic USD） |
| --- | ---: | ---: | ---: |
| 全原生 | 1,650 | 1,500 | 3,150 |
| 全级联 | 1,150 | 1,500 | 2,650 |
| 混合 | 1,450 | 1,500 | 2,950 |

公式：`总成本 = AI分钟 × (原生占比×原生费率 + 级联占比×级联费率 + 通道费率 + 运维费率) + 固定费 + 人工分钟×人工费率`。表内不含税费、迁移项目、号码月租、重复通道及品牌音色授权；这些不得默认为零。相同人工分钟只为隔离架构成本，不能证明分流收益。

容量假设：30 通/分钟 × 平均 4 分钟 = **平均 120 并发**；乘 1.25 的示例余量得到 150 slots。Little's law 给的是均值，不能保证突发时的 P95 等待；实际还需排队模型、供应商会话配额和负载测试。

[封存合成证据](../experiments/voice-handoff-receipt/report.json)枚举 9 个独立门控的 512 种组合：只看媒体接通的基线有 255 个不应释放却释放的组合；完整回执谓词在该合成真值表中没有此类组合。**这不是生产安全证明、真实故障率或模型能力提升**。时间图是上下文读取/桌面准备的合成串并行预算，首字音频延迟为 `null`。  
[中文 7-Card](../site/handoff-receipt-cards.zh-CN.html) · [English 7-Card](../site/handoff-receipt-cards.html)

复现：`node --test experiments/voice-handoff-receipt/receipt.test.mjs`；`node experiments/voice-handoff-receipt/evaluate.mjs`。纯谓词 PoC 不处理事件签名、分布式事务或实际通话平台；生产需补齐持久化、授权、超时与故障恢复。

## 🛠️ ⑥ 售前与上线验收 Checklist

- [ ] 签字确认所选地区、模型、电话接入和退役/许可边界；特别核对 ACS 与 Vapi GPT-Live 限制。
- [ ] 浏览器、App、电话分别跑通；不把电话专用暖转复用为 web 功能承诺。
- [ ] 客户要求人工时立即触发服务流程；队列超时、忙线、拒接和掉线均有明确出口。
- [ ] 坐席已读取正确客户、正确队列的当前交接版本；旧回执、重复回执和改口均注入测试。
- [ ] 身份与权限依据服务端证明，交接只带最小化引用，不传密码或敏感全文。
- [ ] 接通事件不能单独释放 AI；确认平台所选流程确实允许保留通道和回退。
- [ ] 工具结果与口头承诺可对账；客户打断后不播报旧退款结论。
- [ ] 录音同意、访问权限、留存/删除策略及第三方处理边界经法务确认。
- [ ] 用同一计时起止点、语种、噪声和负载收集 P50/P95，未测项保留为空。
- [ ] 用客户真实报价与坐席处理分钟替换合成 TCO，单列重拨、等待和多腿计费。

### 来源与核验

1. [Microsoft Learn：Call Automation Overview](https://learn.microsoft.com/azure/communication-services/concepts/call-automation/call-automation) — 2026-12-20 核验，含退役及 Teams 范围说明。
2. [Microsoft Learn：Custom context](https://learn.microsoft.com/azure/communication-services/how-tos/call-automation/custom-context) — 2026-12-20 核验；上下文传递不替代 CRM 授权。
3. [Retell：Transfer Call](https://docs.retellai.com/build/single-multi-prompt/transfer-call) — 2026-12-20 核验，电话专用限制。
4. [Vapi：Assistant-based warm transfer](https://docs.vapi.ai/calls/assistant-based-warm-transfer) — 2026-12-20 核验，含 GPT-Live 不支持项。
5. [LiveKit Agents](https://docs.livekit.io/agents/) — 2026-12-20 核验。
6. [Pipecat Introduction](https://docs.pipecat.ai/overview/introduction) — 2026-12-20 核验。

> 置信度：上述平台范围为官方文档支持，较高；实际地区、合同与性能未实测。Azure 定价及能力可能变化，签约前以 [Azure Pricing Calculator](https://azure.microsoft.com/pricing/calculator/) 与当前产品条款复核。
