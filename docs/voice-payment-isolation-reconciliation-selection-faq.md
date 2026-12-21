# 企业语音收款选型：关录音不等于隔离，绑卡成功不等于账单已付

> **中文** | [English](voice-payment-isolation-reconciliation-selection-faq.en.md) · 2026-12-22核验。仅合成业务状态，不采集支付凭证、不通话、不扣款；不是合规或财务意见。

## 📌 ① 核心选型结论速览

**语音Agent负责解释账单与交接，不把支付凭证当普通LLM工具参数。** 合适时优先独立托管支付页；若通话内采集，必须在请求敏感输入前，真正隔离模型、转写、录音、分析与人工监听的全部消费者。

关录音只控制一个消费者，不证明端到端隔离。支付方式token、预授权、capture、账单标记已付与最终银行结算是不同事实；只能播报支付系统与业务系统共同核对的状态。

今日核验的Twilio文档明确区分`charge`与`tokenize`：省略`chargeAmount`或设为0会绑卡/tokenize，不是扣款；IE1/AU1还受具体connector范围限制。[1] 这是今天观察到的能力，不宣称今天刚发布。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：暂停录音后，让Agent听卡号是不是就安全了？

不是正常LLM收款工具的设计方式。录音、模型输入、流式转写、分析、坐席监听与下游日志是不同消费者；静音输出也不等于停止输入。

托管支付页把主动凭证录入移出语音链，但不能保证客户永远不会主动口述敏感信息。仍要明确提示、最小化留存并设计异常处置。通话内专用采集必须真实核验拓扑、失败时隔离和恢复，不能用几个布尔配置宣称合规。

### Q2：客户浏览器回到success页，就能播“支付成功”吗？

不能。应在可信后端核对tenant、账单ID、当前版本、金额、币种和原支付尝试；URL参数、模型自述或未验证回调都不是收款证据。

Tokenization是保存支付方式；预授权是授权/额度相关状态；capture按支付机构合同提交或记录扣款。Capture后仍要完成账单核对。账单已付与capture都不等于不可逆的最终银行清算。

### Q3：客户改了账单，或收款超时，不是再扣一次最省事吗？

不能把未知当失败。先核对原尝试与当前业务状态。旧版本账单上的真实扣款仍然是必须处理的金融事实，不能因为对话turn变化就丢弃。

“给客户看什么状态”与“执行什么交易”分离。退款、撤销、部分付款和争议需要独立业务规则，本例没有实现这些流程。

## 🧭 ③ 选型决策与参考架构

![官方Azure图标与独立收款边界](../site/workflows/payment-architecture.zh-CN.svg)

PSP框代表应用/托管支付边界，不冒充厂商服务图标；使用Azure服务并不自动认证整条支付链。[官方图标来源](../assets/vendor/azure-v25/NOTICE.txt)。

```mermaid
flowchart TD
  I["可信当前账单与客户付款请求"] --> P{"已有pending/unknown支付尝试？"}
  P -- 是 --> R["核对原尝试，不再发起扣款"]
  P -- 否 --> C{"托管采集或全部消费者已隔离？"}
  C -- 否 --> X["不采集敏感输入"]
  C -- 是 --> S["专用PSP采集"]
  S --> V["支付后端与当前账单核对"]
  V --> T{"绑卡 / 预授权 / capture / 账单已付？"}
  T --> A["只说已验证状态，最终结算另算"]
```

```mermaid
sequenceDiagram
  participant U as 客户
  participant V as 语音应用
  participant B as 账单后端
  participant P as 托管PSP
  U->>V: 支付这张账单
  V->>B: 核对当前版本、金额与币种
  B-->>V: 明确已确认请求
  V-->>U: 请只在独立支付流程输入凭证
  U->>P: 独立完成凭证录入
  P-->>B: 后端验证的支付证据
  V->>B: 核对当前账单与原支付尝试
  B-->>V: 已capture，账单更新仍在处理
  V-->>U: 正在核对付款，暂不声称账单已付
```

## 📊 ④ 多方案横向矩阵

| 维度 | Azure语音+托管PSP | Twilio Pay+connector | 开源编排/托管语音Agent |
| --- | --- | --- | --- |
| 采集边界 | 应用选择独立托管支付 | 专用通话内采集，核对connector与模式 | 必须接入合适的专用收款边界 |
| 音色/首音 | 未测；支付外可保留自然对话 | 收款提示不等于开放对话体验 | 模型选型不证明采集隔离 |
| 话术可控性 | 只播审定账单与当前台账事实 | 明确tokenize/charge不同结果 | 工具返回不直接等于业务真相 |
| 工具与状态 | 当前账单确认、原尝试核对 | 核验账户/地区/connector/语言与结果 | 核验重试、导出与回调语义 |
| 隔离责任 | 主动凭证输入离开模型链 | 逐项核验并行消费者与PCI要求 | 录音开关不足以替代隔离 |
| 成本 | 语音/运行、PSP、运维与异常核对 | 通话/Pay/connector/支付机构与运营 | 平台/模型/媒体/采集/支付机构 |
| 运维难度 | 自担身份、状态与对账 | 减少采集集成，不免除业务责任 | 核对合同边界与可观测性 |

Azure录音API支持暂停/恢复，但这不是模型输入隔离。[2] 当前ACS生命周期及breaking-change规则也影响独立电话接入选型，历史ACS图不能证明新客户可用。[3]

Twilio Pay Connector指南要求启用PCI Mode，并警告其账户级日志脱敏不能撤销；启用前须审查账户隔离边界。本研究没有修改任何账户配置。[4]

## 🧪 ⑤ 每万分钟规划与并发边界

**synthetic假设**：语音/运行10,000分钟×$0.12=$1,200；2,000笔计费交易×$0.10=$200；$40,000收款总额×2%=$800；固定运维$300；人工核对500分钟×$0.50=$250，合计**$2,750**。

以上费率全部是规划输入，不是Azure/Twilio/PSP报价。收款总额本身不是成本，按比例/按笔费用才计入。失败收费、退款、争议、税、电话传输、许可、最低承诺必须另询价，不静默按零处理。

50个语音会话不等于50个同时收款会话；应按真实进入采集的比例与持续时间规划采集器、账单API和核对worker。Little定律需要实测到达率和时长，本研究均未测。

合成首句安抚预算650ms（判停350ms+首音300ms）不包含客户输入或支付机构完成时间；真实支付确认时延为**not_measured**，不能为了满足响应目标提前宣布成功。

[本地模型](../experiments/enterprise-voice-workflows/payment.mjs) · [交互工作台](../site/workflows/payment.html)。不实际支付、不验回调、不测试媒体隔离，也不出具PCI认证；属于架构研究，不是模型benchmark。

[中文7-Card合成证据](../site/workflows/payment-cards.zh-CN.html) · [English](../site/workflows/payment-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 采集前确认tenant、账单版本、金额和币种。
- [ ] 区分同意讨论账单与真正付款授权。
- [ ] 选择独立托管或经过实际验证的隔离采集。
- [ ] 核验模型、转写、录音、分析、人工监听全部消费者。
- [ ] 原始凭证不进入prompt、工具参数与运行日志。
- [ ] 使用成熟集成在服务端验证支付机构证据。
- [ ] 绑卡、预授权、capture、账单已付、最终结算分别管理。
- [ ] 未知/旧账单尝试先核对，不自动重复扣款。
- [ ] 单独验收部分支付、退款、争议与断线恢复。
- [ ] 核验生命周期、地区/connector、合同与完整TCO。

### 来源

1. [Twilio Pay交易模式、地区、connector与结果](https://www.twilio.com/docs/voice/twiml/pay)。
2. [ACS录音控制与当前边界](https://learn.microsoft.com/en-us/azure/communication-services/concepts/voice-video-calling/call-recording)。
3. [ACS退役与breaking-change官方说明](https://learn.microsoft.com/en-us/azure/communication-services/acs-retirement-and-breaking-changes-guide)。
4. [Pay Connector前提与不可撤销PCI Mode](https://www.twilio.com/docs/voice/tutorials/how-capture-your-first-payment-using-pay)。

> 2026-12-22核验。产品能力使用官方文档；客户实现、合规、支付成功率、时延和真实费用未验证。采购前复核当前合同及[Azure计算器](https://azure.microsoft.com/pricing/calculator/)。
