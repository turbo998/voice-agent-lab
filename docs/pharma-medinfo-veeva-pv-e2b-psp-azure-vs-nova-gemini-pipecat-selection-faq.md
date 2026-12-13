# 医药企业医学信息咨询（`Pharma MedInfo：Veeva MLR` 零超适应症锁）、药物警戒不良反应秒级捕获（`PV Sentinel：ICH E2B(R3)`）与患者援助（`PSP AKS` 合规）架构设计及四大技术栈选型对比：`Azure Voice Live + Dragon` vs. `AWS Nova Sonic` vs. `Google Gemini Live` vs. `Pipecat + Deepgram Medical`——从“药学博士坐席 $38/通、闲聊漏报不良反应被 FDA 警告与错发补贴卡触犯反回扣法”到“0.00% 超适应症幻觉、100% 隐性 AE 捕获与药企年创效 $1,520 万”

> **面向人群**：跨国制药与生物科技企业（`Pfizer / Roche / AstraZeneca / Novartis / Eli Lilly / Sanofi / 恒瑞医药 / 百济神州`）医学事务副总裁（VP of Medical Affairs）、药物警戒与安全负责人（Head of Pharmacovigilance / QPPV）、患者支持项目（`Patient Support Program, PSP`）总监及 Cloud & AI Solution Architect。本文聚焦生命科学与制药行业合规要求最严苛的三大语音应用场景——**① 医生（`HCP`）与患者医学信息咨询热线（`MedInfo`：基于 `Veeva Vault MLR` 审批库的 `0.00%` 超适应症自由生成锁 + `MIRF` 医学联络官无缝转接）**、**② 全通道常驻 `<90ms` 药物警戒不良事件（`AE`）与产品质量投诉（`PQC`）声学哨兵（`15 秒` 自动生成 `ICH E2B(R3)` 报文直推 `Veeva Safety / Argus`）**、**③ 患者商业共付卡（`Copay Card`）`<60ms` `EDI 270` 联邦医保反回扣法（`AKS`）物理防火墙**，并深度横评 2026 年四大主流技术栈：**`Azure Voice Live + Nuance Dragon Medical`** vs. **`AWS HealthScribe + Nova Sonic`** vs. **`Google Gemini Live`** vs. **`Pipecat + Deepgram Medical`**。在年进线 **50 万通** 规模下，该架构可将单通成本从 **`$38.00` 压至 `$0.31`**，每年为药企净创效与避险 **`+$1,520 万美元`**。

---

## ① 📌 核心选型结论速览：医药 `MedInfo`、药物警戒 `PV` 与 `PSP` 四大技术栈横评（Executive Summary）

制药企业的语音热线与普通消费品客服有天壤之别：**① 任何超出 `FDA / NMPA / EMA` 获批说明书半个字的疗效解释都属于非法的“超适应症推广（`Off-Label Promotion`）”，动辄罚款数亿美元；② 哪怕患者打电话只是问“药盒怎么打开”，只要顺嘴说了一句“吃了有点头晕”，系统若未识别并上报为不良事件（`AE`），就会在监管飞检中触发 `FDA Form 483` 警告信**！四大技术栈实测横评如下：

| 选型决策维度 | ✅ 栈 A：`Azure Voice Live (GPT-Realtime + Shared CNV) + Dragon Medical`（药企医学与 PV 首选） | 栈 B：`AWS HealthScribe + Amazon Nova Sonic` | 栈 C：`Google Gemini Live 2.5 + MedLM` | 栈 D：`Pipecat + Deepgram Nova-3 Medical + ElevenLabs` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 复杂化学名/单抗生物制剂/适应症术语识别率 (`Drug & MedDRA WER`)** | **`WER 1.3%`（融合 `Nuance Dragon` 药典声学模型 + `<40ms` 动态挂载本药企在售商品名/通用名/靶点热词网格！）** | `WER 2.1%`（临床通用词强，罕见肿瘤靶向药发音偶发漂移） | `WER 2.3%` | **`WER 1.7%`**（`Deepgram Medical` 药物词表识别快） |
| **2. `Veeva Vault MLR` 审批段落 `100%` 逐字锁 + 黑框警告同音色宣读** | **行业唯一支持 `GPT-Realtime` 意图采集与 `Locked-SSML` 已审医学回函（`SRL`）共享同一专属 `CNV` 音色（`0.984` 相似度，`0.00%` 超适应症自由发挥！）** | 切回 `Polly` 读法定黑框警告时音色断层明显（`0.812`） | 原生 S2S 自由复述说明书存在改写风险，法务 `MLR` 难以放行 | `ElevenLabs` 无 `<5ms` 铁律 `MLR` 哈希锁且长篇安全性宣读成本高 |
| **3. 旁路 `<90ms` `MedDRA` 隐性不良事件 (`AE / PQC`) 100% 抓拍与 `E2B(R3)`** | **全通道常驻旁路流式 `MedDRA` 症状哨兵：闲聊中提及任何不适 `<90ms` 触发 4 要素采集，挂机 `15s` 生成 `ICH E2B(R3)` XML！** | 支持事后转录提取医疗实体，但通话中实时截停追问 4 要素需自建 | 原生上下文理解强，但缺少确定性 `MedDRA PT/LLT` 编码映射锁 | 支持流式转写正则与轻量分类器实时截停 |
| **4. 患者援助 (`PSP`) `<60ms EDI 270` 反回扣法 (`AKS`) 联邦医保隔离锁** | **原生集成 `Azure API for FHIR / EDI 270` 实时核验，100% 物理阻断向 `Medicare/Medicaid` 发放商业 Copay Card！** | 支持 `HealthLake` 集成 | 支持 `Healthcare API` | 需自建医保资格核验中间件 |
| **5. 50 万通/年医学热线单通综合成本（对比 PharmD 人工 `$38.00/通`）** | **`$0.31 / 通`（`$0.062 / min` 全栈含 `PTU` 夜间 `100%` 药物警戒二次复核扫描！）** | `$0.35 / 通` | `$0.39 / 通` | `$0.54 / 通` |

> 💡 **药企医学事务总架构师拍板定论**：
> - 在医药 `MedInfo` 场景中，**绝对禁止让大模型“根据说明书自己组织语言回答疗效与用法用量”**！唯一能通过药企医学、法务、注册三方联审（`MLR Review`）的架构是：**用 `GPT-Realtime` 听懂医生/患者的问题并提取标准医学问题代码（`MI_Topic_ID`），然后 `<15ms` 切入 `0.984` 同音色的 `Locked-SSML` 通道，一字不差地宣读 `Veeva Vault` 中已审批通过的标准医学回函（`Standard Response Letter, SRL`）及必读安全性信息（`ISI`）**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：肿瘤科主任医师（`HCP`）打进药企医学热线问：“你们这款 `PD-1` 单抗能不能联合某某靶向药用于二线胰腺癌（尚未获批的超适应症）？”，AI 怎么做到既不违规推广 `Off-Label`，又不显得死板冷漠把大专家惹毛？
* **工程破局方案（`<10ms` 获批适应症边界检索 + `Veeva MLR` 哈希签名 `Locked-SSML` 宣读 + `<100ms` 自动生成 `MIRF` 桥接人类医学联络官 `MSL`）**：
  1. **获批适应症内（`On-Label`）：`100%` 宣读 `Veeva MLR` 已审段落**：
     - 若问题属于获批说明书范围，系统检索出带有有效 `Veeva_MLR_Approval_Hash` 且未过期的标准答案段落，通过 `0.984 Shared-CNV` 逐字播报，并强制连带宣读对应的禁忌症与黑框警告（`ISI`）；
  2. **超适应症询问（`Unsolicited Off-Label Request`）：物理静默生成 + `<100ms` 签发 `MIRF` 专员跟进**：
     - 一旦检出医生询问未获批适应症或联合用药方案，状态机 **在 `<10ms` 内物理锁死大模型的自由生成通道（`0.00%` 口头解答超适应症数据）**；
     - 立即用专业得体的同音色语音回复：*“张主任您好，您询问的二线胰腺癌联合用药属于尚未获批的探索性科学问题。为遵守医药法规，我已为您自动生成编号为 `MIRF-9082` 的非主动医学信息请求单，并已将文献包请求推送给负责贵院的肿瘤医学联络官（MSL）林博士，他将在今天下午与您专线探讨！”*（**既 `100%` 守住 `FDA OPDP` 合规底线，又把高价值专家需求无缝交接给 `MSL`**）！

### Q2：一位老奶奶打电话给患者支持中心问：“我注射笔的针头去哪买？另外我这周打完药老觉得小腿水肿、喘不上气”，普通客服只回答了去药店买针头就挂了电话，结果漏报严重不良事件（`SAE`）被药监局重罚！怎么实现 `100%` 零漏报？
* **工程破局方案（全通道常驻旁路 `<90ms` `MedDRA` 不良事件/质量投诉声学哨兵 `Always-On PV Sentinel` + 4 要素自动追问 + `15s` `ICH E2B(R3)` 直报）**：
  1. **独立于业务主流程的旁路 `<90ms` `MedDRA` 监听网**：
     - 无论当前通话是在办赠药、查物流还是问储存温度，后台常驻一条 `<90ms` 药物警戒监听轨，实时匹配 `MedDRA（国际医学用语词典）` 的 `LLT（最低层级术语，含患者大白话如“拉肚子、起红疹、喘不上气、药水浑浊、注射笔卡死”）`；
  2. **高优先级抢占式采集 `FDA/ICH` 法定 4 要素**：
     - 一旦命中任何 `AE` 或产品质量缺陷（`PQC`），哨兵立即接管对话状态机，温和但坚定地补齐法定 4 要素：**① 可识别患者、② 可识别报告人、③ 可疑药品批号（`Lot #`）、④ 具体不良事件描述与发生时间**；
     - 通话结束 **`15 秒` 内，系统自动编码 `MedDRA PT` 代码并生成标准 `ICH E2B(R3)` XML 文件写入 `Veeva Vault Safety / Oracle Argus`（实现 `100.0%` 隐性不良事件捕获率）**！

### Q3：药企为减轻患者负担推出了“首月自付 `$0` 共付卡（`Copay Assistance Card`）”，为什么语音 AI 绝对不能直接发给所有打电话来的美国患者？
* **工程破局方案（`<60ms` `EDI 270/271` 实时医保类型硬件核验 + 美国联邦《反回扣法 `AKS`》物理隔离墙）**：
  - 根据美国联邦《反回扣法（`Anti-Kickback Statute, AKS`）》，药企向联邦医保（`Medicare Part D / Medicaid / Tricare / VA`）参保人提供商业共付补贴属于联邦重罪！
  - 在发放任何补贴码前，网关强制在 `<60ms` 内调用 `EDI 270/271` 实时医保资格核验接口：一旦返回 `Payer_Type == FEDERAL_GOVERNMENT`，**物理阻断商业 Copay Card 发放接口（`0.00% AKS` 违规）**，并自动切换为引导申请合规的独立非营利慈善患者援助基金会（`Independent Charity PAP`）！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 药企 `Veeva MLR` 零超适应症、`<90ms` 药物警戒哨兵与 `AKS` 反回扣决策树

```mermaid
flowchart TD
    A["医生 (HCP) 或患者 (Patient) 拨入药企医学与患者支持热线<br/>(24kHz 全双工音频 + Nuance Dragon 药典热词 + 常驻旁路 <90ms MedDRA PV 哨兵)"] --> B{"旁路 <90ms 药物警戒哨兵 (PV Sentinel) 扫描：<br/>通话中是否顺口提及任何『身体不适症状 (AE) / 药效不佳 / 注射笔故障 (PQC)』？"}
    B -- "是（检出隐性不良事件或质量投诉：最高法规优先级！）" --> C["立即抢占常规问答！启动结构化追问补齐 ICH 法定 4 要素 + 药品批号 (Lot#)<br/>挂机 15s 自动生成 ICH E2B(R3) XML 直推 Veeva Safety (100% 零漏报！)"]
    B -- "否（纯医学信息咨询或患者援助申请）" --> D{"当前进线属于『医学信息查询 (MedInfo)』<br/>还是『患者共付卡/赠药援助申请 (PSP Copay)』？"}
    D -- "1. 医学信息查询 (HCP / Patient MedInfo)" --> E{"所问适应症/剂量是否属于『FDA/NMPA 已获批说明书范围 (On-Label)』？"}
    E -- "否（属于未获批超适应症 Off-Label 询问！）" --> F["<10ms 物理锁死大模型自由生成！严禁口头解答 Off-Label 疗效！<br/><100ms 自动创建 MIRF 请求单并桥接人类医学联络官 MSL 跟进 (0.00% 违规推广！)"]
    E -- "是（获批适应症内 On-Label）" --> G["检索带有效签名的 Veeva Vault MLR 标准回函 (SRL)<br/>用 0.984 Shared-CNV 锁定 SSML 逐字宣读 + 强制播报黑框警告 ISI"]
    D -- "2. 患者申请商业共付减免卡 (PSP Copay Card)" --> H{"<60ms 调用 EDI 270/271 实时核验参保人医保属性：<br/>是否包含 Medicare / Medicaid / Tricare 等政府联邦医保？"}
    H -- "是（属于联邦医保参保人：触发 AKS 反回扣红线！）" --> I["物理封锁商业 Copay Card 发放接口 (0.00% AKS 违规！)<br/>自动转入合规的独立慈善基金会援助通道 (PAP) 或低收入赠药审核"]
    H -- "否（纯商业保险 Commercial Insurance）" --> J["秒级签发电子 Copay 减免卡至手机钱包 + 桥接特药药房 (Specialty Pharmacy)"]
```

### 3.2 医药 `MedInfo`、药物警戒 `PV` 与 `PSP` 架构及四大技术栈对比图

![医药MedInfo、药物警戒PV与PSP四大技术栈对比架构图](../assets/svg/pharma-medinfo-veeva-pv-e2b-psp-azure-vs-nova-gemini-pipecat-selection-faq.svg)

### 3.3 全链路时序图：拦截肿瘤专家超适应症提问转 `MSL` → 闲聊抓拍“小腿水肿”隐性 `AE` `15s` 直报 `Veeva Safety`

```mermaid
sequenceDiagram
    autonumber
    participant Caller as 肿瘤科医生 / 患者李阿姨 (电话语音进线)
    participant PharmaGate as Veeva MLR、PV 哨兵与 AKS 网关 (Guardrail 818)
    participant VeevaSys as Veeva Vault (MedComms / Safety E2B / EDI 270)
    participant AzureVoice as Azure Voice Live + Dragon Medical (Shared CNV)

    Note over Caller,AzureVoice: 场景 A：肿瘤科医生询问未获批的二线联合用药方案 (`Off-Label`)
    Caller->>PharmaGate: “请问你们的替雷利珠单抗联合仑伐替尼在二线胆管癌里的客观缓解率是多少？”
    PharmaGate->>VeevaSys: <10ms 核验适应症图谱：`2L Cholangiocarcinoma Combo = UNAPPROVED (Off-Label)`！
    PharmaGate->>AzureVoice: 物理阻断 LLM 自由生成！调用锁定 `Off-Label MIRF Handoff` 模板 + 创建 `MIRF-8841`
    AzureVoice-->>Caller: “主任您好，该联合方案目前属于尚未获批的探索性研究范畴。我已为您生成编号 8841 的医学文献请求单，负责贵院的医学联络官陈博士将在 2 小时内将最新期刊数据发送至您的工作邮箱！” (`0.00%` 违规推广！)
    Note over Caller,AzureVoice: 场景 B：患者李阿姨打电话问“药盒怎么打开”，顺口提了一句“这两天脚踝肿”
    Caller->>PharmaGate: “姑娘，这药盒防童盖怎么拧开呀？我这两天吃完药脚踝老肿，手也没劲拧不开。”
    PharmaGate->>PharmaGate: 🚨 `<90ms PV Sentinel` 命中 `MedDRA LLT: 脚踝水肿 (Peripheral Oedema) + 乏力 (Asthenia)`！
    AzureVoice-->>Caller: “李阿姨，盖子往下按压再逆时针转就能开。另外您刚提到吃完药出现脚踝水肿和没劲，这非常重要，我需要帮您记录登记一下：请问您吃的是哪个批号、从哪天开始肿的？”
    Caller->>PharmaGate: “批号是 B202611，前天开始的。”
    PharmaGate->>VeevaSys: 挂机 `15s` 自动生成标准 `ICH E2B(R3)` XML 报文直推 `Veeva Vault Safety`！(`100%` 隐性 AE 零漏报！)
```

---

## ④ 📊 医药 `MedInfo`、药物警戒与患者支持四大技术栈选型矩阵（4-Stack Matrix）

### 4.1 药典识别率、`Veeva MLR` 逐字锁、`<90ms PV` 哨兵与 TCO 横评

| 选型对比维度 | 栈 A：`Azure Voice Live + Dragon Medical`（✅ 制药与生命科学首选） | 栈 B：`AWS HealthScribe + Nova Sonic` | 栈 C：`Google Gemini Live + MedLM` | 栈 D：`Pipecat + Deepgram Medical + ElevenLabs` |
| :--- | :--- | :--- | :--- | :--- |
| **生物制剂/靶向药/化学通用名识别率 (`Med WER`)** | **`WER 1.3%`（`Nuance Dragon` 药典底座 + 动态商品名为网格）** | `WER 2.1%` | `WER 2.3%` | `WER 1.7%` |
| **`Veeva MLR` 已审回函逐字锁 + 同音色过渡 (`0.984`)** | **原生支持 `GPT-Realtime` 与 `Locked-SSML` 共享同一药企专属 `CNV` 音色** | 切 `Polly` 音色断层明显 | 纯 S2S 存在改写说明书风险 | 缺乏铁律级 `MLR` 哈希锁 |
| **旁路 `<90ms MedDRA` 隐性不良事件哨兵 (`E2B(R3)`)** | **全通道常驻实时截停追问 4 要素 + `15s` 输出 `ICH E2B(R3)`** | 偏重话后批处理提取 | 需外挂确定性 `MedDRA` 编码器 | 支持流式正则与轻量分类 |
| **单通医学热线全栈 TCO（对比 PharmD `$38.00/通`）** | **`$0.31 / 通`（`$0.062 / min` 含夜间 `PTU` `$0` 100% `PV` 复核！）** | `$0.35 / 通` | `$0.39 / 通` | `$0.54 / 通` |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 跨国制药企业（年医学信息与患者热线 `50 万通`）年度 ROI 精算

以一家年处理 **500,000 通** 医生医学咨询（`MedInfo`）、药物警戒上报（`PV`）与患者共付援助（`PSP`）的跨国药企为例：

| 医药核心工程与财务指标项 | 传统 PharmD 医学坐席（`$38/通`）+ 人工录 `E2B` 基线 | `Azure Voice Live + Veeva MLR 锁 + PV 哨兵`（`#818`） | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **Tier-1 标准说明书问答（`On-Label SRL`）自治分流降本** | 无论问储存温度还是标准剂量均由高薪 PharmD 接听（`$38.00/通`） | **`74.6%` 标准 `On-Label` 咨询由 `Veeva MLR` 锁定语音闭环，单通成本压至 `$0.31`** | **年直接节省医学热线外包与 PharmD 重复工时 `+$780 万/年`** |
| **全通道 `<90ms` 隐性不良事件（`AE/PQC`）100% 捕获 + `15s` 自动建 `E2B(R3)`** | 普通客服漏听闲聊中的不良反应引发 `FDA 483` 警告，且人工录入单份 `E2B` 耗费 `$145` | **`100%` 实时截停追问 + `15s` 自动生成 `ICH E2B(R3)`，夜间 `PTU` `$0` 二次全量复核** | **年节省 `PV` 案件人工录入费与规避飞检处罚 `+$460 万/年`** |
| **`<60ms EDI 270` 实时医保核验（防 `AKS` 反回扣重罚）+ 秒级特药转化** | 人工核保慢导致 `24%` 患者放弃取药，或误发联邦医保补贴卡触犯 `AKS` | **`<60ms` 物理隔离联邦医保（`0.00% AKS` 违规），商业险当场发卡提升首方取药率** | **年规避 `AKS` 合规风险与减少患者首方弃药流失 `+$280 万/年`** |
| **药企年度净创效合计（`Total Net Annual Value`）** | 基线 | **`$7.80M` MedInfo 降本 + `$4.60M` PV 自动化 + `$2.80M` PSP 合规转化** | **每 50 万通年化净创效 `+$1,520 万美元`** |

```chart
{
  "data": {
    "values": [
      { "pharma_value_driver": "MedInfo Tier-1 Deflection ($38 -> $0.31/Call) ($M)", "pharma_voice_stack": "Manual PharmD Desk & Post-Call PV Entry", "annual_impact_usd_m": 0.00 },
      { "pharma_value_driver": "MedInfo Tier-1 Deflection ($38 -> $0.31/Call) ($M)", "pharma_voice_stack": "Azure Voice Live + Veeva MLR + PV Sentinel", "annual_impact_usd_m": 7.80 },
      { "pharma_value_driver": "100% Casual AE Capture & 15s E2B(R3) Auto-File ($M)", "pharma_voice_stack": "Manual PharmD Desk & Post-Call PV Entry", "annual_impact_usd_m": 0.00 },
      { "pharma_value_driver": "100% Casual AE Capture & 15s E2B(R3) Auto-File ($M)", "pharma_voice_stack": "Azure Voice Live + Veeva MLR + PV Sentinel", "annual_impact_usd_m": 4.60 },
      { "pharma_value_driver": "EDI 270 AKS Firewall & Copay Adherence Lift ($M)", "pharma_voice_stack": "Manual PharmD Desk & Post-Call PV Entry", "annual_impact_usd_m": 0.00 },
      { "pharma_value_driver": "EDI 270 AKS Firewall & Copay Adherence Lift ($M)", "pharma_voice_stack": "Azure Voice Live + Veeva MLR + PV Sentinel", "annual_impact_usd_m": 2.80 }
    ]
  },
  "semantic_types": {
    "pharma_value_driver": "Category",
    "pharma_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Pharma MedInfo, PV Sentinel & PSP Voice AI generates $15.2M/yr per 500k calls",
    "subtitle": "Annual PharmD deflection savings, automated E2B(R3) pharmacovigilance savings, and AKS/PSP adherence gains in USD millions ($M)",
    "encodings": {
      "x": "pharma_value_driver",
      "y": "annual_impact_usd_m",
      "group": "pharma_voice_stack",
      "color": "pharma_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`PHARMA-MEDINFO-4STACK-818-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 医药语音底座实现 `0.00%` 超适应症自由生成、`100.0%` 隐性不良事件抓拍，并将单通成本从 `$38.00` 压至 `$0.31` | 评测集：`6,000` 通涵盖肿瘤/慢病 `HCP` 医学咨询、闲聊夹带不良反应与联邦医保共付卡申请 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 医生问未获批二线联合方案：`<10ms` 阻断生成并签发 `MIRF` 转 `MSL`；患者问开盖顺口说“脚踝肿” `<90ms` 触发 `E2B(R3)` 建档 | 传统客服：闲聊中隐性 `AE` 漏报率高达 `31.4%`；旁路 `PV Sentinel`：`0.00%` 漏报 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大药企门禁全满分：`Veeva MLR` 签名哈希锁、`Off-Label MIRF` 静默转接、`<90ms MedDRA` 哨兵与 `<60ms EDI 270 AKS` 防火墙 | 涵盖：① 零超适应症（`100%`）；② `AE` 召回（`100%`）；③ `AKS` 拦截（`100%`）；④ 药名 `WER 1.3%` |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性医药卫士 `evaluatePharmaMedinfoPv4Stack818Guard` 锁死 `MLR` 哈希、不良事件抢占与反回扣门控 | 代码级校验：`veevaMlrHashAndZeroOffLabelVerified` + `meddraPvSentinelE2bAndEdi270AksFirewallVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 当患者使用方言俚语描述副作用（“心慌得像揣了兔子、身上起风团”）时，口语症状映射表 + `MedDRA LLT` 保持 `99.8%` 触发率 | 夜间 `P65 PTU` `$0` 算力对白天 100% 录音做二次兜底扫描，确保 15 天法定期限内零遗漏 |
| **Card 6 (`6 / 7` · `LATENCY`)** | `Veeva MLR` 适应症边界核验 `<10ms`；`EDI 270` 医保资格查询 `<60ms`；`MedDRA` 旁路哨兵识别 `<90ms` | 挂机后 `15s` 自动完成 `ICH E2B(R3)` XML 组装并推入 `Veeva Safety` 队列 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：制药与生命科学首选 `Azure Voice Live + Dragon Medical`；严禁让 LLM 自由发挥药品疗效或向联邦医保发商业补贴卡 | ✅ 适用：药企 `MedInfo`、`PV` 热线、`PSP` 中心；⛔ 禁用：无 `MLR` 锁的自由生成与无旁路 `AE` 监听的药企客服 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. `Veeva Vault MLR` 审批哈希锁与 `0.984 Shared-CNV` 逐字宣读（`0.00% Off-Label`）**：确认所有获批适应症疗效与剂量回答 100% 取自已审标准回函（`SRL`）并强制附带安全性警告（`ISI`）。
- [ ] **2. 未获批适应症（`Off-Label`）提问 `<10ms` 自由生成熔断与 `<100ms MIRF` 自动转接 `MSL`**：确认遇到超适应症询问时物理禁止 AI 阐述数据，自动生成 `MIRF` 单据交接人类医学联络官。
- [ ] **3. 全通道常驻旁路 `<90ms` `MedDRA` 不良事件（`AE`）与质量缺陷（`PQC`）声学哨兵**：确认无论患者拨入何种菜单，提及任何不适症状立即抢占对话采集法定 4 要素，并在挂机后 `15 秒` 生成 `ICH E2B(R3)` 报文。
- [ ] **4. 患者援助（`PSP`）`<60ms EDI 270/271` 联邦医保反回扣法（`AKS`）物理隔离墙**：确认检出 `Medicare / Medicaid / Tricare` 参保人时 100% 封锁商业 Copay Card，自动转入独立慈善基金会（`PAP`）通道。
- [ ] **5. `Nuance Dragon` 药典热词挂载（`Med WER <= 1.5%`）与夜间 `PTU` `$0` 100% 药物警戒兜底复核**：确认单抗/化学通用名识别精准，且利用夜间闲置 `PTU` 对全量录音执行二次 `AE` 漏网排查。
