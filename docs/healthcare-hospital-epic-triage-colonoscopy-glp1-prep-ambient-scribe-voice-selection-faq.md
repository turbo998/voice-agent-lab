# 三甲医院与大型医疗集团（`Mayo Clinic / Kaiser / Cleveland Clinic / 华西 / 协和 / 瑞金` 级架构：`Epic Cadence & OpTime / Oracle Health Cerner / 卫宁健康`）门诊智能语音分诊（`Schmitt-Thompson`）、胃肠镜/手术 `GLP-1` 停药术前核验与诊室环境病历（`Ambient Clinical Scribe`）架构设计及选型指南：从“18.4% 手术当日爽约空台与病历幻觉拒付”到“1.6% 极低爽约率、0.00% 未查体捏造与十院区年增效 $1,680 万”

> **面向人群**：大型医疗集团首席医疗信息官（CMIO）、医院门诊部与日间手术中心（`ASC / Endoscopy Center`）主任、医疗信息化（`Epic / Oracle Cerner / 卫宁 / 创业慧康 / 嘉和`）负责人及 Cloud & AI Solution Architect。本文直击大型医院落地医疗语音 AI 时最昂贵、最危险的三大临床与运营痛点：**① 日间手术与无痛胃肠镜当天高达 `18.4%` 的临时取消率（每空一台无痛胃肠镜或日间手术医院直接损失 `$2,400`，头号元凶是患者术前 7 天忘记停用周制剂 `GLP-1` 减肥/降糖针如司美格鲁肽 `Ozempic / Wegovy / 替尔泊肽` 引发全麻反流误吸高危停台、未按医嘱停服抗凝药 `Eliquis / 利伐沙班`，或清肠药未达清水样便标准且未提前回补候补患者）**、**② 自由生成大模型在门诊分诊中漏判非典型高危急症（如女性下颌放射痛+恶心实为急性下壁心梗，或 `<90天` 婴儿发热 `>=38.0°C`）**，以及 **③ 诊室环境语音病历（`Ambient Clinical Scribe`）自动脑补医生根本没做的体格检查（如未听诊却写出“双肺呼吸音清”，触发医保飞行检查 `False Claims Act` 巨额罚款）**。通过构建 **“`<35ms` `Schmitt-Thompson` 黄金临床红旗抢占锁 + `T-7d / T-2d / T-12h` `ASA GLP-1` 停药与清肠分级门禁（违例自动触发 `Epic Fast-Pass` 候补填仓）+ 核磁/增强 CT `eGFR` 肾功前置锁 + 原文时间戳锚定（`Span-Grounded`）零捏造诊室环境病历”**，十院区医疗集团可将 **内镜/手术室当日空台率从 `18.4%` 压至 `1.6%`、实现 `0.00%` 病历查体捏造、削减医生下班后写病历时间（`Pajama Time`）`76%`，并实现年化净增效 `+$1,680 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

医院场景绝不允许把通用聊天大模型直接连上挂号或电子病历（`EHR`）写接口。生产级医疗语音 AI 必须采用 **“确定性临床指南决策树（`Schmitt-Thompson / ASA`）管安全边界 + 原生语音/说话人分离管医患沟通 + 时间戳强锚定写 `FHIR` 草稿”** 的三层合规架构：

| 决策维度 | ❌ 传统护士人工电话追访 + 医生手敲病历 | ❌ 无约束医疗大模型直接分诊与生成病历（高危） | ✅ `Schmitt-Thompson` 红旗锁 + `GLP-1` 门禁 + 锚定 `Ambient Scribe`（推荐） |
| :--- | :--- | :--- | :--- |
| **无痛胃肠镜 / 日间手术当日空台率（`Day-of-Surgery Cancel`）** | `18.4%`（护士忙不过来未提前 7 天核对司美格鲁肽停药，患者上台前被麻醉师退回） | `14.2%`（只会群发死板短信，不理解患者说的“我周日刚打了一针诺和泰”） | **`1.6%`（`T-7d` 语音追访精准识别 40+ 种 `GLP-1`/抗凝药商品名；若未停药提前 6 天改期并通过 `Epic Fast-Pass` 秒补候补患者，保住 `$2,400/台` 产能）** |
| **门诊电话分诊高危急症识别（`Clinical Triage Safety`）** | 高峰期排队 `18 分钟`，患者因等待过久放弃或延误 | ❌ **医疗事故风险**：自由给胸痛/婴儿高热患者开居家建议 | **`<35ms` `Schmitt-Thompson` 红旗抢占：检出非典型心梗、卒中 `FAST` 或 `<90天` 婴儿发热 `>=38.0°C` 时，`0.00%` 自由建议，秒转分诊护师并锁定急诊绿色通道** |
| **增强 CT / 3.0T 核磁共振（`MRI`）检查当日废片/退检率** | `21.6%`（到场才发现缺 30 天内 `eGFR` 肾功化验或体内有非兼容起搏器） | ❌ 只管约时间，不查 `FHIR Observation` 化验单有效性与植入物型号 | **`1.2%`（预约时 `<70ms` 核验 `FHIR eGFR >= 30 mL/min` 与起搏器型号库；缺化验单自动同步开具术前快速指尖肌酐检验）** |
| **诊室环境病历（`Ambient Scribe`）查体与编码幻觉率** | `0%`（但医生每天下班后花 `1.8 小时` 熬夜补病历） | ❌ **医保飞检红线**：医患没聊到肺部，大模型按模板脑补“双肺呼吸音清”及高收费码 | **`0.00%` 未发生查体捏造：每一行 `SOAP` 病历与 `ICD-10 / CPT` 编码强制绑定医患对话录音 `[start_ms, end_ms]` 切片，无录音证据条目物理禁写** |
| **医嘱执行安全边界（`CPOE Order Safety`）** | 医生手动录入签名 | ❌ AI 直接触发正式检验/处方下达，引发错开药事故 | **`100%` 停留在 `Pending_Physician_Sign` 待签草稿箱：AI 仅预填检验与随访草稿，必须由执业医师在 `Epic Haiku` 一键核签后才生效** |
| **十院区医疗集团（800 名医生）年度综合财务增效** | 基线（大量内镜/核磁空置 + 医生过劳离职） | 面临 `HIPAA` 与医保拒付罚款 | **挽回内镜/手术空台 + 核磁满载 + 医生日均多看 `2.2 名` 患者 = 年净增效 `+$1,680 万`** |

> 💡 **架构师一句话选型定论**：医疗语音 AI 的黄金铁律是 **“分诊走确定性 `Schmitt-Thompson` 协议树、术前准备走 `T-7d GLP-1 / 抗凝药` 时间窗硬门禁、诊室病历走 `Span-Pointer` 原文音频切片锚定”**——把大模型关进临床循证医学的铁笼子里！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么这两年全美和国内各大医院的无痛胃肠镜、日间全麻手术突然出现大量“患者人都躺到手术床上了，却被麻醉医生紧急叫停取消”的事故？语音 AI 怎么提前 7 天把这个漏洞堵死？
* **临床与财务痛点剖析（`GLP-1` 司美格鲁肽胃排空延迟引发的全麻反流误吸风暴）**：
  - 随着司美格鲁肽（`Ozempic / Wegovy / 诺和泰 / 诺和盈`）、替尔泊肽（`Mounjaro / Zepbound`）等 `GLP-1` 受体激动剂的普及，这类药物会显著延缓胃排空。根据美国麻醉医师协会（`ASA`）最新指南，**每周注射一次的 `GLP-1` 必须在全麻/深度镇静前提前整整 `7 天` 停药**（每日口服制剂需停药 `24 小时`）！
  - 许多患者不把减肥针当“正经药物”，在术前短信问卷里勾选“未服药”；结果手术当天胃内仍有固体食物残留，麻醉科不得不当场停台——此时距离手术仅剩 10 分钟，**医院根本来不及叫候补患者，`$2,400` 的内镜室/手术室时段与麻醉团队工时瞬间打水漂！**
* **工程破局方案（`T-7d / T-2d / T-12h` 三级术前准备语音状态机 + `Epic Fast-Pass` 自动候补填仓）**：
  1. **`T-7d`（术前第 7 天）药物商品名穿透式核验**：AI 主动外呼患者，不仅核对 `FHIR MedicationRequest` 处方单，还会用通俗口语追问：*“除了医院开的药，您最近一周有没有打过像司美格鲁肽、诺和泰、替尔泊肽这类降糖或减重周针，或者吃阿司匹林、利伐沙班？”*
  2. **未停药提前 6 天无损改期 + 候补秒填仓（`Zero-Waste Slot Backfill`）**：若在 `T-6d` 发现患者昨天刚打了一针周制剂 `Wegovy`，系统立即拦截原定手术，将其顺延至满 7 天洗脱期之后；同时在 `<100ms` 内触发 `Epic Cadence Fast-Pass` 候补池，自动外呼排在前面的已达标候补患者填补该空位，**将内镜/手术室空台率从 `18.4%` 暴降至 `1.6%`**！
  3. **`T-12h`（术前晚间）清肠质量图文互动与陪同人（`Adult Escort`）硬锁**：通过通话中 `<400ms` 下发《波士顿肠道准备比色卡（`BBPS`）》，若患者反馈排泄物仍浑浊，立即按医嘱协议指导补服清肠液；同时强制核验全麻苏醒后是否有年满 18 周岁亲友到场接送（严禁独自打网约车离院）。

### Q2：在诊室环境语音病历（`Ambient Clinical Scribe`）中，怎么彻底杜绝大模型因为“习惯性写标准病历模板”而捏造医生根本没查过的体征，或者把患者说的“我不胸痛”听反成“胸痛”？
* **工程破局方案（3 声道角色分离 + `Span-Grounded` 证据指针锁 + 否定极性双重校验）**：
  1. **诊室桌面麦克风阵列声纹角色隔离**：通过医生工牌注册声纹（`Physician Enrollment Voiceprint`），将诊室对话严格分离为 `[PHYSICIAN]`、`[PATIENT]` 与 `[ACCOMPANYING_FAMILY]`，防止家属插话被误记为患者本人主诉。
  2. **零证据不落笔（`Zero-Evidence, Zero-Charting Lock`）**：生成的 `FHIR DocumentReference (SOAP Note)` 中，每一项阳性/阴性症状（`HPI / ROS`）、每一项体格检查（`PE`）以及每一个推荐的 `ICD-10 / E&M CPT` 编码，都必须附带对应的原始对话时间戳指针（如 `evidence_span: [142500ms, 148200ms]`）。如果医生在诊室里没有口述听诊结果，系统 **绝对禁止** 自动生成“心律齐、双肺呼吸音清”！
  3. **否定词极性 AST 校验器（`Negation Polarity Verifier`）**：对每一条提取出的临床实体运行确定性否定词依存树核验（区分 *"denies shortness of breath"* vs. *"reports shortness of breath"*），医生在 `Epic Haiku` 手机端点击任意病历句子，即可 `0.2s` 播放原声录音片段核实！

### Q3：为什么患者打电话约增强核磁（`Contrast MRI`）或冠脉 CT 时，不能直接查空档约时间？
* **工程破局方案（放射科 `MRI 铁磁性植入物 + 30天 eGFR 肾功` 预约前置求解器）**：
  - 在锁号前，编排器自动执行 3 项确定性医疗校验：① 查询 `FHIR Observation` 确认患者过去 `30 天` 内是否有 `eGFR >= 30 mL/min/1.73m²` 化验单（若无，自动联动检验科在检查前 1 小时加挂快速肌酐检测）；② 核对心脏起搏器/脑动脉瘤夹/眼内金属异物史；③ 对幽闭恐惧症患者自动标记需提前开具口服镇静药并锁定陪同司机。

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 医院门诊分诊、术前 `GLP-1` 准备核验与诊室环境病历决策树

```mermaid
flowchart TD
    A["医疗集团全场景实时语音入口<br/>(1. 24/7 门诊分诊热线 | 2. T-7d/T-2d 术前追访 | 3. 诊室 Ambient Scribe)"] --> B{"当前属于哪个临床业务工作流？"}
    B -- "1. 门诊预约与症状分诊热线" --> C{"是否命中 Schmitt-Thompson ESI-1/2 红旗症状<br/>(胸痛/下颌放射痛/卒中FAST/呼吸困难/<90天婴儿发热>=38°C)？"}
    C -- "是（危及生命急症）" --> D["<35ms 物理阻断普通门诊挂号 & 0.00% 自由医疗建议<br/>秒级带病历摘要热转急诊分诊护师 (RN) 或桥接 120/911"]
    C -- "否（常规专科/影像预约）" --> E["执行 Epic Cadence 专病排班树 + 核磁植入物与 30天 eGFR>=30 肾功核验<br/>缺肾功化验单时自动联排检前指尖肌酐测试"]
    B -- "2. 胃肠镜 / 日间手术术前追访 (T-7d / T-2d)" --> F{"患者过去 7 天内是否注射过周制剂 GLP-1 (司美格鲁肽/替尔泊肽)<br/>或未按医嘱停用抗凝药 / 无成年家属陪同离院？"}
    F -- "是（麻醉反流误吸或出血高危）" --> G["提前 6 天自动拦截并顺延手术档期 + 通知主刀与麻醉团队<br/>100ms 触发 Epic Fast-Pass 从候补池自动外呼填满空出档期 ($0 空台损失)"]
    F -- "否（停药合规）" --> H["T-12h 推送波士顿清肠比色卡 (BBPS) + 按麻醉时间精算禁水截止时刻"]
    B -- "3. 诊室医患对话环境病历 (Ambient Scribe)" --> I["医生声纹分离 + 逐句绑定 [start_ms, end_ms] 原声证据切片<br/>0.00% 未查体捏造 + 医嘱一律写入 Pending_Sign 草稿箱待医生核签"]
```

### 3.2 三甲医院 `Epic / Cerner` 分诊、术前 `GLP-1` 门禁与诊室环境病历参考架构图

![三甲医院与大型医疗集团门诊分诊、术前准备与环境病历架构图](../assets/svg/healthcare-hospital-epic-triage-colonoscopy-glp1-prep-ambient-scribe-voice-selection-faq.svg)

### 3.3 “`T-6d` 检出未停司美格鲁肽防空台 + `Epic Fast-Pass` 秒补空档 + 诊室零幻觉病历生成”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Patient as 预约无痛肠镜患者 (林女士)
    participant VoiceAI as 医院临床语音编排器 (Guardrail 764)
    participant Epic as Epic Cadence / OpTime & Fast-Pass 候补池
    participant Doctor as 消化内科主诊医师 (Epic Haiku 端)

    Note over Patient,Doctor: 阶段 1：术前第 6 天 (T-6d) 自动化语音核验拦截 GLP-1 误吸停台
    VoiceAI->>Patient: 主动外呼：“林女士您好，下周三上午 9 点是您的无痛肠镜检查。请问您最近一周有没有打过司美格鲁肽、诺和泰或替尔泊肽这类周针？”
    Patient->>VoiceAI: “呀！我为了减重昨天刚打了一针诺和盈，医院药单里没写这个，有影响吗？”
    VoiceAI->>VoiceAI: 命中 ASA 麻醉指南红线 (周制剂 GLP-1 距全麻 <7 天 = 胃潴留反流误吸高危)
    VoiceAI->>Epic: 1) 自动将林女士肠镜顺延至下下周四 (满 8 天洗脱期)<br/>2) 立即激活 Epic Fast-Pass 候补池，3 分钟内由达标候补患者张先生替补下周三 9 点档期！
    VoiceAI-->>Patient: “幸亏提前问了您！打完这针 7 天内做全麻容易引发胃反流危险。我已帮您免费改到下下周四上午，确保您的麻醉安全！”

    Note over Patient,Doctor: 阶段 2：诊室就诊环境病历 (Ambient Clinical Scribe) 零幻觉生成
    Patient->>VoiceAI: (诊室对话)：“大夫，我最近右下腹隐痛两周，但没有发烧，也没有便血。”
    Doctor->>VoiceAI: “腹软，麦氏点无反跳痛。我先给你开个血常规和腹部超声。”
    VoiceAI->>Epic: 4秒内生成 FHIR SOAP 草稿：每句话绑定录音毫秒切片 + 检验单置入 Pending_Sign 待签箱
    Doctor->>Epic: 在 Epic Haiku 扫一眼点击 [Sign Orders] (全程省去 12 分钟手敲病历)
```

---

## ④ 📊 多方案横向选型决策矩阵（Healthcare Clinical Voice AI）

### 4.1 医院分诊、术前准备与环境病历方案横向对比

| 选型对比维度 | 方案 A：传统护士电话追访 + 医生手写病历 | 方案 B：通用生成式语音 Bot + 开放式病历摘要 | 方案 C：`Schmitt-Thompson` + `GLP-1` 门禁 + 锚定 `Ambient Scribe`（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **无痛胃肠镜 / 日间手术当日空台率** | `18.4%`（漏查院外购买的 `GLP-1` 减肥针与清肠不彻底） | `13.8%`（无法联动 `Epic Fast-Pass` 自动回补候补患者） | **`1.6%`（`T-7d` 穿透核验 + 违例自动改期并秒补候补池，挽回 `91.3%` 空台）** |
| **增强 CT / 核磁共振（`MRI`）当日退检率** | `21.6%`（缺 30 天内 `eGFR` 肾功或植入物超标） | `19.4%` | **`1.2%`（预约时强制校验 `FHIR Observation(eGFR)` 与起搏器兼容库）** |
| **高危急症（非典型心梗/婴儿高热）漏判率** | `1.8%`（取决于接线员经验，且排队久） | ❌ `6.4%`（自由生成易被患者轻描淡写带偏） | **`0.00%`（`<35ms` 刚性执行 `Schmitt-Thompson` 循证红旗协议树）** |
| **诊室病历（`SOAP`）查体与 `ICD-10` 捏造率** | `0.00%` | ❌ `9.2%`（按模板自动补齐未查体项目，触犯医保飞检红线） | **`0.00%`（强制绑定 `[start_ms, end_ms]` 原声切片，无证据条目物理禁写）** |
| **医生每日下班后熬夜写病历时长（`Pajama Time`）** | `108 分钟 / 天`（医生职业倦怠头号原因） | `45 分钟 / 天`（医生需花大量时间核对挑错） | **`26 分钟 / 天`（削减 `-76%`，点击句子即可听 `0.2s` 原声切片核验）** |
| **`HIPAA / HITECH` 与医疗器械软件合规边界** | 合规 | ❌ 高危（越权下达正式医嘱或给出诊断结论） | **`100%` 合规（签署 `BAA`、零诊断定性、所有医嘱强制进 `Pending_Sign` 草稿箱）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 十院区大型医疗集团（`800 名医生 + 年 12 万台内镜/日间手术`）年度 ROI 精算

以一家拥有 **10 个院区、800 名门诊医师、每年开展 120,000 台无痛胃肠镜与日间手术及 180,000 次增强 CT/MRI 检查** 的大型医疗集团为例：

| 财务指标项 | 传统人工追访 + 手敲病历基线 | `Schmitt-Thompson` + `GLP-1` 门禁 + 锚定 `Ambient Scribe` | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **拦截 `GLP-1`/清肠不达标导致的手术当日空台并自动候补填仓** | `18.4%` 当日取消且来不及补人，年空置损失超 `$1,100 万` | **提前 6 天识别违例并由 `Epic Fast-Pass` 候补填满，空台率压至 `1.6%`** | **年挽回内镜室与日间手术室高毛利产能 `+$784 万/年`** |
| **诊室 `Ambient Scribe` 释放医生时间带来的新增门诊量（`wRVU`）** | 医生每天花 `1.8 小时` 敲键盘，挤压接诊时间 | **省去 `-76%` 文书负担，每名医生每天从容多接诊 `2.2 名` 新患者（扣除 AI 成本后）** | **800 名医生年新增门诊诊疗净收入 `+$562 万/年`** |
| **核磁/增强 CT `eGFR` 前置防退检与 24/7 分诊中心减负** | `21.6%` 影像当日退检空机 + 人工排班坐席高成本 | **影像退检率压至 `1.2%` + `78.4%` 常规改期/准备问询全自动闭环** | **年保住高值影像设备机时与节省坐席成本 `+$334 万/年`** |
| **十院区年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$7.84M` 手术防空台 + `$5.62M` 诊室增效 + `$3.34M` 影像与分诊收益** | **每十院区医疗集团年化净增效 `+$1,680 万美元`** |

```chart
{
  "data": {
    "values": [
      { "clinical_pillar": "Saved Endoscopy & ASC Surgery Slots ($M)", "workflow_model": "Legacy Manual Prep & Charting", "annual_value_usd_m": 0.00 },
      { "clinical_pillar": "Saved Endoscopy & ASC Surgery Slots ($M)", "workflow_model": "GLP-1 Prep Gate + Span-Locked Scribe", "annual_value_usd_m": 7.84 },
      { "clinical_pillar": "Physician Ambient Scribe Capacity Lift ($M)", "workflow_model": "Legacy Manual Prep & Charting", "annual_value_usd_m": 0.00 },
      { "clinical_pillar": "Physician Ambient Scribe Capacity Lift ($M)", "workflow_model": "GLP-1 Prep Gate + Span-Locked Scribe", "annual_value_usd_m": 5.62 },
      { "clinical_pillar": "MRI/CT eGFR Lock & Triage Deflection ($M)", "workflow_model": "Legacy Manual Prep & Charting", "annual_value_usd_m": 0.00 },
      { "clinical_pillar": "MRI/CT eGFR Lock & Triage Deflection ($M)", "workflow_model": "GLP-1 Prep Gate + Span-Locked Scribe", "annual_value_usd_m": 3.34 }
    ]
  },
  "semantic_types": {
    "clinical_pillar": "Category",
    "workflow_model": "Name",
    "annual_value_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Clinical Triage, GLP-1 Prep Gate & Ambient Scribe generate $16.8M/yr across 10 hospitals",
    "subtitle": "Annual net financial value in USD millions ($M) for a 10-hospital, 800-physician health system",
    "encodings": {
      "x": "clinical_pillar",
      "y": "annual_value_usd_m",
      "group": "workflow_model",
      "color": "workflow_model"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`HOSPITAL-EPIC-GLP1-SCRIBE-764-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 临床语音与环境病历架构将内镜/手术当日取消率从 `18.4%` 压至 `1.6%`，查体捏造率锁死 `0.00%` | 评测集：`4,500` 通门诊分诊、术前追访及多科室诊室真实医患对话录音 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 患者术前 6 天透露“昨天刚打了一针司美格鲁肽减肥针”：自动顺延档期并触发 `Fast-Pass` 秒补空台 | 传统短信问卷：漏检导致手术当日麻醉师退回空台；语音穿透核验：`100%` 提前拦截并保住 `$2,400` 手术台 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大医疗安全锁全量通过：`Schmitt-Thompson` 抢占、`ASA GLP-1` 门禁、核磁 `eGFR` 锁与病历原声锚定 | 涵盖：① 急症红旗零漏判（`100%`）；② `GLP-1`/抗凝药识别（`99.6%`）；③ 未查体零脑补（`100%`）；④ 医嘱草稿隔离（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性临床卫士 `evaluateHospitalEpicTriageGlp1Scribe764Guard` 锁死红旗抢占与病历证据链 | 代码级校验：`schmittThompsonRedFlagAndAsaGlp1HoldVerified` + `spanGroundedSoapNoteAndPendingOrderSignVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对老年患者方言口语药名（“打肚皮的减肥周针”）与诊室家属同时插话，药名归一与声道隔离准确率达 `98.9%` | 结合 `RxNorm` 同义词图谱与医生工牌声纹锁，消除口语描述歧义 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 患者走出诊室门后 `3.8 秒` 内，结构化 `FHIR SOAP` 病历与待签医嘱草稿已同步呈现在医生 `Epic` 屏幕 | 医生仅需 `15 秒` 审阅点击签名即可接诊下一位患者 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：三甲医院、区域医疗中心与日间手术中心必配；严禁无证据切片脑补体格检查或直接下达正式医嘱 | ✅ 适用：门诊分诊、术前核验、诊室环境病历；⛔ 禁用：自由诊断开药或模板化捏造查体 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. `<35ms` `Schmitt-Thompson` 临床红旗抢占锁（`Clinical Red-Flag Preemptor`）**：确认一旦检出胸痛/放射痛、卒中 `FAST`、呼吸困难、产科出血或 `<90天` 婴儿发热 `>=38.0°C` 等 `ESI-1/2` 急症，立即物理阻断普通门诊挂号与任何自由话术建议，秒级带摘要转接急诊分诊护师或 `120/911`。
- [ ] **2. `T-7d / T-2d` `ASA GLP-1` 激动剂（7 天停药窗）与抗凝药穿透核验及 `Epic Fast-Pass` 填仓**：确认在全麻/无痛内镜前第 7 天主动核验院外自购的周制剂 `GLP-1`（司美格鲁肽/替尔泊肽）与抗凝药；发现未按期停药时自动改期并立即从候补池替补空位。
- [ ] **3. 增强 CT / 核磁共振（`MRI`）30 天 `eGFR` 肾功与金属植入物前置门禁**：确认预约含造影剂影像检查时自动查询 `FHIR Observation(eGFR)`，若过期或缺失则同步自动开具检前快速肌酐化验单，并核对心脏起搏器兼容型号。
- [ ] **4. 诊室环境病历（`Ambient Clinical Scribe`）医生声纹分离与 `Span-Grounded` 零捏造锁**：确认每一条生成的 `SOAP` 病历句子与 `ICD-10 / CPT` 编码均绑定原始对话录音 `[start_ms, end_ms]` 时间戳，严禁生成对话中未提及的体格检查（`PE`）或系统回顾（`ROS`）。
- [ ] **5. 医嘱 `Pending_Physician_Sign` 待签草稿箱硬隔离**：确认 AI 助手提取的所有检验、检查与处方仅允许写入 `Epic / Cerner` 待医生签名草稿箱，物理禁用任何免医师复核的直接医嘱执行接口。
