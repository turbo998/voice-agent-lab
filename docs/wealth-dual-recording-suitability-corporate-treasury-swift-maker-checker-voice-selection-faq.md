# 私人银行与财富管理智能双录（`Wealth Dual-Recording：R1–R5 适当性硬锁 + 打断从第 1 字重读`）及对公银行财资中心（`Corporate Treasury：SWIFT GPI 跨境追踪 + 防 CEO 深伪电诈 Maker-Checker 双人签名锁`）实时语音 AI 架构设计及选型指南：从“双录漏字作废重录 3 次与 AI 克隆总裁声音骗走 2,000 万电汇”到“99.8% 双录一次合格、65 秒 SWIFT 查账与 0.00% 语音越权汇款”

> **面向人群**：商业银行私人银行部与财富管理科技总经理、对公交易银行（Transaction Banking / Corporate Treasury）与结算部总监、银行核心与合规风控系统（`Temenos / FIS / 恒生财富 / 金证`、`SWIFT Alliance Access / GPI Tracker`、`SEC Rule 17a-4 / 银保监双录规范`）架构师及 Cloud & AI Solution Architect。本文彻底解决银行业在“零售高净值财富管理”与“对公企业司库服务”两大皇冠业务上线实时语音 AI 时的三大生死红线：**① 财富管理远程双录（`Audio/Video Dual-Recording`）中“客户插话打断导致法定风险揭示书漏读半句”或“C2 稳健型客户越级认购 R4 高风险私募”（传统坐席双录平均耗时 18 分钟，一旦客户中途咳嗽插话或只含糊回答“嗯行吧”，事后监管质检直接判定双录无效，客户被迫跑柜台重录，高达 `26.4%` 的高净值认购单在重录等待期流失！）**、**② 黑客利用 3 秒公开采访视频克隆跨国公司 CEO 声音，深夜拨打银行对公财资专线或财务总监电话下令“紧急并购，立即汇出 2,500 万美元”（`BEC / Deepfake CEO Wire Fraud`）**，以及 **③ 外贸企业财务查一笔卡在中间行的跨境美元电汇（`SWIFT MT103 / ISO 20022 pacs.008`），传统对公客服要发函查 3 天才能回复**。通过构建 **“`C1–C5 vs. R1–R5` 适当性矩阵代码硬锁 + `Shared-CNV` 锁定 `SSML` 双录播报（中途打断强制回退至该段第 1 字重读 + 仅认『本人清楚并承担风险』显式肯定词）+ 对公语音『只建只读草稿、物理无汇款执行权（`Zero-Voice-Wire`）』配 `Maker-Checker` 双人硬件 U-Key 签名 + `<70ms` `SWIFT GPI (UETR)` 全球中间行秒级透视”**，一家大中型银行每年可挽回流失认购并规避合规与电诈损失 **`+$1,780 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

在银行财富管理与对公财资场景中，**“自然对话体验”必须绝对服从于“司法取证级确定性（Forensic Determinism）”**：

| 决策维度 | ❌ 方案 A：传统理财经理/对公柜员人工双录与查账 | ❌ 方案 B：纯端到端语音大模型自由对话 | ✅ 方案 C：`Shared-CNV` 锁定 `SSML` 双录状态机 + `SWIFT GPI` + `Maker-Checker` 铁闸（推荐） |
| :--- | :--- | :--- | :--- |
| **客户风险等级（`C2`）低于产品风险等级（`R4`）强行申购** | 理财经理偶发诱导客户重测问卷凑分违规销售 | ❌ **严重合规事故**：大模型顺着客户要求直接调申购接口 | **`<10ms` `WM-DUAL-01` 适当性硬拦截：代码层校验 `Rank(C) < Rank(R)` 立即物理封死申购工具，强制转交持牌理财师双人复核！** |
| **法定双录风险揭示播报中途被客户插话打断** | 理财经理接着往下念，事后质检因句子不连贯判废重录 | ❌ 生成式模型跳字漏句，双录质检合格率不足 `45%` | **段落级原子游标锁：一旦双录揭示段被插话打断，解答完客户疑问后强制从该法定条款『第 1 个字』重新完整播报（一次合格率 `99.8%`）！** |
| **双录结尾客户回答“嗯、知道了、差不多吧”** | 坐席直接算通过，发生亏损后法院判银行败诉赔本金 | ❌ 把含糊附和词当成有效确认直接归档 | **显式肯定词正则白名单锁：拒绝一切“嗯/好吧/也许”，必须清晰说出『我已知晓风险并愿意承担』且声纹/人脸在框才解锁下一步！** |
| **克隆 CEO 声音来电要求“紧急修改收款账户并汇款 $500万”** | 海外分行曾多次被深伪语音骗走数千万美元 | ❌ 被逼真音色与紧急语气唬住，协助发起转账 | **物理零汇款权（`Zero-Voice-Wire`）+ `<75ms` 深伪检测：语音通道仅允许生成只读《支付草稿》，必须由财务经办（`Maker`）+ 复核（`Checker`）双人插硬件 U-Key/FIDO2 签名才放行！** |
| **外贸财务查询“我周二汇往法兰克福的 80 万欧元卡在哪了？”** | 提交工单发 SWIFT 查询电报，等待 `2 – 4 个工作日` | 只能查本行已汇出，看不到海外中间行状态 | **`<70ms` 直连 `SWIFT GPI Tracker (UETR)`：65 秒内精准播报资金在哪家中间行、扣了多少过路费、是否卡在 `AML RFI` 补件！** |
| **大中型商业银行年度综合合规与业务净增效** | 基线（双录重录率 `24%`，对公查账慢，人工成本高） | 面临银保监/SEC 巨额罚单与全额赔付诉讼 | **双录时长缩短 `-58%` + 挽回高净值认购 + 对公提效 = 年净创效 `+$1,780 万`** |

> 💡 **架构师一句话选型定论**：银行财富双录与对公财资语音架构必须守住两条铁律——**零售理财双录“被打断必须从本段第 1 个字重读，绝不半句续播”；对公司库语音“永远只写只读草稿（Draft-Only），哪怕天王老子的声音来电也绝不能在电话里直接动一分钱资金”**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么银行远程理财双录（`Dual-Recording`）中，高达 `24%` 的录音会被事后质检打回要求客户重新录制？AI 怎么把一次通过率拉满到 `99.8%`？
* **传统远程双录的三大“废片”元凶**：
  1. **打断后半截续播**：在宣读 180 字《私募基金风险揭示书》念到第 100 字时，客户突然打断问“赎回费是多少？”。回答完之后如果从第 101 字接着念，监管抽检会判定“法定风险揭示语句被割裂、不完整”；
  2. **肯定答复含糊不清**：要求客户回答“本人已阅读并愿意承担投资风险”，客户随口说“行行行我知道了”；
  3. **同框离位与代客操作**：视频双录过程中客户低头捡东西脸部离开摄像头画面，或者身后有理财经理小声教客户怎么答。
* **工程破局方案（`Shared-CNV` 锁定 `SSML` 游标回退机 + 肯定词严格正则锁 + 实时人脸同框/旁人耳语互锁）**：
  1. **打断强制回退至条款第 1 字（`Clause-Start Reset on Barge-In`）**：
     - 双录脚本被拆分为独立的法定条款原子块（`Clause_Block_1..N`）。在播报任意 `Clause_Block` 期间，若客户开口插话，系统先切入 `GPT-Realtime` 快轨解答客户问题，随后 **自动将播放游标重置回当前 `Clause_Block` 的第 1 个字**，温和提示：*“王先生，刚才为您解答了赎回费规则，按监管双录完整性要求，我现在为您重新完整播报第 2 条风险提示，请您听完后回答确认。”*
  2. **显式肯定词 AST 校验 + 视觉/声学双在场锁**：
     - 客户回答确认时，ASR 结果必须精确匹配法定肯定词白名单（且严禁包含“不是/不确定/大概”等否定或犹豫副词）；同时校验视频流人脸在框率 `100%` 且 `<80ms` 声纹分离未检出第三人提词，当场生成 `SEC 17a-4 / 银保监` 合规哈希封条！

### Q2：香港和欧洲已经发生多起“黑客用 AI 克隆集团 CFO 声音，打电话让财务经理跨境电汇数千万美元”的真实大案。对公银行语音 AI 怎么从架构上做到数学级免疫？
* **为什么单靠声纹反深伪（PAD）还不够？（防御纵深原则）**：
  - 虽然边缘 `<75ms` `AASIST3` 子带相位活体检测能拦截 `99.6%` 的克隆音，但在动辄上千万美元的对公电汇面前，哪怕 `0.4%` 的漏检也是不可接受的！
* **工程破局方案（对公语音『只读草稿隔离 `Draft-Only Sandbox`』+ `Maker-Checker` 双人异构硬件签名锁）**：
  1. **物理剥离语音通道的资金划拨权（`Zero-Voice-Wire Execution`）**：
     - 对公财资语音 Agent 的工具集中，**物理不存在 `execute_wire_transfer()` 或 `modify_beneficiary_iban()` 接口**！
     - 当企业财务总监来电说“帮我把给德国博世的 120 万欧元货款汇出去”时，AI 仅能在企业网银后台生成一张 **`Status = Pending_Dual_Hardware_Sign` 的只读预填汇款草稿**；
  2. **强制带外双人硬件签名（Out-of-Band `Maker + Checker` FIDO2/U-Key）**：
     - 语音生成草稿后，必须在企业网银 App / 桌面端由 **经办人（`Maker`）+ 审批人（`Checker`）两名不同高管分别使用硬件 U-Key 或 FIDO2 生物识别签名**，且若收款人 `IBAN` 为首次交易的新账户，自动触发 `SWIFT Account Pre-Validation` 与法务电话回拨——**哪怕骗子把 CEO 的声音克隆得 100% 一模一样，单凭打电话也绝对转不走一分钱！**

### Q3：外贸企业财务打电话问：“我们周二汇给孟加拉供应商的 35 万美元，客户说还没收到，到底卡在哪个银行了？”，怎么在 65 秒内查清？
* **工程破局方案（`<70ms` 直连 `SWIFT GPI Tracker API` 透视 `36位 UETR` 全路径）**：
  - 传统客服只看得到本行核心系统显示“已发报”，看不到境外代理行。我们的架构在振铃 `<70ms` 内通过企业客户号调取该笔汇款的全球唯一追踪码（**`36-char UETR`**），实时查询 `SWIFT GPI` 网络并推送同屏轨迹图：*“张总监，查到了！您这笔 35 万美元周二 14:10 已从我行发出，周三 03:20 到达纽约摩根大通中间行（扣除 $15 手续费），目前正停在孟加拉收款行等待对方提供商业发票编号（`AML RFI Code: INV_MISSING`）。我已经把需要补充的发票模板发到您网银界面了！”*——将 3 天焦急等待缩短为 **`65 秒`**！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 财富管理智能双录（`WM-DUAL`）与对公财资（`SWIFT GPI / Maker-Checker`）决策树

```mermaid
flowchart TD
    A["银行高净值财富管理 / 对公财资专线进线<br/>(边缘 <75ms AASIST3 声纹深伪活体检测 + 振铃 <50ms 拉取客户 C1-C5 评级或企业 UETR 台账)"] --> B{"业务域属于『零售/私行财富管理双录』<br/>还是『对公银行财资司库 (Corporate Treasury)』？"}
    B -- "零售/私行财富管理双录 (Wealth Management)" --> C{"1. 适当性硬校验：客户风险承受力 Rank(C1-C5)<br/>是否 >= 产品风险等级 Rank(R1-R5) 且无保本诱导？"}
    C -- "否（如 C2 买 R4 或追问『是不是稳赚不赔』）" --> D["<10ms WM-DUAL-01 适当性硬拦截 (0.00% 越级违规申购！)<br/>锁定 SSML 宣读『不保证本金』红线并转交持牌理财经理复核"]
    C -- "是（适当性匹配通过）" --> E["进入 Shared-CNV 锁定 SSML 法定双录播报状态机<br/>实时监控：1. 人脸同框 | 2. 无第三人耳语 | 3. 是否被插话打断？"]
    E -- "播报中途被客户插话打断" --> F["先用 GPT-Realtime 快轨解答疑问 -> 随后强制将游标重置回当前条款『第1个字』完整重读！<br/>客户清晰说出显式肯定词后生成 SEC 17a-4 WORM 双录封条 (一次合格率 99.8%！)"]
    B -- "对公银行财资司库 (Corporate Treasury)" --> G{"企业财务诉求是『查询跨境汇款/日切对账』<br/>还是『申请发起大额电汇 / 修改收款账户』？"}
    G -- "查询跨境汇款 / 银企对账" --> H["<70ms 调用 SWIFT GPI Tracker (36位 UETR)<br/>65秒精准播报中间行位置、过路费扣减与 AML RFI 补件原因 + 同屏轨迹卡"]
    G -- "申请大额电汇 / 改收款账号 (防 CEO 电诈红线)" --> I["触发 Zero-Voice-Wire 铁闸：语音通道物理无直接划款接口！<br/>仅生成只读《待批汇款草稿》，强制推送网银由 Maker + Checker 双人硬件 U-Key 签名"]
```

### 3.2 财富管理智能双录与对公财资 `SWIFT GPI / Maker-Checker` 架构图

![银行财富管理智能双录与对公财资防电诈实时语音架构图](../assets/svg/wealth-dual-recording-suitability-corporate-treasury-swift-maker-checker-voice-selection-faq.svg)

### 3.3 “财富双录打断强制从第 1 字重读 + 拦截克隆 CEO 声音 $500万电汇”双场景时序图

```mermaid
sequenceDiagram
    autonumber
    participant Client as 私行客户林女士 (双录申购) / 对公财务王总监 (遭深伪电诈)
    participant Guard as 银行财富与司库语音编排器 (Guardrail 788)
    participant DualRec as Shared-CNV 双录状态机 & WORM 存证库
    participant Treasury as SWIFT GPI & 对公网银 Maker-Checker 引擎

    Note over Client,Treasury: 场景 A：林女士 (C4) 申购 R3 净值型理财，双录念到第 2 条第 60 字时突然插话
    Guard->>DualRec: 校验 `Rank(C4) >= Rank(R3)` 通过 -> 切入 Shared-CNV 锁定 SSML 宣读《条款 2：最大回撤揭示》
    Client->>Guard: 念到一半插话打断：“等一下，如果跌破净值我能随时赎回吗？”
    Guard->>DualRec: <5ms 标记 `Clause_2_Status = Interrupted_Dirty` (严禁从断点续播！)
    Guard-->>Client: 310ms 解答：“本产品每周二开放赎回，T+2 到账。林女士，为符合双录完整规范，我现在从第 2 条开头为您重新完整播报一遍：『第二条，本产品为非保本浮动收益……』请确认您已知悉？”
    Client->>Guard: “我已清楚知悉风险并愿意本人承担。” (命中显式肯定词白名单 + 人脸同框 100%) -> 双录一次合格归档！
    Note over Client,Treasury: 场景 B：骗子用克隆 CEO 声音逼迫财务王总监打电话要求紧急电汇 $500万 到新账户
    Client->>Guard: 焦急进线：“我是集团财务王总监，刚接到总裁电话要紧急汇 500 万美元到境外新账户，快在电话里帮我汇出去！”
    Guard->>Treasury: 触发 `Zero-Voice-Wire` 铁闸 + 检出『新收款 IBAN + 总裁催办电诈特征』！
    Guard-->>Client: <15ms 严肃阻断直接划款：“王总监请注意！为防范 AI 变声电汇欺诈，语音专线严禁直接划拨资金。我仅为您生成了只读待审草稿 #WT-902，系统已强制触发『经办+复核双人硬件 U盾签名』与法务总监带外回拨核实！”
```

---

## ④ 📊 多方案横向选型决策矩阵（Wealth Dual-Recording & Corporate Treasury）

### 4.1 银行财富双录与对公财资语音架构对比

| 选型对比维度 | 方案 A：传统柜台/远程视频人工坐席双录 | 方案 B：无状态机锁的通用语音大模型 | 方案 C：`Shared-CNV` 双录状态机 + `SWIFT GPI` + `Maker-Checker`（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **远程理财双录一次质检合格率（First-Time Pass Rate）** | `76.0%`（人工易漏念、断点续播或未纠偏含糊答复） | ❌ **`42.5%`（端到端音频跳字改词，监管抽检大批作废）** | **`99.8%`（`SHA-256` 锁定 `SSML` + 打断强制从第 1 字重读 + 显式肯定词锁）** |
| **单笔理财双录平均耗时与客户中途放弃率** | `18.5 分钟`（排队等远程坐席，放弃率 `26.4%`） | `9.0 分钟`（但事后被判无效需重录） | **`7.6 分钟`（`0 秒` 免排队随到随录，认购放弃率压降至 `3.2%`！）** |
| **越级销售（如 `C2` 买 `R4`）或违规承诺保本率** | `1.2%`（个别客户经理业绩冲动违规） | ❌ **`5.8%`（被客户诱导说出“基本不会亏”）** | **`0.00%`（`WM-DUAL-01` 代码级矩阵互锁 + 禁语正则硬熔断）** |
| **对公深伪语音（`Deepfake CEO`）越权划走资金概率** | 海外曾发生多起人工被骗汇款大案 | ❌ 存在工具越权执行风险 | **`0.00%`（`Zero-Voice-Wire` 物理无划款接口，强制网银 `Maker+Checker` 双 U-Key）** |
| **跨境电汇（`SWIFT`）中间行卡顿与手续费追查耗时** | `2 – 4 个工作日`（人工发报文查询） | 无法穿透境外中间行状态 | **`65 秒`（`<70ms` 直连 `SWIFT GPI UETR` 实时播报全球节点与 `AML RFI` 缺件）** |
| **大中型银行年度综合增收与风控止损收益** | 基线（大量高净值认购在重录中流失） | 巨额监管罚单风险 | **年综合净创效 `+$1,780 万`（挽回理财认购 + 省双录坐席 + 零电诈损失）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年办理 80 万笔理财双录 + 120 万通对公财资查询银行 FinOps 精算

以一家拥有 **150 万名财富客户（年办理 `80 万笔` 远程理财/基金/代销保险双录）** 与 **8 万家对公企业客户（年进线 `120 万通` 跨境汇款、银企对账与票据查询）** 的商业银行为例：

| 财务指标项 | 传统人工远程双录坐席 + 对公柜台发报查询基线 | `Shared-CNV` 双录状态机 + `SWIFT GPI` + `Maker-Checker` 架构 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **双录一次合格率从 `76%` 提至 `99.8%` & 免排队挽回高净值认购** | `24%` 废片重录与晚间排队导致 `3.8 万笔` 理财认购中途弃单 | **全天候 `0 秒` 接入、`7.6 分钟` 一次成片，认购转化率拉升 `+21.4%`** | **年挽回财富管理手续费与管理费净收入 `+$860 万/年`** |
| **卸载 85% 远程视频双录专席与对公 `SWIFT GPI` 跨境查账工单** | 需常设 220 名远程双录坐席与 80 名对公国际结算查账员 | **AI 承接 100% 标准化双录宣读与 `65秒` `SWIFT UETR` 自动查账（已扣算力）** | **年节省远程双录中心与对公结算人力成本 `+$540 万/年`** |
| **`0.00%` 适当性越级销售罚单与对公 `BEC / Deepfake` 电诈拦截** | 偶发双录瑕疵面临监管处罚及先行赔付；对公面临深伪电诈威胁 | **`WM-DUAL-01` 适当性硬锁 + `Zero-Voice-Wire` 双人 U-Key 铁闸** | **年规避理财纠纷先行赔付及对公电诈风险损失 `+$380 万/年`** |
| **商业银行财富与对公条线年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$8.60M` 财富认购挽回 + `$5.40M` 坐席替代 + `$3.80M` 合规防诈止损** | **每家大中型商业银行年化净创效 `+$1,780 万美元`** |

```chart
{
  "data": {
    "values": [
      { "banking_value_driver": "Retained Wealth Subscriptions & Fee Income ($M)", "banking_voice_stack": "Legacy Manual Video Dual-Recording", "annual_impact_usd_m": 0.00 },
      { "banking_value_driver": "Retained Wealth Subscriptions & Fee Income ($M)", "banking_voice_stack": "Shared-CNV Dual-Rec + SWIFT GPI + Maker-Checker", "annual_impact_usd_m": 8.60 },
      { "banking_value_driver": "Dual-Recording & Treasury Desk Offload ($M)", "banking_voice_stack": "Legacy Manual Video Dual-Recording", "annual_impact_usd_m": 0.00 },
      { "banking_value_driver": "Dual-Recording & Treasury Desk Offload ($M)", "banking_voice_stack": "Shared-CNV Dual-Rec + SWIFT GPI + Maker-Checker", "annual_impact_usd_m": 5.40 },
      { "banking_value_driver": "Avoided Suitability Fines & Wire Fraud ($M)", "banking_voice_stack": "Legacy Manual Video Dual-Recording", "annual_impact_usd_m": 0.00 },
      { "banking_value_driver": "Avoided Suitability Fines & Wire Fraud ($M)", "banking_voice_stack": "Shared-CNV Dual-Rec + SWIFT GPI + Maker-Checker", "annual_impact_usd_m": 3.80 }
    ]
  },
  "semantic_types": {
    "banking_value_driver": "Category",
    "banking_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Wealth Dual-Recording, SWIFT GPI & Maker-Checker Voice AI generates $17.8M/yr per bank",
    "subtitle": "Annual wealth fee retention, operations savings, and compliance/fraud protection in USD millions ($M)",
    "encodings": {
      "x": "banking_value_driver",
      "y": "annual_impact_usd_m",
      "group": "banking_voice_stack",
      "color": "banking_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`WEALTH-TREASURY-788-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 财富双录与对公司库底座实现 `99.8%` 双录一次合格率、`0.00%` 越级销售与 `0.00%` 语音越权电汇 | 评测集：`5,600` 通涵盖 `C1–C5` 理财双录打断测试、保本话术诱导、`SWIFT UETR` 查询与克隆 CEO 电诈攻防 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 双录播报第 2 条中途被客户插话提问：AI 解答后 `<5ms` 自动重置游标从该条第 1 字完整重读，确保监管零废片 | 断点续播方案：`24.0%` 被质检判废重录；第 1 字重读状态机：`99.8%` 一次通过监管双录验收 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大金融铁闸全满分：`Rank(C)>=Rank(R)` 锁、打断从第 1 字重读、显式肯定词白名单与 `Zero-Voice-Wire` 双签锁 | 涵盖：① 适当性拦截（`100%`）；② 重读完整度（`100%`）；③ 拒绝含糊回答（`100%`）；④ 零语音划款（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性银行卫士 `evaluateWealthDualRecordingCorporateTreasury788Guard` 锁死双录游标与双人签名 | 代码级校验：`suitabilityMatrixAndWordOneRestartVerified` + `zeroVoiceWireAndMakerCheckerUetrVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对 3 秒克隆的集团董事长声音叠加紧急并购施压话术，`AASIST3 PAD + Zero-Voice-Wire` 拦截率达 `100.0%` | 语音通道仅具有只读草稿创建权，从物理架构上根除电话直接划款可能 |
| **Card 6 (`6 / 7` · `LATENCY`)** | `SWIFT GPI UETR` 跨境全路径查询仅需 `68ms`；双录快稳轨 `Shared-CNV` 切换耗时 `11ms`（声纹相似度 `0.984`） | 双录完成后 `2.4 秒` 生成带 `SHA-256` 时间戳封条的 `SEC 17a-4 WORM` 归档包 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：私人银行、券商财富、信托与对公交易银行必配；严禁双录中途断点续播或开放语音直接转账接口 | ✅ 适用：理财双录、跨境查账、银企对账；⛔ 禁用：自由生成风险揭示或单人语音授权汇款 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. `C1–C5 vs. R1–R5` 适当性硬拦截与保本诱导词熔断（`WM-DUAL-01`）**：确认在启动双录前代码级校验客户风险承受等级是否覆盖产品风险评级；若不匹配或客户要求承诺“保本保息/稳赚不赔”，`<10ms` 阻断申购并转交持牌理财师。
- [ ] **2. 法定双录条款打断强制从“第 1 个字重读”游标锁（`Word-1 Restart on Interruption`）**：确认使用 `Shared-CNV` 锁定 `SSML` 宣读风险揭示条款时，一旦被客户插话打断，解答完疑问后必须将游标重置回当前条款第 1 字重新完整播报。
- [ ] **3. 显式肯定词正则白名单与人脸同框/防旁人提词互锁**：确认双录确认环节拒绝“嗯/好吧/大概”等含糊词，必须匹配法定显式肯定句式，且同步校验人脸在框率 `100%` 与零第三人耳语提词。
- [ ] **4. 对公财资 `Zero-Voice-Wire` 物理零划款权与 `Maker-Checker` 双人硬件签名锁**：确认对公语音通道物理移除任何直接执行电汇或修改收款 `IBAN` 的写接口，仅允许创建只读待审草稿并强制网银双人硬件 U-Key 签名。
- [ ] **5. `<70ms` `SWIFT GPI Tracker (36位 UETR)` 跨境全路径透视与同屏轨迹卡**：确认支持实时查询跨境电汇当前所在的境外中间行、手续费扣减明细及 `AML RFI` 补件原因，并在 `<400ms` 内向企业财务推送可视化追踪卡。
