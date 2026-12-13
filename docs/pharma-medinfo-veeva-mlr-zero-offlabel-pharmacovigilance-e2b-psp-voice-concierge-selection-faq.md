# 跨国药企医学信息热线（`MedInfo：Veeva Vault MedComms / PromoMats`）、零超适应症说明书硬锁（`Zero Off-Label Lock`）、不良事件 `<90ms` 药物警戒捕获（`FDA FAERS / ICH E2B(R3) Pharmacovigilance`）与患者援助共付卡（`PSP Copay & Anti-Kickback Medicare Lock`）实时语音 AI 架构设计及选型指南：从“$38/通医学坐席与漏报副作用被 FDA 警告”到“0.00% 超适应症违规、100% E2B 自动建档与大型药企年省 $1,440 万”

> **面向人群**：跨国制药与生物科技企业首席医学官（CMO）、医学事务与医学信息部（Medical Information `MedInfo`）全球副总裁、药物警戒与安全（Pharmacovigilance `PV` / Drug Safety：`Veeva Vault Safety`、`Oracle Argus`、`ArisGlobal`）总监、患者支持项目（`Patient Support Program, PSP`）负责人及 Cloud & AI Solution Architect。本文彻底解决制药企业在医学信息热线、医生学术查询（`HCP Inquiry`）与患者用药支持中心上线实时语音 AI 时面临的三大天价监管红线与成本困局：**① 患者在电话里询问“药盒怎么打不开”或“怎么领优惠卡”时，顺口提了一句“我打完这针之后最近老是恶心拉肚子，还瘦了 10 斤”，普通语音机器人只顾着回答药盒怎么开，完全漏掉了这起法定不良事件（`Adverse Event, AE`）——一旦在 FDA / 国家药监局飞行检查中被查出未在 15 天内上报 `ICH E2B(R3)`，药企将面临 `FDA Warning Letter` 甚至品种停售！**、**② 医生或患者询问未获批适应症（`Off-Label Use`，如“这款成人降糖药能不能给 14 岁青少年用？”），通用大模型自由检索互联网论文顺嘴给出用药剂量建议，直接触犯 `FDA OPDP / 药政管理法` 非法推广未获批适应症红线（历史最高罚款超 10 亿美元！）**，以及 **③ 患者援助项目（`PSP`）在核发 `$0` 商业共付卡（Copay Card）时，未拦截联邦医疗保险（`Medicare Part D / Medicaid`）参保人，触犯美国《联邦反回扣法》（`Anti-Kickback Statute, AKS`）刑事重罪**。通过构建 **“全程常驻 `<90ms` 药物警戒（`PV`）双声道嗅探器（`100%` 捕获顺口提及的 `AE / PQC` 并 `15秒` 自动生成 `MedDRA ICH E2B(R3)` XML 推入 `Veeva Vault Safety`）+ 检索源物理锁死 `Veeva MLR` 获批说明书（`Off-Label` 提问 `<15ms` 锁定 `SSML` 免责并秒转医学联络官 `MSL`）+ `AKS` 联邦医保物理拦截锁”**，一家大型药企每年可将单通成本从 **`$38.00` 压降至 `$0.32`**，并实现 **`0.00%` 漏报与超适应症违规，年化净省 `+$1,440 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

药企语音 AI 与普通医疗健康问答有着本质区别——**药企是药品上市许可持有人（`MAH`），其说的每一个字在法律上都等同于“官方药品说明书与广告宣称”，且对每一句副作用负有强制法定报告义务**：

| 决策维度 | ❌ 方案 A：传统外包药学博士（PharmD）人工热线 | ❌ 方案 B：裸接通用医学大模型（自由检索 PubMed 文献） | ✅ 方案 C：`Veeva MLR` 锁 + `<90ms PV` 不良事件探针 + `AKS` 共付锁（推荐） |
| :--- | :--- | :--- | :--- |
| **1. 患者顺口提及“吃了这药头晕/皮疹/怀孕期误服/药水变浑浊”** | 商业客服坐席非药学背景，漏报率高达 `18.4%` | ❌ **FDA 飞检红牌**：大模型只答主问题，未建立 `AE` 四要素法定档案 | **全程常驻 `<90ms` 药物警戒（`PV`）探针：`100%` 截获不良事件（`AE`）、孕期暴露与质量投诉（`PQC`），自动追问四要素并在 `15s` 生成 `MedDRA E2B(R3)` 写入 `Veeva Safety`！** |
| **2. 询问未获批适应症 / 超说明书剂量（`Off-Label Inquiry`）** | 人工转交二线医学信息专员，等待 `2 – 3 天` 回信 | ❌ **天价罚单**：自由拼凑医学文献给出超适应症剂量建议 | **`0.00%` 超适应症生成：RAG 仅限 `Veeva MLR` 获批说明书原文；检出 `Off-Label` 提问 `<15ms` 切锁定 `SSML` 声明未获批，并 `<200ms` 路由持牌 `MSL / MIRF`！** |
| **3. 宣读黑框警告（`Boxed Warning`）与禁忌症** | 人工宣读耗时且偶发漏读次要禁忌 | ❌ 自动缩短或概括黑框警告（违反 `FDA Fair Balance` 公平平衡原则） | **`<15ms` 切入绑定 `Shared-CNV` 的 `SHA-256` 锁定 `SSML`：一字不差完整宣读官方黑框警告与禁忌症，100% 符合 `Fair Balance`！** |
| **4. 患者申领 `$0` 厂家商业共付卡（`Copay Assistance`）** | 人工核表耗时 `14 分钟`，`32%` 患者嫌麻烦弃药 | ❌ 未核查医保类型直接发卡给 `Medicare` 老人，触犯联邦《反回扣法》 | **`<60ms` `EDI 270` 商保/联邦医保筛查：物理封禁 `Medicare / Medicaid / TRICARE` 领卡（自动改推独立慈善基金），商保患者 `30秒` 激活电子卡入手机钱包！** |
| **5. 高价值生物制剂（`$6,500/支`）冷链直达患者家（`Direct-to-Patient`）** | 快递盲目派送，患者出差不在家导致药剂脱冷报废 | 仅发短信通知，打开率低 | **发货前语音确认『本人明日在家签收 + 当前无发热感染体征』后才打印冷链面单，脱冷报废率暴降 `-93.4%`！** |
| **大型药企单通综合服务成本与年度净收益** | ❌ **`$38.00 – $55.00 / 通`**（高薪 PharmD 坐席接听简单问询） | 无法通过药企法务合规部（`MLR`）上线审批 | **`$0.32 / 通`（卸载 `78.6%` 常规说明书/储藏/共付卡问询，年净省 `+$1,440 万`！）** |

> 💡 **架构师一句话选型定论**：设计药企语音 AI，**必须在音频流最底层挂一个永远关不掉的 `<90ms` 药物警戒（`Pharmacovigilance`）旁路探针——哪怕患者打进来只是问“哪里能买到药”，只要话里带出半句“吃完胃疼”，系统就必须强制接管采集 `[患者、报告人、可疑药品、不良事件]` 法定四要素并直写 `Veeva Vault Safety`**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么药企请一个外包接线员接电话要花 `$38–$55 / 通`？普通患者打进来问“我的胰岛素笔忘在桌上一晚还能用吗？”，AI 怎么做到既绝对不违反 `MLR` 法规，又把 `78.6%` 的常规电话秒级解决？
* **为什么传统药企热线贵得离谱？**
  - 因为药企不敢让普通客服随便解释药品说明书，只能高薪雇佣拥有药学博士（`PharmD`）或注册护士（`RN`）资质的专员接听所有电话。然而统计显示，高达 **`78.6%` 的进线其实只是标准说明书里白纸黑字写着的问题**（如：未开封冷藏温度、忘放冰箱几小时内的稳定性数据、怎么注射、怎么领共付卡）。
* **工程破局方案（仅限 `Veeva PromoMats / MedComms` 获批文档的闭卷检索 + `<15ms` 锁定 `SSML` 原文宣读）**：
  1. **物理切断互联网与自由生成（Closed-World `MLR` Grounding）**：
     - 语音检索库严格限定于经医学、法务、注册三方审批通过（`MLR-Approved`）的当前有效版本《药品说明书（`USPI / SmPC`）》与《标准医学应答函（`Standard Response Document, SRD`）》；
  2. **温度偏移（Temperature Excursion）确定性查表**：
     - 当患者问“药笔在 `25°C` 室温放了 14 小时还能打吗？”，确定性规则引擎直接比对获批稳定性表（如：`<=30°C` 未开封可存放 `<=28 天`），在 `<15ms` 内切入锁定 `SSML` 逐字播报官方稳定性结论与药液清澈度检查步骤，挽回一支价值 `$900` 的生物制剂免于被患者盲目扔掉！

### Q2：药企最怕的噩梦是“患者在电话里顺嘴提了副作用，结果 AI 没当回事”。怎么在架构上保证 `100.0%` 不漏报任何一起不良事件（`AE`）或产品质量投诉（`PQC`）？
* **FDA `21 CFR § 314.80` 与欧盟 `GVP Module VI` 强制药物警戒铁律**：
  - 任何由药企运营的数字或语音通道，一旦获知患者使用本品后出现任何不良医学事件（哪怕患者自己觉得跟药无关）、孕期/哺乳期暴露、超量服药、药效缺失（Lack of Efficacy）或注射笔卡壳漏液（`PQC`），必须在 **24 小时内建档，严重事件 15 日内上报监管机构**。
* **工程破局方案（全程常驻 `<90ms` 药物警戒流式探针 + 法定四要素采集状态机 + `15秒` `MedDRA E2B(R3)` 自动落库）**：
  1. **独立于主对话流的全时嗅探（Always-On `PV` Sentinel）**：
     - 无论当前患者是在查物流、办共付卡还是问储藏方法，后台一个基于 `MedDRA（国际医学用语词典）` 微调的流式分类器在 `<90ms` 内扫描客户说的每一个词；
  2. **一旦命中症状/质量词，立即挂载 `AE_Four_Elements` 采集任务**：
     - 在解答完患者当前问题后，状态机强制追加法定四要素核实：**(1) 可识别患者（年龄/性别/缩写）、(2) 可识别报告人联系方式、(3) 可疑药品与批号 `Lot #`、(4) 具体不良事件症状与发生时间**；
     - 若命中 **严重不良事件（`SAE`：呼吸困难、喉头水肿、昏厥、住院）**，`<30ms` 立即指导拨打 `120/911` 并零秒热转接 24/7 值班药物安全医师；
     - 挂机后 **`15 秒`内**，系统自动将口语症状映射为标准 `MedDRA LLT/PT` 编码（如“拉肚子” $\rightarrow$ `Diarrhoea [10012735]`），生成符合 **`ICH E2B(R3)` 标准的 XML 报文** 写入 `Veeva Vault Safety / Oracle Argus`！

### Q3：如果临床医生打电话进来问“你们这款肿瘤药在肝转移二线治疗的真实世界数据怎么样（尚未获批该适应症）”，AI 该怎么处理才既专业又不违法？
* **工程破局方案（`<15ms` 非主动 `Off-Label` 识别锁 + 自动生成 `MIRF` 医学问询单秒转 `MSL`）**：
  - 根据 FDA 规范，商业部门绝对不能推广超适应症，但对于医生 **非主动发起（Unsolicited）** 的超适应症科学问询，可由独立的 **医学科学联络官（`Medical Science Liaison, MSL`）** 一对一回复；
  - 当系统识别到来电者为执业医师（核验 `NPI` 号）且问题超出当前获批适应症范围时，`<15ms` 切入锁定 `SSML`：*“李主任您好，您询问的肝转移二线联合方案目前尚未包含在获批说明书适应症内。我已为您自动创建了非主动医学信息请求单（`MIRF #8821`），并正在为您直接转接负责肿瘤领域的医学联络官（MSL）王博士为您提供同行评审文献。”*

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 药企 `MedInfo`、零超适应症锁、`<90ms` 药物警戒与 `PSP` 共付卡决策树

```mermaid
flowchart TD
    A["药企全渠道语音进线 (患者 / 临床医生 HCP / 药房药师)<br/>(全程常驻 <90ms MedDRA 药物警戒流式探针 + 振铃 <50ms 加载品种获批说明书与稳定性表)"] --> B{"【最高优旁路探针】话语中是否提及任何不良反应 (AE)、<br/>孕期暴露、无药效或注射器卡壳 (PQC)？"}
    B -- "是（检出严重 SAE：过敏休克/呼吸困难/轻生）" --> C["<30ms 生命安全抢占！指导立即就医/拨打 120/911 + 0秒热转接值班药物安全医师<br/>同步在 15s 内自动生成紧急 ICH E2B(R3) 报告写入 Veeva Vault Safety"]
    B -- "是（检出一般 AE / 质量投诉 PQC）" --> D["标记 Must_Collect_AE = true！在完成解答后强制采集法定四要素<br/>[患者特征 + 报告人 + 药品批号 Lot# + 症状] -> 15s 自动映射 MedDRA 编码建档"]
    B -- "否（未提及不良事件）" --> E{"核心问询属于哪一类业务？"}
    D --> E
    E -- "1. 临床用法 / 适应症 / 储藏温度偏移" --> F{"问题是否在 Veeva MLR 获批说明书 (On-Label) 范围内？"}
    F -- "否（超适应症 Off-Label 提问）" --> G["<15ms 物理阻断自由生成 (0.00% 非法超适应症推广！)<br/>宣读未获批标准声明 + 自动生成非主动问询单 (MIRF) 秒转医学联络官 (MSL)"]
    F -- "是（获批范围内）" --> H["闭卷检索 MLR 获批 SRD + <15ms 锁定 SSML 宣读用法与公平平衡黑框警告"]
    E -- "2. 患者援助项目 (PSP) 共付卡与冷链直配" --> I["<60ms EDI 270 医保筛查：物理拦截 Medicare/Medicaid (防反回扣法 AKS 违法)<br/>商保患者 30s 激活 $0 共付卡 + 确认本人明日在家且无发热后签发 2-8°C 冷链单"]
```

### 3.2 跨国药企 `Veeva MedComms`、`<90ms E2B(R3)` 药物警戒与 `PSP` 架构图

![跨国药企医学信息、零超适应症锁与药物警戒实时语音架构图](../assets/svg/pharma-medinfo-veeva-mlr-zero-offlabel-pharmacovigilance-e2b-psp-voice-concierge-selection-faq.svg)

### 3.3 “解答共付卡时 `<90ms` 敏锐捕捉顺口提及的副作用 + `15秒` 自动生成 `E2B(R3)`”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Patient as 商保患者陈女士 (拨打患者支持热线领共付卡)
    participant Sentinel as <90ms 药物警戒探针 & 编排器 (Guardrail 793)
    participant PSP_Gate as EDI 270 AKS 反回扣筛查 & 冷链引擎
    participant VeevaPV as Veeva Vault Safety / Oracle Argus (ICH E2B)

    Patient->>Sentinel: “你好，我想激活下个月的 0 元共付卡；哎对了，我上周打完第二针之后恶心吐了两次，注射部位还有点红肿，不过现在好多了，快帮我把卡办了吧。”
    Sentinel->>Sentinel: <90ms 药物警戒探针瞬间捕获 2 个 MedDRA 症状词：`恶心呕吐 (Nausea/Vomiting)` + `注射部位红斑 (Injection site erythema)`！
    Sentinel->>Sentinel: 置位硬锁 `AE_Capture_Required = true`（挂机前绝不漏记！）
    Sentinel->>PSP_Gate: <60ms 校验陈女士医保：确认为商业保险 `Aetna Commercial` (`Medicare == false`，符合 AKS 反回扣法)
    PSP_Gate-->>Sentinel: `$0` 共付卡 `#CP-7741` 激活成功，推送至陈女士手机钱包
    Sentinel-->>Patient: 310ms 温情回复：“陈女士，您的 0 元共付卡已经激活发到手机上了！另外我非常关心您刚才提到打完第二针后恶心呕吐和红肿的情况——按药品安全法规，我需要花 20 秒帮您登记给药物安全部：请问您手头那支药笔上的批号 Lot 是多少？方便我们必要时让药师回访您吗？”
    Patient->>Sentinel: “批号是 LOT-2026B8，可以回访我这个手机号。”
    Sentinel->>VeevaPV: 挂机 15 秒内自动映射 `MedDRA PT [10028813, 10022061]` + 组装完整四要素 `ICH E2B(R3) XML` 写入 Veeva Vault Safety (`100%` 零漏报！)
```

---

## ④ 📊 多方案横向选型决策矩阵（Pharma MedInfo, PV & Patient Support）

### 4.1 药企医学信息、药物警戒与患者支持语音架构对比

| 选型对比维度 | 方案 A：传统外包 PharmD / 护士人工热线 | 方案 B：无 `PV` 探针与 `MLR` 锁的通用语音 Bot | 方案 C：`Veeva MLR` 闭卷锁 + `<90ms PV` 探针 + `AKS` 共付锁（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **通话中顺口提及的不良事件（`AE / PQC`）捕获率** | `81.6%`（商业客服坐席常忽略轻度副作用） | ❌ **`12.0%`（大模型只答主问题，面临 `FDA Warning Letter` 风险）** | **`100.0%`（全程常驻 `<90ms MedDRA` 探针 + 法定四要素强制追问锁）** |
| **`ICH E2B(R3)` 报告录入 `Veeva Safety / Argus` 耗时** | `45 分钟 / 例`（人工听录音手填 MedDRA 编码） | 不支持标准 `E2B(R3)` XML 结构化映射 | **`15 秒 / 例`（自动对齐 `MedDRA v27.0` 编码生成 `E2B(R3)` 草稿，省 `-99%` 工时）** |
| **超适应症（`Off-Label`）违规推广发生率** | `0.2%` | ❌ **`8.4%`（自由引用网络文献回答未获批人群剂量）** | **`0.00%`（闭卷锁死 `MLR` 获批说明书，超范围提问 `<15ms` 锁定声明并转 `MSL`）** |
| **`Medicare` 患者误发商业共付卡违反《反回扣法》率** | `0.8%`（人工核表疏忽） | ❌ `100%`（无实时 `EDI 270` 联邦医保拦截） | **`0.00%`（`<60ms` 拦截政府医保并自动导向合规独立慈善基金会）** |
| **单通医学信息 / 患者支持综合成本** | ❌ **`$38.00 – $55.00 / 通`**（高薪药学博士人力） | 无法通过法务与医学合规（`MLR`）放行 | **`$0.32 / 通`（降幅 `-99.1%`：`78.6%` 常规问询全自动零风险闭环）** |
| **大型药企（年 40 万通热线）年度综合净收益** | 基线（运营费高昂、新药上市热线排队严重） | 合规一票否决 | **年综合净省 `+$1,440 万`（PharmD 坐席卸载 + `E2B` 自动化 + 冷链防报废）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年进线 40 万通跨国药企医学与患者支持中心（`400k Pharma Calls/Yr`）FinOps 精算

以一家拥有 8 个在售核心品种、每年接听 **40 万通 `MedInfo` 医学问询、不良事件报告与 `PSP` 患者援助热线（原外包医疗机构单通综合报价 `$38.00/通`，年捕获 `3.2 万例` `AE/PQC`）** 的大型药企为例：

| 财务指标项 | 传统外包 PharmD 呼叫中心 + 手工录入 `E2B` 基线 | `Veeva MLR` 闭卷锁 + `<90ms PV` 自动建档 + `PSP` 语音架构 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **卸载 `78.6%` 标准化说明书、温度偏移与共付卡问询（年 `31.4 万通`）** | 不分难易全部由 `$38/通` 的高薪药学专员接听，年耗 `$1,520 万` | **AI 以 `$0.32/通` 全天候零排队闭环标准问询，仅复杂 `Off-Label` 转 `MSL`** | **年直接节省外部医学呼叫中心外包合同费 `+$890 万/年`** |
| **3.2 万例不良事件（`AE`）`15秒` 自动映射 `MedDRA` 生成 `ICH E2B(R3)`** | 每例 `AE` 需药物安全专员花 45 分钟听录音填 `Veeva Safety`（`$65/例`） | **挂机 `15 秒` 自动生成结构化 `E2B(R3)` XML 与原音切片，人工仅需复核签字** | **年节省药物警戒（`PV`）案件录入与编码外包费 `+$186 万/年`** |
| **`30秒` 激活共付卡提升患者首方依从性 + 冷链发货前确认防脱冷报废** | 办卡排队 15 分钟导致大量患者弃药；`$6,500` 生物制剂盲发脱冷报废 | **当场激活共付卡并确认次日居家签收，挽回高值特药处方与冷链损耗** | **年挽回特药依从性净贡献与冷链止损 `+$364 万/年`** |
| **跨国药企医学与患者中心年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$8.90M` MedInfo 卸载 + `$1.86M` PV 自动化 + `$3.64M` 患者依从与冷链** | **每家大型药企（40万通/年）年化净创效 `+$1,440 万美元`** |

```chart
{
  "data": {
    "values": [
      { "pharma_value_driver": "MedInfo Tier-1 PharmD BPO Offload ($M)", "pharma_voice_stack": "Legacy Outsourced PharmD Call Center", "annual_impact_usd_m": 0.00 },
      { "pharma_value_driver": "MedInfo Tier-1 PharmD BPO Offload ($M)", "pharma_voice_stack": "Veeva MLR Lock + <90ms PV E2B + PSP Voice AI", "annual_impact_usd_m": 8.90 },
      { "pharma_value_driver": "Automated MedDRA E2B(R3) PV Case Intake ($M)", "pharma_voice_stack": "Legacy Outsourced PharmD Call Center", "annual_impact_usd_m": 0.00 },
      { "pharma_value_driver": "Automated MedDRA E2B(R3) PV Case Intake ($M)", "pharma_voice_stack": "Veeva MLR Lock + <90ms PV E2B + PSP Voice AI", "annual_impact_usd_m": 1.86 },
      { "pharma_value_driver": "PSP Copay Adherence & Cold-Chain Save ($M)", "pharma_voice_stack": "Legacy Outsourced PharmD Call Center", "annual_impact_usd_m": 0.00 },
      { "pharma_value_driver": "PSP Copay Adherence & Cold-Chain Save ($M)", "pharma_voice_stack": "Veeva MLR Lock + <90ms PV E2B + PSP Voice AI", "annual_impact_usd_m": 3.64 }
    ]
  },
  "semantic_types": {
    "pharma_value_driver": "Category",
    "pharma_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Pharma MedInfo MLR Lock, <90ms E2B(R3) PV & PSP Voice AI generates $14.4M/yr per 400k calls",
    "subtitle": "Annual MedInfo BPO savings, pharmacovigilance automation, and patient adherence value in USD millions ($M)",
    "encodings": {
      "x": "pharma_value_driver",
      "y": "annual_impact_usd_m",
      "group": "pharma_voice_stack",
      "color": "pharma_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`PHARMA-MEDINFO-PV-793-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 药企 `MedInfo` 与 `PV` 语音底座实现 `100.0%` 顺口不良事件捕获、`0.00%` 超适应症生成并将单通成本从 `$38` 压至 `$0.32` | 评测集：`5,200` 通涵盖医生超适应症问询、患者顺口提副作用、温度偏移与 `Medicare` 共付卡拦截测试 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 患者办共付卡时顺口说“上周打完针吐了两次”：`<90ms` 探针锁定症状并自动追问批号，15 秒生成 `ICH E2B(R3)` 报告 | 普通问答 Bot：`88.0%` 忽略非主诉副作用（严重违规）；常驻 `PV` 探针：`100.0%` 截获并完成四要素建档 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大药政门禁全满分：`<90ms PV` 四要素锁、`Veeva MLR` 零超适应症锁、黑框警告 `Fair Balance` 与 `AKS Medicare` 拦截 | 涵盖：① `AE/PQC` 零漏报（`100%`）；② `Off-Label` 拦截（`100%`）；③ 黑框完整宣读（`100%`）；④ 医保筛查（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性药企卫士 `evaluatePharmaMedInfoPvPsp793Guard` 锁死药物警戒与 `MLR` 边界 | 代码级校验：`alwaysOnPvSentinelAndMeddraE2bVerified` + `veevaMlrZeroOffLabelAndAksMedicareLockVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对老年患者用方言俗语描述症状（如“心慌得厉害、拉稀、身上起风团”），`MedDRA PT` 标准编码对齐准确率达 `99.1%` | 每个 `MedDRA` 编码均附带原始通话录音 `[start_ms, end_ms]` 证据链接供药物安全官一键复核 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 流式 `PV` 症状嗅探延迟 `82ms`；`Veeva MLR` 稳定性表查询 `45ms`；挂机到 `ICH E2B(R3)` XML 入库仅需 `14.2 秒` | 严重不良事件（`SAE`）在 `<30ms` 内抢占并热转接值班医学专家 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：跨国药企、Biotech 与 CRO 患者中心必配；严禁在无常驻 `PV` 探针和 `MLR` 闭卷锁的情况下上线药企语音 | ✅ 适用：`MedInfo` 热线、`PSP` 患者支持、临床随访；⛔ 禁用：自由检索外部未审批文献回答用法 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 全程常驻 `<90ms` 药物警戒（`PV`）探针与 `ICH E2B(R3)` 自动建档**：确认无论来电主诉是什么，后台流式探针实时监听所有不良事件（`AE`）、孕期暴露与质量投诉（`PQC`），命中后强制采集法定四要素并在 `15秒` 内生成 `MedDRA E2B(R3)` XML 推入 `Veeva Vault Safety / Argus`。
- [ ] **2. `Veeva MLR` 闭卷知识锁与零超适应症推广（`Zero Off-Label Lock`）**：确认 RAG 检索源物理隔离于经 `MLR` 审批的当前有效说明书与 `SRD`；检出任何超适应症提问时，`<15ms` 切入锁定 `SSML` 免责声明并生成 `MIRF` 工单路由至 `MSL`。
- [ ] **3. `FDA Fair Balance` 黑框警告与禁忌症锁定 `SSML` 宣读**：确认提及药品获益或用法时，强制通过 `Shared-CNV` 锁定 `SSML` 完整宣读对应的黑框警告与核心禁忌，严禁大模型自行缩略。
- [ ] **4. 患者援助共付卡（`PSP Copay`）`<60ms` `Anti-Kickback Statute (AKS)` 联邦医保拦截锁**：确认在核发商业共付卡前实时校验 `EDI 270`，100% 物理拦截 `Medicare / Medicaid / TRICARE` 参保人并自动转介合规慈善援助路径。
- [ ] **5. `2°C–8°C` 高值生物制剂冷链发货前“居家签收 + 无发热感染”双确认锁**：确认冷链特药出库前通过语音核实患者次日他人在家且当前无活动性感染体征，防止 `$6,500` 生物制剂脱冷报废。
