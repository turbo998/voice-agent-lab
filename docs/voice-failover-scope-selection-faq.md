# 企业语音高可用选型：TTS备用、Realtime模型切换与业务恢复为什么不能混成一个“fallback”

> **中文** | [English](voice-failover-scope-selection-faq.en.md) · 核验：2026-12-24。面向企业客服/内部助手的故障设计。全部状态与预算为**synthetic**；未制造真实故障、切供应商、拨号、探测或重试业务。

## 📌 ① 核心选型结论速览

**先说清切换哪一层，再谈“无缝”。** 换一个TTS供应商，只覆盖语音输出的一部分；模型能载入聊天上下文，也不证明切换期间无丢音、声音不变、工具可安全重放。

| 机制 | 当前核验范围 | 不能据此推导 |
| --- | --- | --- |
| LiveKit Inference fallback | 服务端STT/TTS链，Python/Node入口 | 与插件adapter相同的部分输出/计费策略 |
| LiveKit插件adapter | Agent进程的STT、LLM、TTS，Python/Node | 已输出文本、工具或音频可任意重启 |
| LiveKit Realtime adapter | **Python；不支持full-duplex模型** | Node.js或所有Gemini/GPT-Live API都能套用 |
| Retell TTS fallback | 对应声音/供应商层 | 同时完成LLM、知识、电话或整个平台迁移 |

本文是**组件/模型切换的责任边界**，不是运营商容灾或跨云网络教程；[业务续办](voice-cross-channel-continuation-selection-faq.md)、[数据范围](enterprise-voice-processing-boundary-selection-faq.md)与[品牌资格](enterprise-brand-voice-qualification-selection-faq.md)仍需各自验收。

## 🎯 ② 客户与架构师灵魂拷问

### Q1：用了LiveKit，就能给所有原生语音模型配同一套备用吗？

不能。当前文档把Inference服务端STT/TTS、插件STT/LLM/TTS adapter和Realtime adapter分开；最后一种只在Python提供，且明确不支持full-duplex。[1] 框架中某个provider插件在Node可用，不代表这个专门adapter也可用。

同一“Realtime”标签还涵盖逐轮与full-duplex。LiveKit文档把OpenAI Realtime列为逐轮，把GPT-Live和Gemini Live Duplex列为full-duplex。[2] 因而应记录**精确模型、API、插件与SDK版本**，不把“Gemini Live”所有入口当成同一种机制。

支持的Realtime切换会中断Agent、保存已听内容、向新模型装载聊天上下文，默认重新生成中断答复；切换期间到达的用户音频会被丢弃。[1] 这是重要限制，不应改写成“声音无缝、用户不用重复”。可恢复错误与不可恢复错误也走不同路径；冷却时间不是供应商恢复承诺。

### Q2：TTS已经播到一半，备用只是接着把后半句说完吗？

不一定，且不同机制不同。LiveKit Inference TTS的文档允许故障后在备用上**从整轮开头重播**，已经到达听众的音频无法收回；备用声线、表达选项和语言支持另验。该服务按成功服务该轮的模型计一次，但价格可能不同。[1] **这条计费契约不能推广到插件、其他云或失败重试的所有费用。**

插件TTS默认不会在音频已开始后中途换供应商；Python可能告警并提前结束该句，Node的错误事件行为又不同。插件LLM在文本或工具调用已流出后，也有默认的部分输出保护。[1] 本指南保留这些默认保护，不提供“打开重试就保证正确”的捷径。

Retell文档的TTS fallback则针对声音供应商，平台声音与自定义/第三方声音设置不同。[3] 这份文档不证明整条Agent、业务工具或电话入口已容灾。备用品牌声音的许可、听感和措辞也不能从“同类声线”推导。

### Q3：模型上下文能接过去，订单工具为什么还要核对原结果？

聊天上下文不是业务提交日志。原工具可能已成功，只是回执尚未到；换模型后再次执行会产生另一种业务风险。核对原业务台账、当前权限和草稿，不因模型重连或答复重新生成就重放订单。

备用候选还要预先核验语言、数据处理范围、声音权利、工具契约与容量。框架的自动fallback不会自动实现本文的企业门禁；生产代码必须在预配置清单与受支持接口中落实，未知范围不能静默放行。

### 当日能力雷达

本轮明确核验了**Python Realtime adapter与full-duplex的边界，以及Inference/插件的不同部分输出行为**。[1][2] 这是当前文档能力，不声称12月24日首发，也没有真实故障恢复或可用率实测。成功fallback可能不触发会话错误事件，仍需观测实际所用模型、切换与缺失状态。[1]

## 🧭 ③ 决策树、架构与时序

![组件备用与应用控制参考](../site/workflows/fallback-scope-architecture.zh-CN.svg)

[官方Azure图标条款](../assets/vendor/azure-v25/NOTICE.txt)。这是应用控制参考，不是已部署或完整媒体网络图。

```mermaid
flowchart TD
  A["企业语音故障方案"] --> B{"换TTS、插件模型，还是Realtime会话？"}
  B -- TTS --> T["核验服务端链与插件的不同部分输出行为"]
  B -- 插件 --> P["核验SDK、重试、部分文本/工具输出保护"]
  B -- Realtime --> R["核验Python、逐轮模型与会话设置兼容"]
  R --> D{"Full-duplex或不受支持运行时？"}
  D -- 是 --> H["不套用此adapter；另评估合格方案/人工出口"]
  D -- 否 --> Q["预先核验备用语言、数据、声音、工具与容量"]
  T --> Q
  P --> Q
  Q --> E["真实恢复验收 + 原业务/用量分别核对"]
```

```mermaid
flowchart LR
  U["客户/员工入口"] --> A["Agent编排与实际输出状态"]
  A --> P["主模型路径"]
  A --> G["预先合格的备用清单"]
  G --> F["受支持备用机制"]
  A --> B["原业务操作/结果台账"]
  P --> O["模型、切换、音频缺口与用量证据"]
  F --> O
  B --> O
```

```mermaid
sequenceDiagram
  participant U as 用户
  participant A as Agent应用
  participant M as 模型机制
  participant B as 业务台账
  M-->>A: 故障及已输出状态
  A->>A: 核验精确机制与备用资格，不许未知路线
  A->>B: 如原工具在途，查询原结果
  M-->>A: 受支持范围内切换；可能重播或有音频缺口
  A-->>U: 可理解的当前状态/必要澄清，不谎称无缝
  A->>B: 仅核对，不自动重放业务写入
```

## 📊 ④ 多方案矩阵

| 维度 | 服务端TTS备用 | 插件级联adapter | 逐轮Realtime adapter |
| --- | --- | --- | --- |
| 首音/打断/恢复 | 未测；部分音频可能重播 | 未测；默认部分输出保护 | 未测；切换期用户音频有丢弃边界 |
| 自然度/声线 | 备用声线/风格需独立听评 | 每TTS provider单独验收 | 精确模型/声音与上下文转换验收 |
| 话术可控性 | 不能收回已播放内容 | 文本/工具输出重试不可粗暴放开 | 重新生成不是原句后半段无损接续 |
| 工具/业务 | 不处理业务事务恢复 | LLM adapter不等于业务幂等 | 上下文转移不等于工具可重放 |
| 成本 | 按服务自己的备用计费契约 | 失败/探测/重试真实用量另计 | 备用费率、预留、试验与双边用量核对 |
| 运维 | 部分运行责任托管，仍要候选资格与观测 | 更细控制，也更多SDK差异和探测责任 | 当前Python/逐轮限制及端到端验收 |

完整服务还依赖入口、身份、Agent进程、知识、业务系统与人工出口；不能把某组件fallback当成整体可用性SLA。

## 🧪 ⑤ 每万计费分钟的备用预算

**全部费用是显式假设，不是LiveKit/Retell报价。** 主路线9,500分钟、备用500分钟，都是独立声明的计费范围；不是把重复音频或失败调用默认为免费。

| 分项 | 假设 | 金额 |
| --- | --- | --- |
| 主路线 | 9,500×$0.08/min | $760 |
| 备用路线 | 500×$0.12/min | $60 |
| 恢复探测分摊 | 2,000请求×$0.001 | $2 |
| 预留容量/资格分摊 | 固定假设 | $600 |
| 运营分摊 | 固定假设 | $300 |
| 已声明分项 | 不含未报价范围 | **$1,722** |

探测按请求的$0.001只是内部规划分摊，不是供应商单次合成价。LiveKit插件恢复探测会产生实际合成请求并可能计费；不能全部删成0。[1] 无故障样例主10,000分钟、备0、探测0时，声明的预留和运营仍在，分项为$1,700。

实际完整TCO、备用容量、恢复时延与可用率保持`null`；备用单价或最终用量未知，相关最终计划也为`null`。1/10/40通并发的故障恢复、错失用户输入、重复播报与业务正确性均未测。

[离线工作台](../site/workflows/fallback-scope.html) · [中文7-Card](../site/workflows/fallback-scope-cards.zh-CN.html) · [English](../site/workflows/fallback-scope-cards.html) · [封存数据](../experiments/voice-application-selection/fallback-scope.report.json)。

复现：`node --test experiments/voice-application-selection/fallback-scope.test.mjs`；[生成脚本](../experiments/voice-application-selection/fallback-scope-reports.mjs)。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 定义组件、模型会话和整服务三种恢复范围。
- [ ] 精确记录模型/API/SDK/运行时与受支持模式。
- [ ] 不将Python专有能力或逐轮模型资格外推到Node/full-duplex。
- [ ] 测试部分音频、文本与工具输出后的真实行为。
- [ ] 保留默认保护，不把重新生成答复当安全业务重试。
- [ ] 备用语言、数据范围、品牌声音、工具与容量预先合格。
- [ ] 实际观察所用模型/切换，不只依赖最终错误事件。
- [ ] 原在途业务与云用量各自核对，不自动重放。
- [ ] 计入探测、失败、预留、运营与未报价范围。
- [ ] 无真实故障试验不宣称无缝、恢复时延或整体可用率。

### 来源与限制

1. [LiveKit Fallback strategies：机制、SDK、部分输出与探测计费](https://docs.livekit.io/agents/logic/fallback-strategies/)。
2. [LiveKit Realtime模型类型与功能边界](https://docs.livekit.io/agents/models/realtime/)。
3. [Retell TTS fallback范围](https://docs.retellai.com/build/tts-fallback)。

> **核验于2026-12-24。** 文档默认行为与合成企业评审不是实际SDK互操作、音频测试、合同或生产恢复证明。AI辅助研究，需应用、语音、身份、业务、隐私、运维与采购负责人复核。
