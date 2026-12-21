# 企业语音跨渠道续办选型：电话断开后从App继续，不重放未确认的业务动作

> **中文** | [English](voice-cross-channel-continuation-selection-faq.en.md) · 核验：2026-12-22。AI辅助架构研究；只用合成账户与本地状态，不访问真实身份库/电话平台。媒体恢复率、模型效果和云端延迟**未测**。

## 📌 ① 核心结论速览

**媒体重连、模型上下文恢复、企业身份刷新与业务续办是四件事。** 客户电话掉线后打开App，应继续同一工单的当前事实，而不是把旧录音重放给模型，再执行一遍退款或预约。

恢复引用只定位业务，不授予身份。App用企业既有认证核对当前账号与范围；业务台账保留原operation ID和结果。新渠道原子领取控制权版本后，旧渠道不能开始新写入；原操作若仍pending/unknown，先核对结果，不能因换渠道视作未执行。

当日文档核验显示：Gemini的Bidi会话恢复与Live Interactions维护重连有不同范围；GPT-Live分别管理语音、转写与后端任务进展。[1][2] 这些服务机制不自动迁移CRM事务，也不证明端到端无感切换。

## 🎯 ② 客户与架构师Q&A

### Q1：给客户发一个“继续办理”链接，能免核身吗？

不能。引用应最小化、不放原始客户资料或长期凭证；持链接者还需当前已认证会话，且业务对象属于其权限范围。使用现有身份平台/认证库，不自制安全令牌或用来电号码、模型识别人名替代认证。

用户切账户、会话到期、职责变化或恢复窗口过期后，旧权限不继承。若需要人工重新核验，保留已经确认的非敏感诉求，让客户少重复解释，而不是绕过核验。

### Q2：电话其实没挂，网页也开始说话/提交，会不会双重操作？

需要业务控制者版本，而不只是UI里的`isConnected`。每次接管递增owner epoch，所有新业务写请求检查当前owner+epoch；两渠道同时抢同版本只允许一个成功。旧通道收到通知后停止输出，但**最终写门控不能只依赖通知及时送达**。

原已执行/在途动作与控制者变更分开：换owner不撤销交易。若原操作已完成，报告原回执；未知则按原ID查询。新动作还需当前客户确认与业务系统幂等，不能让“接管成功”直接变成“可重试退款”。

### Q3：原生、级联和托管平台对恢复有什么不同？

模型供应商可能保留对话上下文或提供重连机制，但企业要自己决定可带回哪些事实、未完成动作和审定条款。原生路线自然恢复口语语境；级联可显式重建文本摘要；托管电话方案需验证web/App接入、导出业务引用、人工桥与计费腿生命周期。

主流框架/云平台的resumption、room reconnect、agent handoff并非同一种概念。用实际模型ID/API/SDK测试断网、进程重启、切账号、双端争用和结果未知，不把“支持重连”写成RPO=0/RTO=0。

## 🧭 ③ 决策、参考架构与续办时序

![官方Azure图标的跨渠道业务恢复参考](../site/workflows/continuation-architecture.zh-CN.svg)

APIM处理接口治理，应用/权威系统实现owner条件更新与operation对账。Cosmos DB台账是Azure选项，不能自动把外部CRM纳入事务；Service Bus通知旧owner让出，条件版本检查仍是最终门控。[图标来源](../assets/vendor/azure-v25/NOTICE.txt)。

```mermaid
flowchart TD
  A["客户从新渠道继续"] --> B{"当前账号与业务范围已核验？"}
  B -- 否 --> C["认证/人工核验，不返回敏感业务内容"]
  B -- 是 --> D["读取业务对象、原操作与当前owner epoch"]
  D --> E{"领取当前控制权成功？"}
  E -- 否 --> F["刷新当前状态，避免双端写入"]
  E -- 是 --> G{"原操作状态"}
  G -- pending/unknown --> H["查询原operation，不自动重放"]
  G -- committed --> I["报告原持久回执"]
  G -- none --> J["当前确认后进入权威业务校验"]
```

```mermaid
sequenceDiagram
  participant P as 旧电话通道
  participant U as 客户App
  participant R as 续办控制
  participant B as 业务系统
  P->>B: 原operation提交
  B--xP: 回执丢失，结果未知
  U->>R: 当前认证，申请继续同工单
  R->>R: 条件领取新owner epoch
  R-->>P: 请求停止旧输出
  P->>R: 旧epoch的新写请求
  R-->>P: 拒绝，当前owner已变化
  R->>B: 查询原operation实际结果
  B-->>U: 当前结果或明确待核对
```

## 📊 ④ 横向选型矩阵

| 维度 | 云模型原生恢复机制 | 自建级联/业务恢复服务 | 托管电话+App/人工续办 |
| --- | --- | --- | --- |
| 接入边界 | 同API/型号支持范围，不自动跨电话/App | 各通道独立媒体，共享业务引用 | 验证实际web/电话/人工组合，不能想当然 |
| 首字/恢复体验 | 未测；连接ready、可听首音、业务可用分开 | 未测；摘要/认证/对账与音频逐段测 | 未测；等待、多腿与坐席就绪需记录 |
| 话术可控性 | 不能让旧对话覆盖当前业务状态 | 显式事实快照、审定文本与当前确认 | 平台上下文加企业当前状态门控 |
| 工具/状态 | 模型history不代替CRM持久结果 | 企业拥有owner、幂等、未知结果核对 | 托管运行不代管企业身份与事务 |
| 可观测性 | 供应商会话ID映射到业务ID，最小化 | 记录接管/冲突/原操作核对原因码 | 验证事件/工具/通话腿与CRM对齐 |
| 每分钟成本 | 新会话、重连、历史/后端与通道实际计量 | 业务读取、存储、值班与重叠通道 | 电话/App同时在线、人工等待与月费 |
| 运维难度 | 服务减少媒体工作，业务恢复仍需设计 | 控制最多，跨渠道状态责任高 | 集成较少但受产品能力限制 |

AzureVoiceLive文档区分资源类型、模型和区域处理范围；[3] 换媒体渠道也不自动允许把客户内容换区域处理。

## 🧪 ⑤ 延迟预算、并发与TCO

**合成顺序预算**：当前认证验证200ms、工单读取200ms、领取owner150ms、原操作查询500ms、首段受控语音300ms，共1,350ms，不是实测P95。实际登录/人工核验可显著更长，需明确提示；“连接好了”不能代替“业务已恢复”。

10,000基准AI分钟，额外新旧通道重叠100分钟，语音+运行$0.12/min，2,000额外读取×$0.001，人工1,000分钟×$0.50、固定$300，合计**$2,014**。所有费率假设；不代表任一厂商报价。历史上下文token、电话腿、身份系统、许可与录音另列。已包含重叠时间不得再重复收费。

容量区分：媒体会话、恢复请求、原操作查询和人工续办。50活跃客户若20%临时双端，则可能多10条媒体连接；这只是示例需求，未验证平台配额。加会话槽不能解决对同工单的写竞争，应使用条件owner与业务幂等。

[本地续办模型](../experiments/enterprise-voice-workflows/continuation.mjs)和[工作台](../site/workflows/continuation.html)验证同版本争用、旧owner、新账号、过期和unknown。模型不实现真实认证/媒体关闭，`allowed`仅代表可进入权威业务系统再校验。

[中文7-Card合成证据](../site/workflows/continuation-cards.zh-CN.html) · [English](../site/workflows/continuation-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 媒体、模型history、身份与CRM恢复各有定义和可观测里程碑。
- [ ] 恢复链接只定位业务；当前主体与权限另外核验。
- [ ] 切账号/撤权/过期不继承旧授权，敏感内容不进URL。
- [ ] 两渠道同epoch争用只一端成功；旧owner新写被拒绝。
- [ ] 通知丢失也靠最终条件检查阻止旧端，不能只靠前端静音。
- [ ] 原operation ID及状态保留，unknown不重放，committed不重复执行。
- [ ] 新动作仍需当前确认与业务系统幂等。
- [ ] 人工接管有当前上下文与回执，不承诺所有情况完全零复述。
- [ ] 各模型/API/SDK分别测试重连、重启、切端与区域限制。
- [ ] 计量新旧连接、历史/后端、对账与人工，未测指标保留null。

### 官方来源

1. [Gemini session management与不同API范围](https://aistudio.google.com/docs/live-api/session-management)。
2. [GPT-Live session、转写与后端任务](https://developers.openai.com/api/docs/guides/live-conversations)。
3. [Azure Voice Live使用与资源/处理范围](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/voice-live-how-to)。
4. [GPT-Live delegation业务职责](https://developers.openai.com/api/docs/guides/live-delegation)。

> 2026-12-22核验。官方能力范围有来源，真实恢复率、身份/业务系统、成本与延迟未验证。采购前复核[Azure定价](https://azure.microsoft.com/pricing/calculator/)和产品条款。不是生产认证或自定义认证实现。
