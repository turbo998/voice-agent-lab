# 企业语音Agent模式迁移FAQ：Custom切Realtime，不只是换个模型名

> **中文** | [English](voice-realtime-mode-settings-transfer-selection-faq.en.md) · 2026-12-24核验。依据当前ElevenAgents/Foundry官方配置文档；**synthetic**迁移检查与预算，不调用模型、不发布Agent。

## 📌 ① 核心选型结论速览

**模式切换需要同时审查生效配置、转接图、workspace准入、数据处理条件和账单。** 保存草稿、单Agent发布、兼容Realtime SDK，都不能单独证明企业呼叫旅程已迁移。

当前ElevenAgents提供Custom与Realtime两种Voice mode；Realtime模式托管部分LLM/TTS/ASR设置，被忽略的已存设置会在切回Custom时恢复生效。Mini/Max选择、workflow override与跨模式transfer有明确限制。[1]

Azure Foundry的另一条迁移则是创建新的voice agent，把语音定义与工具配置重新关联，而不是把既有text agent直接改为voice。[3] **两种平台的“迁移”不是同一操作，不能机械复制步骤。**

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：Realtime模式接管了LLM/TTS，原来配置是不是就删除了？

不是。ElevenLabs说明部分存储值在Realtime模式被忽略，回到Custom后重新使用，包括LLM、推理相关、TTS模型、ASR provider等；有些设置仍适用。[1] 回滚前要检查保留配置是否仍符合当前voice、知识、工具与地区策略，不能假设回滚等于回到原来完全一致的环境。

当前文档还说明：使用custom LLM/Bedrock、需要特定LLM/TTS或workflow对托管字段有override等情况，应保留Custom或先处理相应约束。Realtime是gradual rollout，某workspace未开放时API会拒绝；不能从公开文档推断自己的workspace已可购买/发布。[1]

### Q2：接待Agent已经发布Realtime，上游或专家Agent为什么可能转不过来？

因为转接是图，不是单节点开关。当前ElevenAgents限制Custom与Realtime模式间transfer；Mini与Max之间可以按支持范围转接。[1]

尤其要查**转入**：官方提示发布检查只验证当前Agent发出的transfer，另一个Custom Agent转入已切换Realtime的Agent，可能直到前者再次发布才被配置检查捕获，期间会在通话中拒绝转接。[1] 因而变更评审要检查计划版本里的全部相关入边/出边，不只看当前编辑页面。

本地模型主动检查完整计划图，是企业发布前的额外子集检查，**不声称复制厂商全部schema/合规/地域校验**。

### Q3：SDK兼容或换model成功，为什么还不能宣布迁移完成？

ElevenLabs的兼容指南讨论使用现有Realtime客户端及对应事件接口接入其Realtime模型；它不自动搬迁企业的workflow、工具授权、转接关系、录音策略与业务收据。[4]

Foundry迁移指南则明确要新建agent定义、固定版本、重新关联工具/连接，既有conversation history和电话发布配置不会因创建新Agent自动复制。[3] 可保留受支持text模型，不必为了迁移强行切`gpt-realtime`；也可把既有text agent保留为获准的专家subagent。

无论哪条路线，都先让新版本接有限新会话，旧活跃通话在原配置完成；不要在通话中途替换端点来追求“已全部升级”。

## 🧭 ③ 决策、参考架构与时序

```mermaid
flowchart TD
  A["计划改变语音Agent模式"] --> W{"workspace/地域/治理准入已核验？"}
  W -- 否 --> H["先核验，不由文档推定可用"]
  W -- 是 --> C{"仍需指定LLM/TTS或受限override？"}
  C -- 是 --> K["保留Custom或调整设计"]
  C -- 否 --> R["按所需交互与工具验证Realtime模型"]
  R --> G["检查完整入边/出边与生效设置"]
  G --> P["厂商校验 + 目标旅程PoC + 成本对账"]
  P --> N["只切新会话，旧会话排空；保留受控回退"]
```

```mermaid
flowchart LR
  S["存储配置 / workflow / transfer图"] --> D["计划中的版本化定义"]
  D --> E["生效配置视图：使用 / 忽略但保留"]
  D --> G["全图兼容检查：入边与出边"]
  E --> V["厂商发布校验与实际准入"]
  G --> V
  V --> C["有限新会话"]
  C --> B["企业工具授权与业务收据"]
  C --> M["平台分钟 + 对应token usage账本"]
  D --> R["回退时重新核验保留设置"]
```

框为逻辑职责，不是虚构服务图标。模式配置/发布属于控制面；语音与工具数据流仍需独立权限、证据与计量。

```mermaid
sequenceDiagram
  participant A as 架构/发布团队
  participant S as 配置与转接图
  participant P as 厂商校验
  participant N as 新版本会话
  participant O as 旧版本会话
  A->>S: 导出当前生效值、保留值与相关入出边
  A->>S: 构建计划版本，不复制凭据
  S-->>A: 本地问题与待验项
  A->>P: 在获准workspace验证并发布
  P-->>A: 真实接受或拒绝
  A->>N: 有限新流量与业务验收
  O->>O: 在原版本完成，不中途切模式
  N-->>A: 目标语言、工具、转接与真实费用证据
```

## 📊 ④ 模式与迁移横向矩阵

| 维度 | ElevenAgents Custom | Realtime Mini/Max | Foundry voice-agent迁移 |
| --- | --- | --- | --- |
| 首音/任务延迟 | 未测；按实际组件量测 | 未测；名称不是时延SLA | 未测；按目标模型/渠道实测 |
| 自然度 | 自选voice/组件组合听评 | 所选voice与实际模式听评 | 实际原生或级联组合听评 |
| 话术可控性 | 组件设置可配置，但不等于业务确定性 | 部分设置由模式托管，保留值需审计 | 版本化定义统一语音与工具，仍需业务门控 |
| 工具/转接 | 受当前模式与workflow约束 | 核验入出边、托管override、模型限制 | 重新关联连接/toolbox/可选专家 |
| 每分钟成本 | 平台/所选组件/工具按合同 | 平台分钟 + 对应输入/缓存/输出token | 按模型托管、音频、工具及可选存储等 |
| 运维难度 | 选择较多，组合验收较多 | 托管设置减少，约束/回退仍需验 | 新定义/工具/渠道迁移，不是原对象改名 |

ElevenLabs公开将Realtime模型描述为speech-to-speech产品；这不意味着仅凭“Realtime”这个名字即可推定各区域同一后端、相同可配置字段或相同费用。[1][2] 本文未检查内部计算图，不做自然度/质量排名。

## 🧪 ⑤ 每万分钟TCO、token去重与7-Card

**synthetic统一计费桶**：10,000分钟，平台假设USD0.09/分钟=$900；总输入20M token（其中cached4M）、输出4M；假设未缓存$10/M、缓存$2/M、输出$40/M。

| 假设计费项 | 算式 | USD |
| --- | --- | ---: |
| 平台时长 | 10,000×0.09 | 900 |
| 未缓存输入 | (20M−4M)×10/M | 160 |
| 缓存输入 | 4M×2/M | 8 |
| 输出 | 4M×40/M | 160 |
| **每万分钟合计** | **以上合计** | **1,228** |

所有费率和token计数均是假设，不是ElevenLabs或Azure报价。先把真实usage映射到“总输入含cached、cached为子集”的本地口径，才能套公式；不能未核验供应商字段就直接相减。若音频/文字/图像分价，必须分别建桶。平台费所含组件也要去重。电话、并发、支持、税和实施未计。

本地模型覆盖Max token limit为1,023时阻止、1,024时仅通过该子集条件；不把一个阈值通过当完整发布成功。60路并发涉及workspace、模型、接入、工具与transfer各层，不由模式名或月分钟预算证明容量。

[本地检查](../experiments/voice-economics/realtime-mode.mjs) · [封存假设](../experiments/voice-economics/realtime-mode.report.json) · [中文7-Card](../site/economics/realtime-mode-cards.zh-CN.html) · [English](../site/economics/realtime-mode-cards.html)。

模型仅包含文档驱动的部分规则。六个合成计划中五个阻止/待核验，一个通过本地检查；**全部仍需厂商验证**。没有API更新、workspace检查、Agent发布或云语音实测。

## 🛠️ ⑥ 售前设计与上线验收Checklist

- [ ] 核验准确产品、workspace开放、地域及治理限制。
- [ ] 列出存储配置、生效配置、被忽略但保留配置。
- [ ] 回退时重新检查将恢复生效的设置。
- [ ] 检查完整相关transfer入边/出边与版本。
- [ ] 验证workflow对托管字段/输出限制的override。
- [ ] 区分草稿保存、本地检查、厂商发布与真实旅程成功。
- [ ] 工具/知识/身份连接、电话渠道和录音单独迁移验收。
- [ ] 平台时长、usage类别与cached子集不重复计费。
- [ ] 新流量渐进，旧活跃会话原地完成，回退可执行。
- [ ] 实测延迟、质量、转接与费用之前不做供应商排名。

### 来源、时效与每日能力观察

1. [ElevenAgents Realtime模式、限制、地域与计费](https://elevenlabs.io/docs/eleven-agents/customization/realtime-models)。
2. [ElevenAgents、Realtime模型与Speech Engine的分层](https://elevenlabs.io/docs/eleven-agents/overview)。
3. [Foundry从Voice Live文字Agent集成迁移，12月18日更新](https://learn.microsoft.com/en-us/azure/foundry/agents/how-to/migrate-from-voice-live)。
4. [ElevenLabs Realtime客户端兼容指南](https://elevenlabs.io/docs/eleven-agents/guides/openai-realtime-compatibility)。

**本轮能力观察**：12月18日更新的当前文档把托管Realtime模式与Custom组件配置、双向转接约束和分层账单讲得更明确；Foundry同日文档也明确“新voice agent”与旧text-agent集成的责任区别。迁移应按应用契约评审，不从品牌词推断完全等价。不宣称本轮发现即今日首发。

> **2026-12-24核验。** 官方配置机制证据较充分；实际workspace/地域/合规准入、发布成功、价格与效果未验证。报价前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)及各平台当前条款。AI辅助编写，架构/发布/采购共同评审。
