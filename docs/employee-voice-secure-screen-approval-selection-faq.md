# 企业员工语音助手选型FAQ：会话已登录、完成MFA、批准这笔业务，不是同一件事

> **中文** | [English](employee-voice-secure-screen-approval-selection-faq.en.md) · 2026-12-24核验。官方身份/工具机制 + 既有合成工单审批重放；无真实身份提供商、员工数据或外部业务写入。

## 📌 ① 核心选型结论速览

**语音负责理解和准备，可信业务界面负责核对具体敏感动作，业务后端负责当前授权与一次性结果。** 不把“声音像本人”“刚才登录过”“口头说yes”当成三者的替代。

员工设备服务请求可先生成草稿；涉及敏感数据或高影响动作时，按组织策略转到已知企业App/网站确认，必要时使用Entra等现成身份系统step-up。认证应使用成熟库，不自造token、验证码或声纹认证协议。

原生、级联和托管平台均可作为语音入口；**选型硬门是所需渠道能否安全完成用户身份、工具授权、明确草稿批准及业务收据**，不是哪家更会模仿员工语气。

## 🎯 ② 客户与架构师灵魂拷问Q&A

### Q1：已经加入公司语音房间，还要重新核验业务权限吗？

需要区分媒体与业务。LiveKit房间token描述加入/发布/订阅等媒体权限，生产token由受控后端发出；它不自动授予CRM、采购或员工数据访问权。[4] 房间participant identity也不能直接当成后端已验证员工身份。

Copilot Studio同样分开“谁可以与Agent聊天”和“工具使用作者身份还是用户连接”。需要按用户权限访问数据或代办，应核验对应工具的User authentication，而不是把作者高权限连接默认借给所有来访者。[2][3]

### Q2：完成MFA，是不是就能自动执行刚才所有请求？

不是。认证可信度回答“当前主体满足什么身份策略”；业务授权回答“此主体现在能否对这个资源做此动作”；批准回答“用户是否同意这个精确草稿”。金额、资源、收件人或版本变化，应触发相应新审阅，不能无限扩展一次MFA。

Entra authentication context可对应用内敏感动作要求附加策略，需支持的用户登录应用、正确配置和相应许可。[1] **不要硬编码某个tenant的context ID，也不要仅凭`acrs`存在就声称MFA已执行**：官方明确，未绑定策略的context也可能被签发。核验实际策略绑定、claims满足和业务权限，令牌验证交给成熟库。

### Q3：电话/纯语音没有屏幕，能让客户把验证码读给Agent吗？

不要让模型成为密码、验证码或恢复信息的收集器。可以提供已知企业App中的待办入口，让用户直接在可信界面完成认证与审阅；无法完成时保留草稿或转授权人工流程，不静默降级成“说yes就行”。

Copilot Studio当前工具用户认证文档列Custom Website、Teams等支持渠道，也列Mobile App、Demo Website等不支持；这只描述该**具体认证能力**，不代表整个平台或所有自建移动端都不可用。[2] 未列明的电话/语音渠道必须逐项验；不能从聊天登录功能外推。

## 🧭 ③ 决策、参考架构与时序

```mermaid
flowchart TD
  V["员工语音请求"] --> P{"是否涉及受限数据或敏感动作？"}
  P -- 否 --> R["按当前用户授权读取 / 准备草稿"]
  P -- 是 --> A{"目标渠道支持所需身份与工具授权？"}
  A -- 否 --> S["已知企业App / 安全网站 / 授权人工"]
  A -- 是 --> I["成熟身份库核验；按策略step-up"]
  I --> C["可信界面显示精确草稿与业务影响"]
  S --> C
  C --> B["后端核对主体、资源、动作、版本与当前批准"]
  B --> E["幂等执行并取得业务收据"]
```

```mermaid
flowchart LR
  U["员工语音客户端"] --> M["媒体会话权限"]
  M --> O["语音Agent：理解、检索、生成草稿"]
  O --> D["企业业务草稿与操作ID"]
  D --> S["独立可信审阅界面"]
  S --> I["现成IdP / 条件访问 / 用户连接"]
  I --> B["业务API授权与审批门控"]
  S --> B
  B --> T["企业系统与可核对收据"]
  T --> O
  O --> U
```

图中为职责框而非手绘供应商图标。音频/token不应跨模型上下文混用；身份与批准控制面独立于实时语音数据面。

```mermaid
sequenceDiagram
  participant U as 员工
  participant V as 语音Agent
  participant S as 已知企业界面
  participant I as 身份与策略
  participant B as 业务后端
  U->>V: 准备设备服务请求
  V->>B: 创建未批准草稿
  B-->>S: 精确草稿与版本
  U->>S: 直接查看并请求批准
  S->>I: 按策略认证 / 必要时step-up
  I-->>S: 当前身份策略结果
  S->>B: 绑定主体与此草稿的批准
  B->>B: 再验权限与版本，幂等执行
  B-->>V: 已核实业务收据，或未知待核对
  V-->>U: 如实播报，不提前说完成
```

## 📊 ④ 入口与平台横向矩阵

| 维度 | 原生实时语音+自有后端 | 受控级联+企业界面 | 托管Agent/连接器 |
| --- | --- | --- | --- |
| 首音/批准等待 | 首音未测；用户审阅另计 | 同左，文本门控不代替批准 | 区分平台响应、认证窗口和业务完成 |
| 自然度 | 目标模型听评 | 可选TTS，另测轮次 | 验实际模型/voice组合 |
| 话术可控性 | 不能由prompt授权敏感动作 | 固定回读与屏幕明细 | 检查是否有独立批准surface |
| 工具体验 | 最小工具权限，后端再验 | 草稿/批准/执行分离 | 用户连接与作者连接分别验 |
| 每分钟成本 | 模型/媒体+审批等待+身份集成 | 语音组件+界面/身份/业务系统 | 平台/模型+许可/连接器+保留工程 |
| 运维难度 | 需自有端到端身份/策略集成 | 组件较多，职责清晰 | 较少部署，但渠道/权限能力必须逐项验 |

选择的身份与批准能力必须在实际部署渠道运行；开发token server、测试页面或截图不能证明生产授权已完成。[2][4]

## 🧪 ⑤ 每万基础助手分钟TCO、等待容量与7-Card

**synthetic预算**：10,000基础助手分钟，每任务5分钟，共2,000任务；15%需要独立批准，共300次；假设每次等待0.75分钟，共225额外语音保持分钟。基础语音10,000×USD0.08=$800；等待225×$0.08=$18；每次批准事件假设$0.01=$3；本期身份/策略分摊$250；集成分摊$300。合计**USD1,371 / 每万基础助手分钟**。

若等待期间保持语音连接，客户实际连接为10,225分钟；基础分母与额外等待不能重复混算。释放语音后等待审批可能省部分运行时间，但重连、恢复身份、限额与客户体验要重新验证；**不能推断所有供应商已停止计费**。

费率和等待均为假设；身份许可、工具连接器、电话、存储、实施、支持和税费需真实报价。这不是Entra或Copilot Studio许可价格。并发按“活跃语音”“等候批准”“业务执行中”分开规划，不把300次月审批当成300路同时会话。

[本地重放脚本](../experiments/voice-economics/approval-report.mjs)复用[现有Business门控](../apps/retell-demo/server/business.ts)与MemoryStore：未批准拒绝、其他owner拒绝、错误版本拒绝、撤回后拒绝，三次已批准重试只建一个合成工单。**这不是新增身份服务，也不证明真实MFA、HTTP/CSRF、跨租户隔离或外部写入原子性。**

[封存结果](../experiments/voice-economics/approval.report.json) · [中文7-Card](../site/economics/approval-cards.zh-CN.html) · [English](../site/economics/approval-cards.html)。运行：`node --import tsx experiments/voice-economics/approval-report.mjs`；不启动服务器、不访问IdP、不拨号。

## 🛠️ ⑥ 售前设计与上线验收Checklist

- [ ] 媒体房间身份、业务主体、工具连接分别核验。
- [ ] 敏感数据按用户权限获取，不默认用作者高权限。
- [ ] 用成熟身份库，认证秘密不进入prompt、转写或语音。
- [ ] 实际渠道支持所需身份/连接器/认证窗口。
- [ ] Step-up策略有真实绑定，不把context字符串当MFA证明。
- [ ] 精确草稿、主体、资源、动作和版本展示给批准者。
- [ ] 变更、撤回、权限失效和重复执行分别验收。
- [ ] 未知业务结果先对账，不盲目再写或提前播报完成。
- [ ] 等待/断开/重连有真实计量与身份恢复规则。
- [ ] 真实IdP、HTTP边界、策略与外部业务系统另行端到端验证。

### 来源、时效与每日能力观察

1. [Entra应用内敏感动作authentication context](https://learn.microsoft.com/en-us/entra/identity-platform/developer-guide-conditional-access-authentication-context)。
2. [Copilot Studio工具用户认证与渠道矩阵](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configure-enduser-authentication)。
3. [Copilot Studio对话用户认证](https://learn.microsoft.com/en-us/microsoft-copilot-studio/configuration-end-user-authentication)。
4. [LiveKit前端token与生产后端边界](https://docs.livekit.io/frontends/build/authentication/)。
5. [Defender敏感会话动作step-up教程，12月21日更新](https://learn.microsoft.com/en-us/defender-cloud-apps/tutorial-step-up-authentication)。

**本轮能力观察**：现有Microsoft能力可将策略重评估放在敏感动作而非只在登录；Copilot Studio也明确区分对话登录与工具用户连接。应按动作与渠道设计，而不是仅在语音Demo前加一次登录。文档更新不等于当天新发布；本轮没有租户实测。

> **2026-12-24核验。** 官方机制/限制证据高，实际策略、许可、渠道适配和业务安全性未验证。采购前复核[Azure定价计算器](https://azure.microsoft.com/pricing/calculator/)及身份/平台合同。AI辅助编写，部署须身份与业务owner共同评审。
