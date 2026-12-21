# 企业预约语音Agent选型：空位查询不是预约成功，先短暂占位再确认

> **中文** | [English](voice-appointment-slot-lease-selection-faq.en.md) · 核验：2026-12-21。用于维修、咨询、门店服务等非紧急预约；不承担医疗决策。本文为架构设计与合成本地状态模型，**没有云端/语音模型测量**。

## 📌 ① 核心结论速览

**将“看见空位、暂时占位、客户确认、业务提交、通知送达”作为不同状态。** 当两名客户同时选09:00，流畅语音不能防止重复预订；正确的业务条件更新才能。企业已有预约系统应继续作为唯一权威，AI只调用受控接口。

默认先保留现有浏览器/App/电话入口与人工队列。自由解释可用原生语音；日期、时区、地点和费用复述使用审定文本/结构化卡片；实际确认不由模型生成的`consent=true`放行。慢接口先事实性安抚，超过等待预算转人工或回拨。

**当日核验，不冒充发布新闻**：Azure Voice Live概览于2026-12-21更新，仍明确区分原生实时模型和STT→文本模型→TTS配置。[1] LiveKit预置tasks文档标为Python beta，不能承诺Node.js开箱即用；异步工具的等待播报也不是预约事务。[2][3]

## 🎯 ② 客户与架构师Q&A

### Q1：模型已经问“明早九点可以吗”，为什么还会抢不到？

客户听到/回答期间，其他渠道也可能占用空位。查询应返回`slot_id、revision、时区、有效期`，短暂hold成功后才说“为您临时保留”；hold失败就重新查询，不能先承诺。

租期是业务产品选择，不是固定30秒或某厂商保证：要覆盖合理确认时间，同时避免僵尸占位。客户改日期、切账户或要求人工，使旧轮次确认失效。租期到期重新占位并复述，而非静默确认另一个时间。

### Q2：确认超时后，重试会不会预约两次？

可能。**超时表示结果未知，不表示没执行。** 用同一operation ID查原结果；相同请求重试只返回原回执，不再创建。operation ID被复用于另一客户/日期应拒绝。原预约系统若没有幂等/结果查询接口，先补适配与对账，不能靠提示词补偿。

Azure参考实现可用Cosmos DB的`_etag/If-Match`保护条件更新；多项事务受同一逻辑分区范围约束。[4] 这不把外部日历写入自动纳入事务：若外部系统才是权威，hold/确认必须由其原生能力实现，应用台账只记录请求和对账结果。

### Q3：原生、级联和全托管怎么选？

高自然度对话可验证Voice Live/GPT-Realtime/Gemini Live，关键业务状态仍在后端。术语与逐字日期复述优先显式文本路径；Twilio ConversationRelay托管STT/TTS并接业务LLM，但要验证流式文本与数字/日期规范化。[5]

LiveKit/Pipecat适合需要可编程流程与跨渠道状态的团队；Retell/Vapi适合快速电话PoC，但都需验证本企业日历、人工转接、超时结果与日志边界。**“支持function calling”不等于支持预约锁、幂等或人工确认。**

## 🧭 ③ 决策树与端到端架构

![官方Azure图标的预约Agent参考架构](../site/workflows/appointment-architecture.zh-CN.svg)

该图是Azure参考落地选项，不暗示所有产品已部署。APIM负责接口治理，业务应用负责状态；Cosmos DB仅在应用确为权威或记录台账时使用；Service Bus只做提交后通知，不负责判定预约成功。图标来自[微软官方V25包](../assets/vendor/azure-v25/NOTICE.txt)，未改动图形。

```mermaid
flowchart TD
  A["客户选择时间"] --> B{"权威预约系统支持原子hold/确认？"}
  B -- 是 --> C["查询版本与时区，短暂hold"]
  B -- 否 --> D["只读查询+人工确认；先补事务适配"]
  C --> E{"当前客户确认且租期有效？"}
  E -- 否 --> F["重新查询/取消旧回答计划"]
  E -- 是 --> G["同operation ID条件提交"]
  G --> H{"已查得持久业务结果？"}
  H -- 是 --> I["口播成功+通知，分别记录回执"]
  H -- 未知 --> J["核对原操作，不能重复创建"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant V as 语音/编排
  participant C as 权威日历
  participant H as 人工队列
  U->>V: 选择九点
  V->>C: 带版本请求hold
  C-->>V: 临时保留或冲突
  V-->>U: 复述日期、时区、地点，请确认
  U->>V: 当前明确确认
  V->>C: 幂等确认operation ID
  alt 提交结果已核对
    C-->>V: booking ID与持久回执
    V-->>U: 准确报告成功
  else 结果未知或超时
    V->>C: 查询同operation ID
    V->>H: 超预算带上下文交人工
  end
```

## 📊 ④ 方案选型决策矩阵

| 维度 | Azure Voice Live+企业日历 | LiveKit/Pipecat+所选模型 | Twilio/Retell/Vapi托管电话 |
| --- | --- | --- | --- |
| 接入边界 | 语音API不自动提供所有电话/人工队列；验证现有接入 | 框架/媒体/运营商分开选 | 核对电话国家、web兼容、人工路径与模型限制 |
| 首字与自然度 | 未测；分开安抚、最终确认与盲评 | 未测；判停/LLM/TTS分别采集 | 未测；不将营销数字当客户路径 |
| 话术可控性 | 日期/金额走审定文本或显式卡片 | 显式文本与工具门控可定制 | 验证数字、日期、音色规范化及受控播放 |
| 工具/状态 | 企业日历负责hold、条件写入与幂等 | 企业实现，责任与控制最多 | 托管通话不替代日历事务 |
| 可观测性 | 音频时间线、日历冲突、未知结果分别计数 | 自建导出，避免原始身份进trace | 事件/工具与CRM回执可导出性需PoC |
| 每分钟/TCO | 实际模型tier、音频/token、通道与运维报价 | 媒体、算力、模型、值班与运营 | 平台、STT/LLM/TTS、电话多腿、月费与并发 |
| 运维难度 | 减少语音集成，仍需业务适配 | 最可定制，工程责任高 | 首次交付较少流程代码，但数据/事务仍属企业 |

## 🧪 ⑤ 延迟预算、并发与每万分钟TCO

**全部数值为synthetic设计输入，不是供应商性能。** 参考顺序预算：判停350ms、意图/策略200ms、日历查询与hold600ms、审定确认首音300ms，合计1,450ms。它是逐段预算，不是实测P95；组件P95不能相加当端到端P95。实际工具更慢时，记录安抚首音与最终事实答案两个时间，不“优化”成只测请稍等。

每万AI基准分钟，语音$0.10/min、运行$0.02/min、2,000通各额外等待6秒=200计费分钟、人工1,200分钟×$0.50、固定$300：`10,200×0.12+600+300=$2,124`。费率为假设；号码、税、许可、迁移、未包含录音另列。等待已包含在基准里时不能再加一次。预约通数不能与音频/连接分钟互换。

容量要分三类：活跃语音会话、在途日历请求、人工回退。若20通/分钟、平均4分钟，平均80会话；25%同时查询得到20个**平均**日历请求，均不保证峰值。热点空位应冲突重查，不能靠扩大LLM并发增加日历容量。

[本地状态模型](../experiments/enterprise-voice-workflows/appointment.mjs)与[固定预算输入](../experiments/enterprise-voice-workflows/appointment.json)可复现；[交互工作台](../site/workflows/appointment.html)可体验抢位、改口、过期与重复确认。单进程测试不是分布式事务或云端延迟测评，因此不生成模型benchmark七卡。

[中文7-Card合成证据](../site/workflows/appointment-cards.zh-CN.html) · [English](../site/workflows/appointment-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前设计与上线验收Checklist

- [ ] 确认哪个系统是预约唯一权威，外部日历不被自有台账“虚拟提交”。
- [ ] 日期、时区、地点、服务类型与费用结构化复述，空位与临时占位不同口播。
- [ ] 两客户同版本抢位仅一名成功，冲突后明确重新查询。
- [ ] 租期、取消、客户改口/切账户、过期重选均有业务定义。
- [ ] 相同operation ID只能返回同请求结果，跨请求复用拒绝。
- [ ] 超时先查询已执行结果，不重试不可逆创建。
- [ ] 客户确认与权限来自受控渠道；模型参数不能自批。
- [ ] 成功口播引用持久booking回执，通知失败不能改写预约结果。
- [ ] 安抚/最终答案/业务提交/人工回退分别计时与计数。
- [ ] 同语种、噪声、日历冲突与负载下验证路线，再替换所有假设费率。

### 来源、时效与限制

1. [Azure Voice Live模型/计费范围](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live)。
2. [LiveKit prebuilt tasks与Python beta范围](https://docs.livekit.io/agents/prebuilt/tasks/)。
3. [LiveKit异步工具、进展与filler](https://docs.livekit.io/agents/logic/tools/async/)。
4. [Cosmos DB事务与乐观并发](https://learn.microsoft.com/en-us/azure/cosmos-db/database-transactions-optimistic-concurrency)。
5. [Twilio ConversationRelay实践](https://www.twilio.com/docs/voice/conversationrelay/best-practices)。

> 2026-12-21核验。官方文档支持的能力范围较高置信度；客户效果、地区/合同、模型准确率与延迟未测。采购前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)和当前条款。AI辅助整理，业务/合规承诺需人工批准。
