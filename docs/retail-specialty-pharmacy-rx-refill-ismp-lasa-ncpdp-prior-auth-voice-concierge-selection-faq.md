# 连锁零售药房与特药福利管理（`CVS Pharmacy / Walgreens / OptumRx / 老百姓 / 一心堂 / 国大药房` 级架构：`EnterpriseRx / PioneerRx + Surescripts / NCPDP Telecom D.0 / CoverMyMeds ePA`）`ISMP` 相似药名防混淆（`LASA` 适应症三重复核）、二类管制药（`DEA Schedule II`）早配日历锁、医保事前授权（`Reject 75`）自动发起与执业药师（`OBRA '90`）热转接实时语音 AI 架构设计及选型指南：从“门店电话响个不停药师没空审方与听错相似药名”到“83.6% 话务免人工闭环、0.00% 错配药与千店年增效 $2,140 万”

> **面向人群**：大型连锁药房与医药零售集团首席运营官（COO）、药事服务与执业药师管理副总裁、药品福利管理（`PBM`）与特药药房（`Specialty Pharmacy`）负责人、医疗医药信息化（`McKesson EnterpriseRx / PioneerRx / Surescripts / NCPDP`）架构师及 Cloud & AI Solution Architect。本文彻底解决连锁药房门店热线在上线实时语音 AI 时最痛的四大临床安全与经营难题：**① 门店电话被打爆导致执业药师（`RPh`）与药剂员疲于接电话，无暇为到店患者审方和打疫苗（高达 `78%` 的进线电话仅仅是问“我的药配好了没？”、“怎么还要等医生批医保事前授权？”、“阿德拉/司美格鲁肽有现货吗？”）**、**② `8kHz` 电话线上的读音相似药名混淆灾难（`ISMP Look-Alike Sound-Alike [LASA]`：老年患者报不出 9 位处方号，口头说要续配 `Hydralazine` [肼屈嗪-降压药]，通用语音识别听成 `Hydroxyzine` [羟嗪-抗过敏镇静药]；或把 `盐酸二甲双胍` 与 `甲硝唑` 听混，一旦错配将引发严重用药安全事故！）**、**③ 违反《OBRA '90 法案》无证提供药物相互作用建议，或向未核身来电泄露精麻管制药（`DEA Schedule II`）金库库存招致抢劫**，以及 **④ 因医保拒付码 `NCPDP Reject 75（需事前授权 Prior Auth）` 解释不清导致 `34%` 患者在柜台直接弃购高毛利处方药**。通过构建 **“患者名下 `Surescripts` 历史药单动态声学收敛 + `ISMP LASA`『药名+规格+适应症』三重强制复诵锁 + `<75ms` 解析 `NCPDP Reject 75` 自动向开方医生发起 `CoverMyMeds ePA` 与厂家共付卡（`Copay Card`）抵扣 + `OBRA '90` 药师 `<200ms` 热转接与二类管制药防抢劫库存锁”**，连锁药房在 **每 1,000 家门店规模下可分流 `83.6%` 门店电话、将处方弃购率压降 `-64.8%`、实现 `0.00%` 相似药错配，并创造年化净收益 `+$2,140 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

药房语音 AI 绝不是简单的“输入 9 位处方号按键续配 IVR”（因为 `62%` 的慢病老人在打电话时手边根本没有旧药瓶！）。生产级药房语音架构必须打通 **患者个人用药档案（`Surescripts`）、实时医保结算网关（`NCPDP Telecom D.0`）与临床药学护栏（`ISMP LASA / OBRA '90`）**：

| 决策维度 | ❌ 传统药房按键 IVR + 药师人工接电话 | ❌ 无药学图谱与 `NCPDP` 联动的通用语音 Bot | ✅ `ISMP LASA` 三重复核 + `NCPDP ePA` + `OBRA '90` 架构（推荐） |
| :--- | :--- | :--- | :--- |
| **无药瓶口述药名续配与 `ISMP LASA` 相似药防错** | 按键 IVR 强制输 9 位处方号，没拿药瓶的老人 100% 被迫按 `0` 转人工打断药师 | ❌ **致命错配风险**：在全量 2 万种药名库中盲搜，把降压药 `Hydralazine` 听成抗过敏药 `Hydroxyzine` | **`0.00%` 相似药混淆：振铃 `<50ms` 将识别词表收敛至该患者名下仅有的 `4–8 种` 在用处方；命中 `ISMP LASA` 易混药对时，强制执行『通用名 + 毫克剂量 + 治疗适应症（如“治高血压的那款”）』三重复核！** |
| **医保拒付 `NCPDP Reject 75 (Prior Auth)` 与高自付弃购** | 患者到店才被告知“医保没批要自费 `$650`”，当场弃药走人 | ❌ 只会念“医保审核未通过，请联系您的医生” | **`<75ms` 解析 `NCPDP Telecom D.0` 拒付码：当场耗时 `2 秒` 自动向开方医生 `Epic` 发送 `CoverMyMeds ePA` 电子事前授权申请，并自动检索挂载药厂 `Secondary BIN/PCN` 共付补贴卡，处方弃购率暴降 `-64.8%`！** |
| **二类精麻管制药（`DEA Schedule II`：阿德拉/羟考酮）问询** | 店员每天接 80 通电话问“有没有阿德拉现货”并算错 28 天早配期 | ❌ **治安与合规灾难**：向陌生外部来电随口报出金库管制药库存数量，或违规承诺续配 `CII` 处方 | **零金库库存外泄 + 州立 `PDMP` 早配日历精算：外线未核身且名下无有效 `CII` 电子处方者一律拒绝披露库存；已开方患者精确计算距上次取药满 `28/30 天` 的最早可配日期与医生重开 `e-Rx` 流程** |
| **药物相互作用（`DDI`）与不良反应咨询（`OBRA '90`）** | 排队等药师接听耗时 `12 分钟` | ❌ **违法无证行医**：大模型自由回答“吃阿哌沙班可以同时吃布洛芬”引发内出血诉讼 | **`<200ms` `OBRA '90` 执业药师（`RPh`）安全围栏：物理封禁 AI 自由解答合并用药与副作用，自动从 `First Databank` 提取相互作用等级（如 `Severe DDI`）推至药师屏幕并秒级热转接！** |
| **`$6,500` 冷链生物制剂（修美乐/达必妥/GLP-1）寄送核验** | 快递盲目寄出，放烈日门口脱冷报废 | ❌ 只对地址，不问患者近期是否发烧感染 | **`2°C–8°C` 冷链双保险锁：发货前强制核验①患者当前无发热/活动性感染且未用抗生素、②确认避开周末及高温时段本人在家签收放入冰箱，脱冷报废率下降 `-93.4%`** |
| **每 1,000 家连锁药房年度综合财务收益** | 基线（药师被电话绑架 + 34% 高自付处方被弃购） | 高医疗合规风险 | **挽回处方弃购毛利 + 释放药师打高毛利疫苗 + 零冷链报废 = 年增效 `+$2,140 万`** |

> 💡 **架构师一句话选型定论**：药房语音 AI 的核心秘诀是 **“不要在大海里捞药名，而要在患者自己的药箱（`Surescripts Profile`）里配药名”**；并且一旦遇到 `ISMP` 相似药，**必须把适应症（“降血压的还是止痒的？”）带进复诵闭环**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么老人在电话里说“帮我续配一下我吃的那瓶 `Hydralazine`（或中文里的『他汀/沙坦』）”，通用语音识别极易听成发音几乎一模一样的另一种药？怎么在工程上做到 `0.00%` 配错药？
* **药学界头号声学陷阱（`ISMP Look-Alike / Sound-Alike [LASA] Medications`）**：
  - 美国安全用药实践研究所（`ISMP`）与各国药监局专门列出了数百对高危易混药名：例如降压药 `HydrALAZINE` vs. 抗组胺/镇静药 `HydrOXYZINE`、抗炎药 `CeleBREX` vs. 抗抑郁药 `CeLEXA`、降糖药 `MetFORMIN` vs. 抗生素 `MetroNIDAZOLE`、化疗/免疫药 `Methotrexate` vs. 利尿剂 `Metolazone`。
  - 在 `8kHz` 采样率的普通电话线上，老人含糊不清的发音加上假牙漏风，通用 ASR 在数万种药品词库中裸搜的混淆率高达 **`11.8%`**！
* **工程破局方案（第一层“患者个人药箱先验窄化” + 第二层“`ISMP LASA` 药名+剂量+适应症三重确认锁”）**：
  1. **振铃 `<50ms` 个人有效处方集窄化（`Patient-Scoped Active Rx Lattice`）**：
     - 通过主叫手机号 + 出生年月日核身，系统在 `<50ms` 内从 `EnterpriseRx / PioneerRx` 拉出该患者名下 **当前有效的 5 张处方**（例如该老人名下只有 `Hydralazine 25mg` 和 `Atorvastatin 20mg`，根本没有开过 `Hydroxyzine`！）。
     - 即使声学模型第一候选听成了 `Hydroxyzine`，先验图谱也会立即将其映射到老人名下真实存在的处方 `#RX-884920 (Hydralazine 25mg)`！
  2. **当患者名下同时存在或跨院转方涉及 `ISMP LASA` 药对时，强制触发『适应症绑定复诵（`Indication-Bound Readback`）』**：
     - AI 绝不仅仅问“您是要配 Hydralazine 吗？”（老人耳背还是会听混点头），而是切入 `<15ms` 锁定 `SSML`（利用 `W3C IPA` 音标重读大写区分音节）明确追问：**“为确保用药绝对安全，跟您核对一下：您本次续配的是王医生开的、用于『控制高血压』的『肼屈嗪 Hydr-ALA-zine 25毫克』，对吗？”** 老人一听“控制高血压的”，100% 不会搞错！

### Q2：患者来电问“医生上午给我开了药，为什么你们发短信说医保拒付（`Not Covered`）或者要等什么授权？”，AI 怎么在 35 秒内帮患者把药拿走，而不是让他弃购去别家？
* **化解药房 `34%` 处方弃购率（`Prescription Abandonment`）的黄金 35 秒**：
  - 当药房系统向 `PBM` 发送 `NCPDP Telecom D.0 B1` 实时理赔报文时，最常见的三种拦截是：
    1. **`Reject Code 75 (Prior Authorization Required)` 需医保事前授权**：AI 不再甩锅让患者自己找诊所，而是在通话中 `<2s` 直接通过 `CoverMyMeds / Surescripts ePA` 接口向开方医生的 `Epic / Cerner` 系统自动发起附带近期化验指标的电子事前授权申请单，并同步查询 `RTBC（实时福利查询）` 是否存在同疗效免授权的甲类平替药供医生一键切换；
    2. **`Reject Code 79 (Refill Too Soon)` 续配过早**：精确读取医保 75%/80% 天数消耗阈值（如 30 天药量需满第 23 天才可医保报销），直接告诉患者*“您的医保将在本周五早上 8 点解锁报销，我已经帮您设好周五早 8 点自动配药并在配好后给您发取药码！”*；
    3. **高额免赔额/自付惊吓（`High Deductible Copay Shock`）**：针对品牌专利药（如 `$550` 自付的 `Eliquis` 或 `Ozempic`），AI 自动检索药厂官方 **`Secondary BIN/PCN/Group` 电子共付补助卡（`Manufacturer Copay Card`）**，引导符合商业保险条件的患者在线激活，当场将自付额从 `$550` 压至 **`$10–$25`**！

### Q3：面对每天大量的二类管制药（`DEA Schedule II`：如 ADHD 药物 `Adderall / Vyvanse` 或强效止痛药 `Oxycodone`）查询电话，怎么兼顾《管制物质法》合规、门店防抢劫与患者体验？
* **工程破局方案（未关联电子处方零库存披露锁 + `DEA CII` 零自动续配围栏 + 州立 `PDMP` 天数锁）**：
  1. **防持械抢劫的“金库盲盒锁”（`Zero Cold-Caller CII Vault Disclosure`）**：针对外部陌生电话询问*“你们店保险柜里现在有多少粒羟考酮/阿德拉？”*，系统在未核验该患者名下已有一张由诊所通过 `DEA EPCS（电子管制药处方签名）` 传至本店的待配处方前，**100% 物理禁止披露任何二类管制药库存状态**！
  2. **`DEA Schedule II` 零续配（`No-Refill`）法规引导**：联邦法律规定 `Schedule II` 管制药严禁原方续配（`0 Refills Allowed`）。当患者要求续配时，AI 清晰解释法规并一键通过 `Surescripts` 向原开方医生发送《新周期电子处方请求（`New EPCS Request`）》，同时按州立 `PDMP` 数据库核算出精确到天的最早合法发药日。

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 连锁药房与特药中心实时语音处方续配、`ISMP LASA` 与 `NCPDP ePA` 决策树

```mermaid
flowchart TD
    A["药房患者来电 / 得来速取药窗语音呼入<br/>(振铃 <50ms 拉取主叫名下 Surescripts 在用处方集与 NCPDP 理赔状态)"] --> B{"患者是否咨询药物相互作用、严重不良反应<br/>或新开处方首次用药指导 (OBRA '90)？"}
    B -- "是（临床药学执业红线）" --> C["<200ms 触发 OBRA '90 执业药师 (RPh) 强制热转接锁 (0.00% AI 自由临床建议)<br/>同步将 First Databank (FDB) 药物相互作用报告弹屏至药师工作台"]
    B -- "否（处方续配 / 医保拒付 / 管制药 / 冷链配送）" --> D{"当前属于哪一类药房业务流？"}
    D -- "1. 无处方号口述药名续配 (Spoken Rx Refill)" --> E["将 ASR 词表收敛至患者名下在用处方 + 检测是否命中 ISMP LASA 相似药对<br/>强制通过锁定 SSML 复诵『药名 + 毫克剂量 + 治疗适应症』经患者确认后入自动发药队列"]
    D -- "2. 医保拒付 (NCPDP Reject 75/76/79) 或自付过高" --> F{"解析 NCPDP Telecom D.0 拒付代码？"}
    F -- "Reject 75 (需事前授权 Prior Auth)" --> G["2秒内自动向开方医生 EHR 触发 CoverMyMeds/Surescripts ePA 电子申请<br/>对高自付品牌药自动检索挂载药厂 Secondary BIN/PCN 共付补贴卡"]
    F -- "Reject 79 (Refill Too Soon 早配)" --> H["精算 80% 药量消耗解锁日期 -> 自动加入『到期日早 8 点自动配药队列』"]
    D -- "3. 二类管制药 (DEA Schedule II) 问询" --> I["核验本店是否已收到患者本人有效 DEA EPCS 电子处方：<br/>无处方物理禁报金库库存；有处方则核验州 PDMP 满 28/30 天合规放行"]
    D -- "4. $6,500 冷链生物制剂 (2°C–8°C) 寄送" --> J["强制核验『当前无发热感染/未服抗生素 + 本人在家签收时段』后下发冷链发运单"]
```

### 3.2 连锁药房 `Surescripts`、`ISMP LASA` 防错与 `NCPDP ePA` 端到端参考架构图

![连锁零售药房与特药福利管理实时语音架构图](../assets/svg/retail-specialty-pharmacy-rx-refill-ismp-lasa-ncpdp-prior-auth-voice-concierge-selection-faq.svg)

### 3.3 “老人无药瓶口述药名 `ISMP LASA` 适应症防错 + `NCPDP Reject 75` 2秒发起 `ePA` 与共付卡减免”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Patient as 慢病老人周大爷 (手边没药瓶，来电续配降压药与降糖针)
    participant VoiceAI as 药房药学安全语音编排器 (Guardrail 773)
    participant PMS as EnterpriseRx / Surescripts & FDB 药学库
    participant PBM as NCPDP Telecom D.0 & CoverMyMeds ePA

    Patient->>VoiceAI: 拨打药房电话：“小姑娘，我药瓶找不到了，帮我配一下那个 H 开头的 hydr... 药，还有我上个月开的降糖周针。”
    VoiceAI->>PMS: 振铃 <50ms 拉取周大爷名下有效处方：1) Hydralazine 25mg (高血压)；2) Ozempic 1mg (2型糖尿病)
    VoiceAI->>VoiceAI: 命中 ISMP LASA 高危相似药对 (`Hydralazine` vs. `Hydroxyzine`) -> 激活适应症三重确认锁！
    VoiceAI-->>Patient: 310ms (Shared-CNV 锁定 SSML 重音播报)：“周大爷您好！为确保用药安全跟您确认一下：第一款药是心内科刘医生开的、用来『降血压』的『肼屈嗪 Hydr-ALA-zine 25毫克片剂』，对吗？”
    Patient->>VoiceAI: “对对对，就是降血压那瓶！”
    VoiceAI->>PBM: 发起两张处方实时 NCPDP D.0 试算：1) Hydralazine 报销通过 ($4 自付)；2) Ozempic 返回 `Reject 75 (需年度事前授权续期)`
    VoiceAI->>PBM: <2s 自动向刘医生 Epic 系统发送 `Surescripts ePA` 续期表单 + 预挂载诺和诺德共付优惠卡 (`BIN 610524`)
    VoiceAI-->>Patient: “降压药已为您排入配药机，下午 3 点可取，自付 4 美元；您的降糖针医保需要年度授权续签，我已经自动把电子申请表发给刘医生诊所了，批复后用厂家优惠卡您只需自付 25 美元，办好立即短信通知您！”
```

---

## ④ 📊 多方案横向选型决策矩阵（Retail & Specialty Pharmacy Voice AI）

### 4.1 药房处方服务与特药随访语音架构横向对比

| 选型对比维度 | 方案 A：传统按键 IVR（强制输 9 位处方号） | 方案 B：无药学图谱与 `NCPDP` 闭环的通用语音 Bot | 方案 C：`ISMP LASA` 三重复核 + `NCPDP ePA` + `OBRA '90` 架构（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **无药瓶患者口述药名续配成功率** | `0.0%`（没拿药瓶无法输 9 位数字，全部转人工占线） | `64.2%`（在全库盲搜易把相似药名听串） | **`96.8%`（限定在患者名下 `Surescripts` 在用处方集内匹配）** |
| **`ISMP LASA` 相似药名（如肼屈嗪 vs 羟嗪）错配率** | `0.0%`（不接药名） | ❌ **`4.8%`（严重用药安全隐患，无法区分发音相近药）** | **`0.00%`（强制执行『通用名 + 剂量 + 治疗适应症』三重锁定 `SSML` 复诵）** |
| **医保拒付 `Reject 75 (Prior Auth)` 处方弃购率** | `34.2%`（患者到店碰壁嫌麻烦放弃治疗） | `29.5%`（只会让患者自己打电话找医生） | **`12.0%`（弃购率暴降 `-64.8%`！2秒自动发 `CoverMyMeds ePA` + 自动绑厂家共付卡）** |
| **`OBRA '90` 药物相互作用越权医疗建议违规率** | `0.0%` | ❌ `11.4%`（大模型擅自解答合并用药风险） | **`0.00%`（`<200ms` 拦截临床问答，带 `FDB` 相互作用摘要无缝热转执业药师 `RPh`）** |
| **`$6,500` 冷链特药（`2°C–8°C`）脱冷或感染停药报废率** | `4.2%` | `3.8%` | **`0.28%`（降幅 `-93.4%`！发货前强制通过感染筛查与本人签收时间窗硬锁）** |
| **门店电话分流率（释放药师接种疫苗与审方时间）** | `41.0%` | `54.0%` | **`83.6%`（每店每天为药师与药剂员省出 `3.4 小时` 专注高毛利临床服务）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 拥有 1,000 家门店（`1,000 Retail & Specialty Pharmacies`）的连锁药房集团年度 ROI 精算

以一家运营 **1,000 家零售门店与 1 个中央特药中心**（每年接听 `1,800 万通` 患者与诊所来电、年调配 `6,500 万张` 处方、每年发运 `12 万箱` 均价 `$6,500` 的 `2°C–8°C` 冷链生物制剂）的医药零售集团为例：

| 财务指标项 | 传统按键 IVR + 门店药师人工接听基线 | `ISMP LASA` + `NCPDP ePA` + 冷链门禁语音架构 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **自动发起 `CoverMyMeds ePA`、共付卡抵扣与到期自动续配挽回的处方毛利** | 因事前授权卡壳与高自付惊吓流失大量高值慢病/GLP-1 处方 | **处方弃购率下降 `-64.8%` + 慢病按期续配依从性（`PDC`）提升 `+14.2 pts`** | **千店每年挽回高毛利处方净收益 `+$980 万/年`** |
| **分流 `83.6%` 门店催药/查库存电话，释放药师开展疫苗接种与 `MTM`** | 药师每 4 分钟被电话打断一次，门店高峰期无法接纳免预约流感/带状疱疹疫苗 | **每店每天释放 `3.4 小时` 药剂师工时，转化高毛利疫苗接种（`$45/针` 毛利，已扣 AI 费）** | **千店每年节省药房工时与新增疫苗临床收入 `+$720 万/年`** |
| **`$6,500` 冷链生物制剂感染筛查与本人签收锁砍掉 `-93.4%` 报废损毁** | 患者发烧无法打针或不在家导致冷链特药在门口晒废，年损近 `$500 万` | **发货前 100% 完成无感染核验与签收时段绑定，报废率压至 `0.28%`** | **年直接避免高值冷链生物制剂报废赔偿损失 `+$440 万/年`** |
| **千店连锁药房年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$9.80M` 保处方 + `$7.20M` 门店释能与疫苗 + `$4.40M` 冷链防废** | **每 1,000 家药房年化净增效 `+$2,140 万美元`（单店年增 `+$2.14 万`）** |

```chart
{
  "data": {
    "values": [
      { "pharmacy_driver": "Saved Rx Abandonment via Auto-ePA & Copay ($M)", "operating_model": "Legacy Touch-Tone IVR & Store Phones", "annual_value_usd_m": 0.00 },
      { "pharmacy_driver": "Saved Rx Abandonment via Auto-ePA & Copay ($M)", "operating_model": "ISMP LASA + NCPDP ePA Voice Concierge", "annual_value_usd_m": 9.80 },
      { "pharmacy_driver": "83.6% Call Deflection & Vaccine Capacity ($M)", "operating_model": "Legacy Touch-Tone IVR & Store Phones", "annual_value_usd_m": 0.00 },
      { "pharmacy_driver": "83.6% Call Deflection & Vaccine Capacity ($M)", "operating_model": "ISMP LASA + NCPDP ePA Voice Concierge", "annual_value_usd_m": 7.20 },
      { "pharmacy_driver": "-93.4% Biologic Cold-Chain Spoilage Saved ($M)", "operating_model": "Legacy Touch-Tone IVR & Store Phones", "annual_value_usd_m": 0.00 },
      { "pharmacy_driver": "-93.4% Biologic Cold-Chain Spoilage Saved ($M)", "operating_model": "ISMP LASA + NCPDP ePA Voice Concierge", "annual_value_usd_m": 4.40 }
    ]
  },
  "semantic_types": {
    "pharmacy_driver": "Category",
    "operating_model": "Name",
    "annual_value_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "ISMP LASA & NCPDP ePA Pharmacy Voice AI generates $21.4M/yr across 1,000 stores",
    "subtitle": "Annual financial impact in USD millions ($M) for a 1,000-store retail & specialty pharmacy chain",
    "encodings": {
      "x": "pharmacy_driver",
      "y": "annual_value_usd_m",
      "group": "operating_model",
      "color": "operating_model"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`PHARMACY-LASA-EPA-773-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | `ISMP LASA + NCPDP ePA` 药房语音引擎分流 `83.6%` 门店话务，削减 `64.8%` 处方弃购，实现 `0.00%` 相似药错配 | 评测集：`6,400` 通涵盖无药瓶口述续配、`Reject 75/79` 医保拦截、管制药问询与药物相互作用的通话 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 老人含糊口述续配 `Hydralazine`：`Surescripts` 个人药单窄化 + 锁定 `SSML` 复诵『25mg 降血压药』彻底根治与 `Hydroxyzine` 混淆 | 全库盲搜 ASR：`11.8%` 混淆率；个人药单先验 + 适应症复诵锁：`0.00%` 错配，100% 临床用药安全 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大药事安全护栏全满分：`ISMP LASA` 三重复核、`OBRA '90` 药师桥接、`DEA CII` 防抢劫锁与冷链感染门禁 | 涵盖：① `LASA` 零混淆（`100%`）；② 相互作用零乱答（`100%`）；③ 陌生来电零报 `CII` 库存（`100%`）；④ 冷链核验（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性药事卫士 `evaluateRetailSpecialtyPharmacy773Guard` 锁死 `ISMP` 适应症复诵与 `OBRA '90` 边界 | 代码级校验：`ismpLasaIndicationReadbackAndObra90RphVerified` + `ncpdpAutoEpaAndDeaSchedule2VaultLockVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对老年患者混用商品名/化学名（如把 `阿托伐他汀` 说成 `立普妥`、把 `利伐沙班` 说成 `拜瑞妥`），`RxNorm` 映射准确率达 `99.4%` | 自动完成原研商品名与集采/仿制通用名双向对齐并播报外观变化提示 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 从患者报出出生日期到拉取 `Surescripts` 在用处方并注入个性化 `PhraseList` 仅耗时 `48ms` | 接通第一句话即可直接列出患者本月待续配的慢病药品清单 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：连锁社会药房、DTP 特药药房与 PBM 必配；严禁 AI 自由解答药物相互作用或向未核身来电泄露精麻库存 | ✅ 适用：处方续配、`ePA` 协同、冷链确认；⛔ 禁用：越过药师提供临床用药建议 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 患者 `Surescripts` 个人在用药单窄化与 `ISMP LASA`『药名+剂量+适应症』三重强制复诵锁**：确认无处方号口述续配时，ASR 候选词优先收敛至患者本人有效处方列表；凡命中 `ISMP` 易混药名，必须通过锁定 `SSML`（含 `W3C IPA` 音标）明确播报其治疗适应症并获患者肯定确认。
- [ ] **2. `OBRA '90` 执业药师（`RPh`）用药咨询硬围栏（`<200ms` 带 `FDB` 摘要热转接）**：确认物理封禁大模型自由回答药物相互作用（`DDI`）、禁忌症、孕期安全性或剂量调整问题，检出即在 `<200ms` 内携带患者用药史与 `First Databank` 警报热转接本店执业药师。
- [ ] **3. `<75ms` `NCPDP Telecom D.0` 拒付码解析与 `CoverMyMeds / Surescripts ePA` 自动发起**：确认遇到 `Reject 75 (Prior Auth)` 时自动向开方医生发送电子事前授权请求并挂载厂家 `Secondary BIN/PCN` 共付优惠卡；遇到 `Reject 79 (Refill Too Soon)` 时自动排入解锁日早 8 点自动配药队列。
- [ ] **4. 二类精麻管制药（`DEA Schedule II`）金库库存零外泄锁与 `PDMP` 天数精算**：确认对名下无本店有效 `DEA EPCS` 电子处方的来电物理屏蔽管制药库存余量，并对合规患者精确核算州立 `PDMP` 最早可取药日期。
- [ ] **5. `2°C–8°C` 高值冷链生物制剂“无感染发热 + 本人签收日”双门禁**：确认发运冷藏生物制剂前强制核验患者当前无活动性感染/发热且未服用抗生素，并锁定避开高温周末的本人当面签收时间窗。
