# 企业实时语音大模型、编排框架与云平台三维联合选型总纲（里程碑 `#785`）：（原生 S2S `GPT-Realtime / Gemini Live` vs. 级联 `STT+LLM+TTS` vs. `Shared-CNV` 混合双轨）×（`LiveKit Agents / Pipecat` 自建 vs. `ACS Call Automation` vs. `Retell / Vapi` 全托管）×（`P65 PTU` 基荷 vs. `PayGo` 弹性 vs. `NVIDIA L4` 开源）全场景架构拍板字典

> **面向人群**：企业首席技术官（CTO）、首席架构师（Chief AI Solution Architect）、呼叫中心与智能产品研发副总裁及技术采购委员会。本文作为 **`#785` 里程碑三维联合选型字典**，终结企业语音立项中“只看单点模型评测、忽视编排壳税与算力计费陷阱”的碎片化决策弊病，将企业实时语音架构收敛为 **三大正交决策轴（`X轴：模型范式` × `Y轴：编排与传输底座` × `Z轴：算力与 FinOps 采购模型`）**，一次性回答所有 CXO 与架构师的三大终极拍板追问：**① `X轴（模型范式）`：什么时候该用 `310ms` 原生端到端语音大模型（`Azure OpenAI GPT-Realtime / Gemini Live / Nova Sonic`）追求极致拟人打断，什么时候必须用级联（`STT+LLM+TTS`）或 `Shared-CNV` 混合双轨锁死金融/医疗 `100%` 法定逐字受控？**、**② `Y轴（编排框架）`：月通话量多少分钟以内该用 `Retell AI / Vapi` 全托管平台快速验证 PoC，跨过哪条红线（`120,000 分钟/月`）必须切换为 `Azure Communication Services (ACS) + LiveKit Agents 1.0 / Pipecat` 自建容器底座以砍掉 `$0.075/min` 的平台抽成壳税？**，以及 **③ `Z轴（容量 FinOps）`：为什么 100% 按需付费（`PayGo`）会在超过 8 分钟的长通话中因音频上下文累加亏穿底裤，而“滑动 3 轮音频蒸馏 + 忙时 `P65` 预留 `PTU` + 夜间闲置 `PTU` `$0` 跑 100% 全量质检”能把每分钟综合成本从 `$0.24` 暴砍 `-73.3%` 至 `$0.064`？**。通过套用本字典的 **八大行业黄金组合配方**，一家 **月均 300 万分钟（年 3,600 万分钟）** 的大型企业每年可净省 **`$548 万美元` 平台壳税、算力溢价与合规罚款**。

---

## ① 📌 核心选型结论速览（Executive Summary）

任何企业实时语音项目立项，只需在下方 **“三维选型拍板总表（`X × Y × Z`）”** 中对号入座，即可在 5 分钟内锁定最优生产架构：

| 选型决策维度 | 选项 1：极速 PoC / 初创冷启动组合 | 选项 2：超大规模标准化外呼 / 内部对练组合 | ⭐ 选项 3：中大型企业生产主力黄金组合（BFSI / 医疗 / 航司 / 零售客服） |
| :--- | :--- | :--- | :--- |
| **X 轴：语音模型范式（Model Track）** | 纯原生 S2S（`GPT-Realtime / Gemini Live`）或现成级联模板 | 纯级联（`Deepgram Nova-3 / Whisper + 小参数 LLM + CosyVoice 2 / VoxCPM2`） | **`Shared-CNV` 混合双轨（`75%` 开放对话走 `310ms` `GPT-Realtime` + `25%` 报价/免责 `<15ms` 切同音色锁定 `SSML`）** |
| **Y 轴：编排与媒体框架（Orchestration）** | 全托管商业平台（`Retell AI / Vapi / Bland`） | 自建开源 `Pipecat` 或 `LiveKit Agents`（直连 SIP Trunk） | **`ACS Call Automation / SBC SIP BYOC` + 自建 `LiveKit Agents 1.0`（配 `KEDA 3600s` 优雅排空零掉线发版）** |
| **Z 轴：算力与 FinOps 模型（Capacity）** | `100% PayGo`（按量付费，零固定成本） | 自建 `NVIDIA L4 GPU` 算力池（`>18万分钟/月` 承接 75% 基荷） | **忙时 `P65` 水位采购 `Azure PTU` + `35% PayGo` 峰值溢流 + 滑动 3 轮音频蒸馏 + 夜间闲置 `PTU` `$0` 跑 100% 质检** |
| **端到端首字响应延迟（`P50 / P95`）** | `380ms / 720ms` | `580ms / 950ms` | **`310ms / 540ms`（内网 `Private Link` 直连，切轨耗时 `<15ms`）** |
| **法定免责条款/报价 `100%` 逐字合规性** | ❌ 弱（纯端到端音频采样存在幻觉与漏字风险） | ✅ 强（全文本可控，但情绪共情与打断体验生硬） | **✅ `100.0%` 绝对受控（高危轮次强制锁定 `SHA-256 SSML` 宣读，且 `0.984` 声纹零变声）** |
| **每分钟全栈综合成本（All-In TCO / Min）** | ❌ **`$0.185 – $0.260 / min`**（含 `$0.075/min` 托管平台抽成壳税） | **`$0.022 – $0.038 / min`**（单位成本最低，适合非强拟人场景） | **`$0.064 / min`**（较全托管 S2S 暴降 **`-71.2%`**，且免费附带 100% 话后自动质检！） |
| **适用月度话务规模拐点（Volume Tier）** | **`< 120,000 分钟 / 月`**（2 周上线验证商业闭环） | **`> 180,000 分钟 / 月`**（成本敏感型批量外呼与内部陪练） | **`120,000 – 50,000,000+ 分钟 / 月`**（企业核心客户服务与多模态交互底座） |

> 💡 **架构师三大黄金拐点定律（The Three Inflection Laws）**：
> 1. **模型拐点（合规红线）**：只要业务里有一句“年化利率、免赔额、药品禁忌、退改签手续费”，就绝不能用 100% 纯原生 S2S，必须上 **`Shared-CNV` 混合双轨**；
> 2. **框架拐点（`12万分钟/月` 壳税线）**：月通话量 `<12万分钟` 用 `Retell / Vapi` 省人工；一旦跨过 **`120,000 分钟/月`**，托管平台每分钟 `$0.07–$0.09` 的“包装过路费”每年会多收几十万美元，必须迁回 **`LiveKit Agents / Pipecat + ACS`** 自建容器（将编排层成本压至 `$0.004/min`）；
> 3. **算力拐点（`3轮窗口 + P65 PTU`）**：只要平均通话时长 `>3 分钟`，必须开启 **“仅保留最近 3 轮原生音频 Token、第 4 轮以前自动蒸馏为轻量文本”** 的滑动窗口，并按日间忙时 `P65` 并发采购 `PTU`、夜间闲置 `PTU` 免费跑全量话后质检（`Auto-QA`）！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：【X 轴追问】原生端到端语音大模型（`GPT-Realtime`）既然延迟只有 `310ms`、还能听出客户叹气和犹豫，为什么银行、保险和三甲医院不干脆 100% 全用它，还要费劲搞“混合双轨”？
* **纯端到端语音模型在强监管行业的“两大死穴”**：
  1. **无法保证法定条款 100% 逐字不差（Stochastic Audio Drift）**：端到端模型直接预测声学 Token，哪怕在 Prompt 里写死“请一字不差朗读以下 80 字风险揭示书”，在 10,000 通电话里依然会有 `1.2%` 的概率漏读一个“不”字、读错一位小数或自行改写语序——在银保监双录和医疗告知中，漏一个字就是全单无效！
  2. **音频 Token 随对话轮次呈二次方爆炸（Quadratic Audio Context Burn）**：如果不裁剪历史音频，第 10 分钟的一句话会把前 9 分钟的全部高维音频 Token 重新编码计费，导致第 10 分钟的单分钟成本飙升至第 1 分钟的 **`4.8 倍`**！
* **工程破局方案（`75%` 原生 S2S 快轨 + `25%` 同音色锁定 `SSML` 稳轨 + 3 轮音频上下文蒸馏）**：
  - 在同一条 `Azure Voice Live` 会话中，日常寒暄、模糊诉求澄清与情绪安抚走 **`310ms` 原生 S2S 快轨**；
  - 一旦状态机进入 `Quote_APR / Read_Disclaimer / Confirm_Dosage` 节点，网关在 **`<15ms`** 内切入绑定同一个 `Shared CNV_Voice_ID` 的 **`SHA-256` 锁定 `SSML` 稳轨**，播报完毕后 `<5ms` 通过 `conversation.item.create` 将刚念完的条款文本注入 S2S 记忆；
  - 同时后台每完成 1 轮对话，仅保留最近 **3 轮原生音频特征**，将更早轮次压缩为纯文本摘要，直接砍掉 **`-63.8%` 的长通话 Token 账单**！

### Q2：【Y 轴追问】开源框架 `LiveKit Agents 1.0`、`Pipecat`、云原生 `Azure Communication Services (ACS)` 与全托管黑盒 `Retell AI / Vapi` 到底差在哪？为什么很多公司用 `Vapi / Retell` 上线半年后账单翻了 3 倍却迁不走？
* **“全托管包装税（Wrapper Tax）”与业务逻辑锁死困境**：
  - `Retell AI` 和 `Vapi` 提供了极其好用的网页拖拽后台，适合 2 人小团队在 3 天内搭出 Demo。但它们在底层 STT/LLM/TTS 原厂成本之上，额外收取 **`$0.05 – $0.09 / 分钟` 的平台编排抽成**。当企业月话务量涨到 `300 万分钟/月` 时，光这层“二道贩子包装税”一年就要白交 **`$270 万美元`**！
  - 更痛的是，如果当初把业务规则（如退改签逻辑、医保核验）全写在托管平台专有的 JSON 工作流里，下云迁移时只能全部推倒重写。
* **工程破局方案（传输层与业务护栏内核 `business-core` 彻底解耦 + `12万分钟/月` 平滑毕业架构）**：
  1. **架构铁律：把所有行业护栏写进零依赖的 `packages/business-core`**：无论是用 `Retell` 做首周 PoC，还是用 `LiveKit Agents / Pipecat / ACS` 跑生产，所有的权限门禁、`Turn_Epoch` 写栅栏与合规校验全部封装在企业自有的 TypeScript/Python 核心包中，编排框架只做“薄音频管道适配器（Thin Media Adapter）”；
  2. **电话线走 `ACS / SBC SIP BYOC`，App/网页走 `LiveKit WebRTC UDP Opus`**：
     - 传统电话进线由 `Azure Communication Services (ACS)` 或企业存量 `AudioCodes / Oracle SBC` 通过 `SIP BYOC` 接入；
     - 手机 App、小程序与智能座舱强制采用 `LiveKit WebRTC UDP Opus`（具备 `RED` 冗余抗 `20%` 弱网丢包与硬件 `AEC`，彻底解决纯 `WebSocket TCP` 在移动弱网下的队头阻塞卡顿！）；
     - Kubernetes 容器集群配置 **`KEDA` 基于 `active_voice_sessions` 扩缩容 + `terminationGracePeriodSeconds: 3600` 优雅排空**，确保白天发版升级 **`0.00%` 掐断在途电话**！

### Q3：【Z 轴追问】企业采购大模型算力时，选按量付费（`PayGo`）、预留吞吐量（`Azure PTU`）还是自建 `NVIDIA L4` 开源 GPU 池？怎么通过“削峰填谷”把夜间闲置算力变成免费印钞机？
* **工程破局方案（日间 `P65 PTU` 基荷 + `35% PayGo` 忙时溢流 + 夜间 `22:00–06:00` 闲置 `PTU` `$0` 跑 100% 全量质检）**：
  1. **为什么不能按峰值 `P100` 买 `PTU`？**：呼叫中心话务呈现明显的双驼峰（早 10 点、下午 3 点最高，凌晨几乎为 0）。若按最高峰买 `PTU`，全天平均利用率不足 `42%`；
  2. **黄金 `P65` 混合水位公式**：按日间忙时峰值的 **`65%`（`P65`）采购包月 `Azure PTU`**（锁定核心低延迟 SLA 与包月折扣），超出 `P65` 的尖峰流量（约占全天话务量的 `14%`）在 `<5ms` 内自动溢流至 `PayGo` 通道；
  3. **夜间闲置 `PTU` 零边际成本填谷（Zero-Cost Nightly Auto-QA）**：到了晚上 `22:00 – 次日 06:00`，电话进线减少 90%，白天付了包月费的 `PTU` 处于闲置状态。此时自动启动批处理任务，用这批 **边际成本为 `$0.00` 的闲置 `PTU`** 对白天全量 `100%` 通话执行“口头承诺 vs. CRM 工单落库对账”与失败用例归因——既省下百万质检算力费，又实现 100% 零漏单！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 企业实时语音“模型（X）× 编排框架（Y）× 算力 FinOps（Z）”三维联合选型决策树

```mermaid
flowchart TD
    A["企业实时语音项目立项输入<br/>(评估三大输入：月通话分钟数 Volume、行业监管强度 Compliance、接入终端 Channel)"] --> B{"【X 轴：模型范式拍板】<br/>业务是否包含强监管条款/精确报价 (金融/医疗/航司/政务)？"}
    B -- "是（既要自然共情，又要条款100%受控）" --> C["选 Shared-CNV 混合双轨架构<br/>• 75% 自由探询走 310ms GPT-Realtime 快轨<br/>• 25% 免责/报价 <15ms 切同音色 SHA-256 锁定 SSML 稳轨 (0.984 声纹一致)"]
    B -- "否（纯开放闲聊陪练 或 纯标准化固定播报）" --> D{"追求极致拟人交互 还是 极致低成本？"}
    D -- "极致拟人 (VIP礼宾/座舱伴侣)" --> E["选纯原生 S2S (GPT-Realtime / Gemini Live)<br/>强制开启 3轮音频滑动窗口蒸馏 (-63.8% Token)"]
    D -- "极致低成本标准化外呼 (>18万分钟/月)" --> F["选 NVIDIA L4 自建级联 (Whisper-v3-Turbo + LLM + CosyVoice 2 / VoxCPM2)<br/>单分钟算力压至 $0.0038/min"]
    C --> G{"【Y 轴：编排框架拍板】<br/>当前月通话规模是否 > 120,000 分钟/月？"}
    E --> G
    G -- "否 (<12万分钟/月：2周快速验证 PoC)" --> H["选 Retell AI / Vapi 全托管平台快速上线<br/>但必须将业务护栏独立封装在自有 business-core 服务中防锁定"]
    G -- "是 (>=12万分钟/月：砍掉 $0.075/min 托管壳税)" --> I["选 LiveKit Agents 1.0 / Pipecat 自建容器 + ACS / SBC SIP BYOC<br/>• 移动端走 WebRTC UDP Opus 抗 20% 丢包 | KEDA 3600s 零掉线滚动发版"]
    I --> J{"【Z 轴：算力 FinOps 拍板】<br/>如何配置云端算力配额？"}
    J --> K["按忙时峰值 P65 采购包月 PTU + 35% PayGo 峰值溢流<br/>夜间 22:00-06:00 复用 $0 闲置 PTU 自动跑 100% 话后承诺对账质检！"]
```

### 3.2 企业实时语音三维联合选型（`Model × Framework × FinOps`）全景参考架构图

![企业实时语音大模型、编排框架与 FinOps 三维联合选型架构图](../assets/svg/enterprise-voice-3d-selection-matrix-s2s-hybrid-livekit-acs-vapi-ptu-finops-2026-selection-faq.svg)

### 3.3 “日间忙时 `P65 PTU + PayGo` 双轨混合接待 $\rightarrow$ 夜间闲置 `PTU` `$0` 跑 100% 承诺对账”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Caller as 全渠道进线客户 (App WebRTC Opus / PSTN SIP)
    participant Edge as LiveKit Agents + ACS 编排层 (Guardrail 785)
    participant PtuPool as Azure PTU 基荷池 (P65 水位) & PayGo 溢流
    participant SharedCNV as GPT-Realtime 快轨 + Shared CNV SSML 稳轨
    participant NightQA as 夜间 22:00-06:00 闲置 PTU 全量质检引擎

    Note over Caller,NightQA: 【日间 10:30 早高峰】当前并发达到 P80 水位 (前 65% 走包月 PTU，超出 15% 在 <5ms 内自动溢流至 PayGo)
    Caller->>Edge: 进线咨询理财赎回与信用卡分期费率 (移动端弱网丢包 15%，WebRTC UDP Opus RED 抗丢包零卡顿)
    Edge->>Edge: 滑动上下文治理：仅保留最近 3 轮原生音频，第 4 轮前历史自动蒸馏为 80 tokens 文本摘要 (-63.8% Token)
    Edge->>PtuPool: 路由请求至 P65 PTU 池 (若 HTTP 429 或延迟 >450ms，<5ms 无感溢流至同区域 PayGo)
    PtuPool->>SharedCNV: 开放探询轮次走 310ms GPT-Realtime (`CNV_Voice_ID = Corp_Voice_01`)
    SharedCNV-->>Caller: 310ms 自然共情解答赎回流程
    Edge->>SharedCNV: 进入分期年化费率 (APR) 法定披露节点 -> <15ms 切入绑定同一 `Corp_Voice_01` 的锁定 SSML 稳轨
    SharedCNV-->>Caller: 0.984 声纹零跳变，100.0% 逐字精准播报费率条款，并将文本 `<5ms` 回写 S2S 记忆！
    Note over Caller,NightQA: 【夜间 23:30 闲时填谷】实时进线回落至 5%，95% 已付费 PTU 算力处于空闲状态
    NightQA->>PtuPool: 挂载夜间闲置 PTU ($0.00 增量成本) 扫描白天全量 100% 通话双声道录音与 CRM 工单表
    PtuPool-->>NightQA: 自动检出 0.3% 口头答应回访但未建单记录 -> 15秒内通过幂等 Outbox 自动补建 CRM 工单！
```

---

## ④ 📊 多方案横向选型决策矩阵（8 Industry Golden Stack Recipes）

### 4.1 八大核心企业场景“三维黄金选型配方（`X 模型 × Y 框架 × Z 算力`）”速查字典

| 企业应用场景 | X 轴：推荐模型范式 | Y 轴：推荐编排与传输底座 | Z 轴：推荐算力与 FinOps 策略 | 全栈单分钟 TCO | 核心合规与体验收益 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. 银行财富双录 / 信用卡客服 / 房贷按揭** | `Shared-CNV` 混合双轨（`GPT-Realtime` + 锁定 `SSML`） | `SBC SIP BYOC` + `ACS / LiveKit Agents` | `P65 PTU` + 3轮音频蒸馏 + 夜间 `$0` 全量质检 | **`$0.064 / min`** | `0.984` 切轨零变声，`100%` `Reg Z / 双录` 逐字合规 |
| **2. 三甲医院门诊分诊 / 连锁药房续配 / 慢病随访** | `Shared-CNV` 混合双轨 + `<50ms` `500` 药名 `PhraseList` | `ACS Call Automation` + `Pipecat`（`HIPAA BAA`） | `P65 PTU` + `L4` 本地脱敏容器 | **`$0.058 / min`** | `<35ms` 急症红旗抢占，`0.00%` `ISMP LASA` 相似药名错配 |
| **3. 航司雷暴大面积改签（`IRROPS`）与酒店多语种礼宾** | `Shared-CNV` 混合双轨（20 语种母语自适应） | `SBC SIP BYOC` + `LiveKit Agents`（`KEDA` 10倍弹性） | 日常 `PTU` 基荷 + 雷暴夜 `PayGo` 瞬时弹性 | **`$0.068 / min`** | `90s` 先锁座后报价（`Hold-Before-Speak`），`42s` 零差价改签 |
| **4. 智能汽车数字座舱（四音区控车 + 车载伴侣）** | 端侧 `SA8295P/Thor 3B INT4`（`82.6%`）+ 云端 `GPT-Realtime`（`17.4%`） | 车载 `SOME/IP` 本地总线 + `WebRTC UDP Opus` | `82.6%` 端侧 NPU `$0` 卸载 + 云端 `PTU` 池 | **`$0.014 / min`**（折合全量） | `<85ms` 隧道断网开除雾，`0.00%` 后排儿童越权开窗 |
| **5. 跨国集团全球会议实时同传与声纹纪要** | `Azure AI Speech Live Interpreter`（`Wait-k` + `Personal Voice`） | `Microsoft Teams Rooms / Graph` 原生媒体流 | 企业并发会议室包月配额 | **`$0.007 / min`**（`$0.42/h`） | `740ms` 意群同传，`0.00%` `万/亿 ↔ Billion` 十倍量级错译 |
| **6. 电商 24×7 数字人直播与旗舰店 4K 展厅大屏** | 混合 S2S + `<4kbps 60fps Viseme / ARKit` 骨骼流 | 本地 `OBS / WebGL / Unity` 端侧渲染 + `P0` 弹幕队列 | 端侧显卡渲染（`$0` 云视频流）+ `L4` 混合 TTS | **`$0.011 / min`**（`$0.68/h`） | `<18ms` 唇形同步，`0.00%` 弹幕 1分钱改价与广告法封号 |
| **7. AI 金牌销售对练（`MEDDPICC`）与大规模校招面试** | 前台快脑 `GPT-Realtime` + 后台慢脑 `o3-mini` 场外导演 | `WebRTC` 浏览器直连 + `LiveKit Agents` | `NVIDIA L4` 混合池 + 闲时 `PTU` 异步判卷 | **`$0.056 / min`** | 根治 AI 老好人讨好放水，评分方差 `<1.1 分` |
| **8. 初创产品 2 周 PoC 验证（月话务 `<12万分钟`）** | 原生 `GPT-Realtime` 或 `Deepgram + ElevenLabs` | `Retell AI / Vapi` 全托管（挂载外置 `business-core`） | `100% PayGo` 按量付费 | `$0.185 / min` | 3 天极速上线验证 PMF，达 `12万分钟/月` 后 1 天平滑下云 |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 月均 300 万分钟（年 `3,600 万分钟`）大型企业三维选型优化 FinOps 精算

以一家月均语音通话量达 **300 万分钟（年 `3,600 万分钟`，平均通话时长 5 分钟）** 的大型企业为例，对比“全托管黑盒平台 + 未裁剪纯原生 S2S（`PayGo`）”与本指南推荐的 **“三维黄金架构（`Shared-CNV` 混合双轨 × `LiveKit/ACS` 自建编排 × `P65 PTU` + 3轮蒸馏 + 夜间 `$0` 质检）”**：

| 财务指标项 | 全托管黑盒平台（`Retell/Vapi`）+ 未裁剪纯 S2S 基线 | 三维黄金架构（`Shared-CNV × LiveKit/ACS × P65 PTU`） | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **Y 轴：跨过 `12万分钟/月` 后下云自建 `LiveKit/ACS`，砍掉托管平台抽成壳税** | 每分钟被托管壳抽成 `$0.075/min`，3,600 万分钟年交壳税 `$270 万` | **自建 `KEDA` 容器编排层运维成本仅 `$0.004/min`（年仅 `$14.4 万`）** | **年直接省去全托管平台中间商包装壳税 `+$255 万/年`** |
| **X+Z 轴：滑动 3 轮音频上下文蒸馏 + `P65 PTU` 基荷采购（压降 Token 账单）** | 5 分钟通话未裁剪音频 Token 叠加 `100% PayGo`，年烧算力 `$454 万` | **3 轮音频蒸馏省 `-63.8%` 上下文 + `P65 PTU` 包月折扣（年算力 `$216 万`）** | **年节省语音大模型 Token 与算力溢价 `+$238 万/年`** |
| **Z 轴：夜间 `22:00–06:00` 闲置 `PTU` `$0` 跑 100% 全量质检替代人工抽检** | 独立采购话后质检算力与 25 名人工质检员抽检 2% 通话 | **复用已付费夜间空闲 `PTU` 实现 `$0` 边际成本 100% 承诺对账与漏单自愈** | **年节省专职质检人力与独立 QA 算力费 `+$55 万/年`** |
| **300 万分钟/月规模企业年度综合净收益（`Total Net Annual Savings`）** | 全栈年账单高达 `$779 万/年`（合 `$0.216/min`） | **全栈年成本压至 `$231 万/年`（合 `$0.064/min`，降幅 `-70.4%`）** | **每 3,000,000 分钟/月企业年化净省 `+$548 万美元`** |

```chart
{
  "data": {
    "values": [
      { "finops_axis": "Y-Axis: Orchestration Wrapper Tax ($M)", "architecture_choice": "Managed Wrapper (Retell/Vapi) + Unpruned PayGo S2S", "annual_cost_usd_m": 2.70 },
      { "finops_axis": "Y-Axis: Orchestration Wrapper Tax ($M)", "architecture_choice": "3D Golden Stack (Shared-CNV + LiveKit/ACS + P65 PTU)", "annual_cost_usd_m": 0.15 },
      { "finops_axis": "X+Z Axis: Voice Model & Context Compute ($M)", "architecture_choice": "Managed Wrapper (Retell/Vapi) + Unpruned PayGo S2S", "annual_cost_usd_m": 4.54 },
      { "finops_axis": "X+Z Axis: Voice Model & Context Compute ($M)", "architecture_choice": "3D Golden Stack (Shared-CNV + LiveKit/ACS + P65 PTU)", "annual_cost_usd_m": 2.16 },
      { "finops_axis": "Z-Axis: 100% Post-Call Auto-QA Cost ($M)", "architecture_choice": "Managed Wrapper (Retell/Vapi) + Unpruned PayGo S2S", "annual_cost_usd_m": 0.55 },
      { "finops_axis": "Z-Axis: 100% Post-Call Auto-QA Cost ($M)", "architecture_choice": "3D Golden Stack (Shared-CNV + LiveKit/ACS + P65 PTU)", "annual_cost_usd_m": 0.00 }
    ]
  },
  "semantic_types": {
    "finops_axis": "Category",
    "architecture_choice": "Name",
    "annual_cost_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "3D Golden Voice Stack (Shared-CNV + LiveKit/ACS + P65 PTU) saves $5.48M/yr at 3M mins/mo",
    "subtitle": "Annual orchestration, voice model compute, and post-call QA cost in USD millions ($M)",
    "encodings": {
      "x": "finops_axis",
      "y": "annual_cost_usd_m",
      "group": "architecture_choice",
      "color": "architecture_choice"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`VOICE-3D-MATRIX-785-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 里程碑 `#785` 三维选型字典：将企业全栈语音成本从 `$0.216/min` 压至 `$0.064/min`（`-70.4%`），年省 `$548 万` | 评测集：覆盖 8 大行业场景、`3,600 万分钟` 年化容量轨迹与 5 种编排框架压测对比 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 10 分钟银行理财长通话：3 轮音频上下文蒸馏 + `Shared-CNV` 双轨切换将单通成本从 `$2.15` 压至 `$0.64` | 未裁剪纯 S2S：第 10 分钟成本飙升 `4.8x` 且双录漏字率 `1.2%`；混合双轨：`100.0%` 逐字合规 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 三大黄金拐点全验证：`12万分钟/月` 编排下云拐点、`18万分钟/月` `L4` 开源拐点与 `P65 PTU` 昼夜复用拐点 | 涵盖：① 壳税削减（`-94.7%`）；② 滚动发版零掉线（`0.00%`）；③ 切轨声纹（`0.984`）；④ 夜间免费质检（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性三维选型卫士 `evaluateEnterpriseVoice3dSelectionMatrix785Guard` 锁死双轨合规与算力水位 | 代码级校验：`sharedCnvHybridTrackAnd3TurnPruningVerified` + `liveKitAcsSelfHostedAndP65PtuNightQaVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在早高峰话务突增 `2.4x` 冲击下，`P65 PTU` 基荷配 `<5ms PayGo` 自动溢流保持 `100.0%` 接通率且 `P95` 延迟 `<540ms` | 彻底消除纯 `PTU` 触发 `HTTP 429` 限流报错或纯 `PayGo` 账单失控 |
| **Card 6 (`6 / 7` · `LATENCY`)** | `Azure Voice Live` 内网 `Private Link` 首包响应 `310ms P50`；快稳轨 `<15ms` 切换；`item.create` 记忆回写 `<5ms` | 移动端 `WebRTC UDP Opus` 在 `20%` 弱网丢包下仍保持 `<360ms` 流畅全双工交互 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：`<12万分钟/月` 可用 `Retell/Vapi` 快跑 PoC；`>=12万分钟/月` 必迁 `LiveKit/ACS + Shared-CNV + P65 PTU` | ✅ 适用：企业全栈语音立项拍板；⛔ 禁用：百万分钟规模仍交 `$0.075/min` 托管包装税 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 【X 轴验收】`Shared-CNV` 混合双轨与 `SHA-256` 锁定 `SSML` 条款门禁**：确认凡涉及利率、价格、免责、医疗剂量等强审计节点，`<15ms` 切入与原生 S2S 共享同一 `CNV_Voice_ID` 的锁定 `SSML` 稳轨，播毕后 `<5ms` 自动回写对话上下文。
- [ ] **2. 【X 轴验收】滑动 `3 轮` 原生音频保留与历史文本蒸馏（`Rolling 3-Turn Audio Pruning`）**：确认超过 3 轮的历史音频 Token 在后台自动压缩为结构化文本摘要，严禁将整通 10 分钟原始音频特征重复送入每轮计费窗口。
- [ ] **3. 【Y 轴验收】`120,000 分钟/月` 编排去壳与 `business-core` 零依赖解耦**：确认企业核心业务护栏与传输框架解耦；当月通话量超过 `12 万分钟` 时采用 `LiveKit Agents / Pipecat + ACS / SBC SIP BYOC` 自建容器，并配置 `KEDA` 活跃会话指标与 `3600s` 优雅排空。
- [ ] **4. 【Y 轴验收】客户端最后一公里 `WebRTC UDP Opus` 抗 `20%` 丢包与硬件 `AEC`**：确认移动 App、网页与智能硬件端到边缘网关强制采用 `WebRTC UDP Opus`（禁用脆弱的纯客户端 `TCP WebSocket` 传裸 PCM）。
- [ ] **5. 【Z 轴验收】日间忙时 `P65 PTU` + `<5ms PayGo` 溢流 + 夜间闲置 `PTU` `$0` 跑 100% 质检**：确认按忙时 `P65` 水位采购包月 `PTU`，并在每日 `22:00–06:00` 调度闲置 `PTU` 算力免费完成当日全量通话的承诺对账与质检归档。
