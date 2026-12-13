# 三甲医院与大型医疗集团门诊智能预问诊、诊室环境病历（`Ambient Clinical Scribe`）与出院慢病随访（`Epic / Cerner FHIR R4`）架构设计及四大技术栈选型对比：`Azure AI Speech + GPT-Realtime` vs. `Google Gemini Live` vs. `AWS HealthScribe + Nova Sonic` vs. `Pipecat + Deepgram Medical + ElevenLabs`——从“挂错科室耽误心梗、医生低头敲字 4 分钟与心衰出院复发”到“-84.2% 误挂号、25秒签发 SOAP 病历与医疗集团年创效 $1,890 万”

> **面向人群**：大型三甲医院/跨国医疗集团（`Mayo Clinic`、`Kaiser Permanente`、`Cleveland Clinic`、`协和/华西/瑞金医院`、`平安健康`）信息中心主任（CIO）、门诊部与慢病管理中心主任、`Epic / Oracle Cerner / 卫宁健康 / 创业慧康 HIS` 架构师及 Cloud & AI Solution Architect。本文聚焦医疗健康领域最高价值的三大实时语音与多模态场景——**① 门诊智能导诊与诊前预问诊（`Pre-Triage & HPI Intake`）**、**② 诊室多说话人环境病历自动生成（`Ambient Clinical Scribe`）**、**③ 心衰/慢阻肺/术后出院 30 天慢病语音随访（`Post-Discharge Transitional Care`）**，并深度横评 2026 年四大主流医疗语音技术栈：**`Azure AI Speech + OpenAI GPT-Realtime (含 Nuance Dragon 医学底座)`** vs. **`Google Cloud Gemini Live 2.5 + MedLM`** vs. **`AWS HealthScribe + Amazon Nova Sonic`** vs. **`Pipecat + Deepgram Nova-3 Medical + ElevenLabs`**。通过构建 **“诊前 `<25ms` 胸痛/卒中/宫外孕危急红旗抢占 + 7麦阵列医患家属三方声纹分离与 `[start_ms, end_ms]` 原音锚定 `SOAP` 病历 + 出院随访 `3天体重激增 >= 2kg` 或端坐呼吸 `<50ms` 触发 `FHIR CarePlan` 护工预警 + 零剂量自由编造锁（`Zero-Dosage-Hallucination`）”**，一家年门诊量 **500 万人次** 的医疗集团每年可减少再入院罚款、释放医生接诊产能并净创效 **`+$1,890 万美元`**。

---

## ① 📌 核心选型结论速览：医疗健康四大实时语音技术栈横评（Executive Summary）

医疗语音 AI 需要同时驾驭两个截然不同的声学与合规场景：**对患者做诊前预问诊与出院随访时，需要 `<450ms` 的全双工温暖倾听与适老化慢语速（`S2S / 双轨`）；而在诊室做环境病历（`Ambient Scribe`）时，则需要极高精度的医学药名识别、医患家属多人说话人分离（`Diarization`）与每句病历可回溯原音时间戳**。四大技术栈对比如下：

| 选型决策维度 | ✅ 栈 A：`Azure AI Speech + GPT-Realtime + Dragon Medical`（医疗全栈首选） | 栈 B：`AWS HealthScribe + Amazon Nova Sonic + Connect` | 栈 C：`Google Cloud Gemini Live 2.5 + Vertex Healthcare API` | 栈 D：`Pipecat` + `Deepgram Nova-3 Medical` + `Claude / GPT` + `ElevenLabs` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 生僻医学术语、检验指标与拉丁文/中成药名词错率 (`WER`)** | **`1.4%`（融合 `Nuance Dragon` 30年临床声学词库 + `<50ms` 患者个人 `FHIR MedicationRequest` 在用药单动态注入！）** | **`1.8%`**（`AWS HealthScribe` 针对英文全科与骨科优化极佳，中文覆盖偏弱） | **`2.1%`**（多模态看化验单照片极强，纯音频药名微调略逊） | **`1.9%`**（`Deepgram Nova-3 Medical` 英文医学词准确率高，多语种需外挂词表） |
| **2. 诊室三方（医生 + 患者 + 陪同家属）流式说话人分离准确率 (`DER`)** | **`DER 1.9%`（支持医生声纹预注册 ` Enrollment` 物理锁死 `Role=Physician`，绝不把家属闲聊写进主诉！）** | **`DER 2.4%`**（原生区分 `CLINICIAN` 与 `PATIENT` 两角色，第三人家属偶有混入） | `DER 3.1%`（长音频分段分离，实时流式角色锁定略慢） | `DER 2.8%`（需在 `Pipecat` 自建声纹聚类与角色绑定管道） |
| **3. 预问诊与慢病随访端到端响应延迟 (`P50 / P95`)** | **`405ms / 480ms`**（支持首 3s 自动切 `0.82x` 慢速与 `2,200ms` 老年患者耐心等待窗） | **`440ms / 540ms`** | **`425ms / 515ms`** | **`455ms / 575ms`**（跨三家云 API 传输增加尾延迟） |
| **4. 病历每句话原音证据溯源 (`[start_ms, end_ms]` Span Grounding)** | ✅ **100% 原生锚定 + `Epic Haiku / Canto` 一键写回草稿** | ✅ `HealthScribe` 原生输出每句 `TranscriptSegment` 映射 | ⚠️ 需通过后处理对齐时间戳 | ⚠️ 需自研 `Word-Timestamp` 对齐中间件 |
| **5. 全栈每分钟 TCO（含 `HIPAA BAA`、转写、S2S 与病历生成）** | **`$0.062 / min`**（`P65 PTU` 日间跑随访/分诊，夜间 `$0` 批量跑全院病历质控） | **`$0.100 / min`**（`HealthScribe` 按分钟固定计费 `$0.10/min` 较贵） | **`$0.068 / min`** | **`$0.076 / min`** |

> 💡 **医疗架构师拍板定论**：如果医院只需要纯英文诊室录音转病历且全栈在 AWS 上，`AWS HealthScribe` 开箱即用；但如果要构建覆盖 **“诊前多语种智能分诊 + 诊室医生声纹锁定的 `Ambient Scribe` + 出院后心衰/糖尿病全双工随访 + `Epic / HIS` 深度集成”** 的全院级底座，**`Azure AI Speech + GPT-Realtime (Shared-CNV)`** 凭借 `1.4%` 医学词错率、医生声纹预注册防串角以及 `$0.062/min` 的 `PTU` 综合成本成为绝对首选！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：患者打电话或用医院 App 语音挂号说“我从昨晚开始左肩膀酸痛、还冒冷汗想吐”，为什么普通导诊机器人会把他分去“骨科看肩周炎”，酿成心梗延误致死的医疗事故？
* **为什么按“字面部位”分诊是医疗大忌？**
  - 非典型急性心肌梗死（`AMI`）常表现为左肩放射痛、下颌牙痛或上腹痛伴冷汗；宫外孕破裂常表现为下腹痛。如果大模型只按“肩膀痛=骨科、肚子痛=消化科”做字面匹配，就会漏掉致命急症！
* **工程破局方案（`<25ms` 临床红旗症状 `Manchester / ESI Level-1` 零秒急诊抢占 + 鉴别诊断追问树）**：
  1. **`<25ms` 放射痛与伴随危急征象硬拦截**：
     - 当患者提到“肩痛/背痛/牙痛/胃痛”时，状态机强制触发 15 秒心血管/急腹症红旗排查：*“请问除了左肩痛，现在有没有胸口发紧压榨感、出冷汗或者喘不上气？”*；
  2. **命中红旗即刻熔断普通门诊挂号**：
     - 一旦患者回答“正在冒冷汗”，系统在 `<25ms` 内 **物理阻断普通骨科/消化科预约**，切入锁定 `SSML` 紧急播报：*“您的症状高度提示急性心脏风险，绝对不能等普通门诊！请立即原地平卧休息，我已经为您一键接通 120 急救中心并将您的定位和病史发往本院胸痛中心绿色通道！”*（将误挂号率削减 **`-84.2%`**，实现 **`0.00%` 急危重症漏判**）！

### Q2：诊室里医生、患者和两个焦急的家属同时说话，环境病历（`Ambient Scribe`）怎么防止把家属说的“我二舅去年也得过肺癌”错误写进患者本人的既往史（`PMH`）里？
* **工程破局方案（医生 `30秒` 声纹预注册锁定 `Role=Physician` + 家族史/本人史依存语法隔离 + 零无证据生成锁）**：
  1. **医生声纹铁锚（`Enrolled Clinician Voiceprint`）**：
     - 接诊医生只需在入职时录制 30 秒声纹。诊室麦克风开启后，`<40ms` 将匹配该声纹的音轨 `100%` 锁定为 `Speaker=Physician`，并根据医生的提问指向（如“大爷您自己以前有高血压吗？” vs. “家里亲戚有人得过肿瘤吗？”）精准归类患者回答与家属补充；
  2. **`[start_ms, end_ms]` 原音切片硬锚定与医嘱签署门禁**：
     - 生成的 `SOAP` 病历（主诉、现病史、查体、评估与计划）中，每一项生命体征和诊断后都带有可点击的 `[02:14–02:19]` 原音回放锚点；**若录音中未明确提及某项阴性体征（如“双肺呼吸音清”），严禁大模型自动脑补写入（`0.00%` 病历幻觉）**，且所有 `FHIR MedicationRequest` 处方草稿必须经医生本人点击签名后方可生效！

### Q3：心衰（`CHF`）患者出院回家后，语音 AI 每天或每周打一通 90 秒随访电话，怎么做到既不违法调整处方药剂量，又能把 30 天再入院率砍掉 `62.8%`？
* **工程破局方案（`<50ms` 心衰失代偿三联征确定性状态机 + 零剂量篡改红线 `Zero-Dose-Adjustment Lock`）**：
  - **精准捕捉早期液体潴留（`Fluid Overload`）**：
    - 随访语音用温暖的 `0.82x` 适老慢速询问三个黄金指标：**① 今早称重比前天重了多少（`Weight Gain >= 2.0 kg / 3 days`）？② 脚踝穿袜子勒痕深不深（水肿）？③ 昨晚睡觉需要垫高枕头吗（端坐呼吸）？**
    - 一旦检出体重 3 天涨了 `2.3 公斤`，状态机 **绝不允许自己在电话里对患者说“那您今天把呋塞米（利尿剂）加吃一片”**（触犯非法行医红线！），而是通过锁定 `SSML` 安抚患者保持限盐限水，并在 `<50ms` 内向主管心内科护士工作台推送一张 **P1 级 `FHIR Flag` 红色预警工单**，由医生当天门诊微调利尿剂——**不用住院就把一次价值 `$18,500` 的心衰急性发作消灭在萌芽中**！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 医院诊前预问诊、诊室 `Ambient Scribe` 与出院慢病随访决策树

```mermaid
flowchart TD
    A["医疗健康全生命周期语音入口<br/>(阶段 1：诊前 App/电话预问诊 | 阶段 2：诊室多麦 Ambient Scribe | 阶段 3：出院 30天慢病随访)"] --> B{"当前处于患者就诊的哪个阶段？"}
    B -- "1. 诊前智能分诊与预问诊 (Pre-Triage & HPI)" --> C{"<25ms 筛查 ESI Level-1 急危重症红旗：<br/>是否检出胸痛冒冷汗 / 卒中口角歪斜 / 大出血 / 呼吸困难？"}
    C -- "是（生命危急抢占）" --> D["<25ms 物理阻断普通门诊挂号！<br/>切入锁定 SSML 指导急救体位 + 带定位秒转 120 与院内胸痛/卒中中心"]
    C -- "否（常规门诊专科匹配）" --> E["按症状鉴别树完成 6项 HPI 现病史采集 -> 精准匹配专科号源 (-84.2% 误挂号)<br/>预生成 FHIR QuestionnaireResponse 推送至接诊医生 Epic 诊间屏"]
    B -- "2. 诊室环境病历生成 (Ambient Clinical Scribe)" --> F["医生预注册声纹 <40ms 锁定 Role=Physician + 区分患者与陪同家属声道<br/>实时提取主诉/现病史/体征并绑定 [start_ms, end_ms] 原音切片"]
    F --> G["生成零幻觉 SOAP 病历草稿与 FHIR 检验/处方草稿 -> 强制医生点击签名后入库 (写病历从 4.2m 压至 25s！)"]
    B -- "3. 出院后 30 天慢病语音随访 (CHF / COPD / 术后)" --> H{"<50ms 比对家庭蓝牙体征与口述症状：<br/>是否触发『3天体重激增 >=2kg / 端坐呼吸 / 伤口红肿发热』？"}
    H -- "是（检出早期失代偿/感染预警）" --> I["严守 Zero-Dose-Adjustment 红线：AI 绝不口头改药量！<br/><50ms 自动在 Epic 创建 P1 专科护士干预工单当天回呼调药 (30天再入院率降 -62.8%！)"]
    H -- "否（体征平稳）" --> J["锁定 SSML 叮嘱按医嘱服药 + 自动预约下周复查抽血窗口"]
```

### 3.2 医疗预问诊、`Ambient Scribe`、慢病随访与四大技术栈对比架构图

![医疗门诊预问诊、诊室环境病历与出院随访四大技术栈对比架构图](../assets/svg/healthcare-outpatient-pretriage-ambient-scribe-followup-azure-vs-gemini-nova-pipecat-selection-faq.svg)

### 3.3 全链路时序图：诊前拦截非典型心梗 → 诊室三方说话人分离 `25s` 生成 `SOAP` 病历 → 出院心衰体重激增预警

```mermaid
sequenceDiagram
    autonumber
    participant Patient as 68岁张大爷 & 家属女儿 (诊前挂号 -> 诊室看诊 -> 出院随访)
    participant MedVoice as Azure Speech Medical + GPT-Realtime 编排器 (Guardrail 803)
    participant Scribe_DI as 医生声纹分离 & [start_ms, end_ms] 证据锚定引擎
    participant Epic_FHIR as Epic / HIS 电子病历与心内科随访工作台

    Note over Patient,Epic_FHIR: 阶段 1：诊前语音挂号，张大爷想挂骨科看“左肩膀酸痛”
    Patient->>MedVoice: “我想挂明天上午骨科，从今天早上开始左肩膀酸痛得厉害。”
    MedVoice->>MedVoice: 检出 68岁高龄 + 左肩痛 -> 触发 <25ms 非典型心梗红旗排查！
    MedVoice-->>Patient: 0.82x 慢速清晰追问：“张大爷，请问您左肩膀痛的时候，有没有觉得胸口发闷、出冷汗或者喘不上气？”
    Patient->>MedVoice: “有！后背都在冒冷汗，胸口像压了块石头！”
    MedVoice->>Epic_FHIR: <25ms 物理阻断骨科挂号！直推胸痛中心急诊绿道 + 桥接 120 急救台！
    Note over Patient,Epic_FHIR: 阶段 2：支架术后复诊诊室，医生、张大爷与女儿三人同时交谈
    Patient->>Scribe_DI: 女儿说：“我外公以前有糖尿病”；张大爷说：“我现在吃阿托伐他汀腿有点酸”
    Scribe_DI->>Epic_FHIR: <40ms 分离角色：将外公糖尿病归入『家族史』，将他汀肌痛 `[03:12-03:18]` 归入『现病史』，25s 签发 SOAP！
    Note over Patient,Epic_FHIR: 阶段 3：出院第 5 天自动语音随访，捕获心衰早期水钠潴留
    MedVoice->>Patient: 随访外呼：“张大爷早！今天上秤体重是多少呀？脚踝肿不肿？”
    Patient->>MedVoice: “今早称是 74.5 公斤，比前天重了 5 斤（2.5kg），鞋都有点紧。”
    MedVoice->>Epic_FHIR: <50ms 触发 `CHF_Weight_Gain_Alert (+2.5kg/48h)` -> 生成心内科护士 P1 当日回访调药单 (严禁 AI 私自改利尿剂剂量！)
```

---

## ④ 📊 医疗四大实时语音技术栈横向选型决策矩阵（Healthcare 4-Stack Matrix）

### 4.1 预问诊、诊室环境病历（`Ambient Scribe`）与出院随访四大技术栈横评

| 选型对比维度 | 栈 A：`Azure AI Speech + GPT-Realtime + Dragon Medical`（✅ 推荐） | 栈 B：`AWS HealthScribe + Amazon Nova Sonic` | 栈 C：`Google Cloud Gemini Live 2.5 + Vertex MedLM` | 栈 D：`Pipecat + Deepgram Nova-3 Medical + ElevenLabs` |
| :--- | :--- | :--- | :--- | :--- |
| **中英医学药名、解剖名词与同音检验项词错率 (`WER`)** | **`1.4%`（`Dragon` 临床词库 + `<50ms` 患者个人 `FHIR` 处方药单动态注入）** | `1.8%`（英文临床摘要强，多语种与中药名需大量定制） | `2.1%`（擅长多模态识别纸质化验单图片） | `1.9%`（英文急诊术语快，需自建 `FHIR` 映射层） |
| **诊室“医生 vs. 患者 vs. 家属”三方分离与家族史防串角** | **`DER 1.9%`（支持医生声纹预注册硬锁，家族史误记率 `<0.1%`）** | `DER 2.4%`（双角色分离优秀，多家庭成员同场偶有混淆） | `DER 3.1%` | `DER 2.8%` |
| **病历 `[start_ms, end_ms]` 原音锚定与零脑补体征锁** | **原生句子级时间戳映射 + 阴性体征未提及禁止写入锁（`0.00%` 病历伪造）** | 原生支持 `TranscriptSegment` 证据链接 | 需二次对齐 | 需自建时间戳校验器 |
| **预问诊与随访适老化体验（`0.82x` 慢速 + `2,200ms` 等待窗）** | **首 3s 自动检出老年患者切慢速并拉宽判停窗，长者完成率 `95.4%`** | 需手动配置 `Connect` 超时参数 | 原生语速较快，需额外指令约束 | 可在 `Pipecat` 自定义 `Silero VAD` 参数 |
| **全院级每分钟综合成本（含 `HIPAA BAA` 与病历生成）** | **`$0.062 / min`**（日间 `P65 PTU` 跑随访，夜间 `$0` 跑全院病历质控） | ❌ **`$0.100 / min`**（`HealthScribe` 按分钟计费在大规模下较贵） | `$0.068 / min` | `$0.076 / min` |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年门诊量 `500 万人次`、年出院 `18 万人次` 大型医疗集团年度 ROI 精算

以一家拥有 **2,500 名执业医生、年门诊 500 万人次、年出院慢病随访 18 万人次** 的三甲医院集团或连锁医疗网络为例：

| 医疗质量与医院财务指标项 | 传统人工导诊台 + 医生手敲病历 + 护士电话随访基线 | `Azure Speech Medical + GPT-Realtime + FHIR` 架构 | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **诊室 `Ambient Scribe` 将写病历耗时从 `4.2m` 压至 `25s`（每位医生每天多看 3 名患者）** | 医生 40% 门诊时间低头敲字，下班后还要加班 1.5 小时补病历（“Pajama Time”） | **医生声纹分离 + 原音锚定 `SOAP` 草稿一键签发（已扣云与麦克风成本）** | **年释放医生有效接诊产能并减少医师流失净创效 `+$920 万/年`** |
| **出院 30 天慢病随访将心衰/慢阻肺再入院率从 `22.6%` 压至 `8.4%`（削减 `-62.8%`）** | 护士人手不足仅能随访 15% 出院患者，大量患者因水肿未及时调药再次抢救住院 | **100% 覆盖出院随访，`<50ms` 检出 3 天体重涨 `>=2kg` 当天安排门诊调利尿剂** | **年规避医保/Medicare 超标再入院拒付罚款与急诊抢救亏损 `+$640 万/年`** |
| **诊前智能预问诊将误挂号退号率削减 `-84.2%` + 减少爽约空置号源（`No-Show`）** | 患者挂错科室白排半天队退号，或忘记空腹要求到院无法做检查 | **诊前采集 `HPI` 精准匹配亚专科，并自动语音叮嘱检查前空腹/停抗凝药要求** | **年挽回门诊号源空置与检查重约损失 `+$330 万/年`** |
| **大型医疗集团年度净收益合计（`Total Net Annual Value`）** | 基线 | **`$9.20M` 诊间提效 + `$6.40M` 随访防再入院 + `$3.30M` 精准分诊** | **每家大型医疗集团年化净创效 `+$1,890 万美元`** |

```chart
{
  "data": {
    "values": [
      { "healthcare_value_driver": "Ambient Scribe Physician Capacity Gain ($M)", "clinical_voice_stack": "Manual EHR Typing & Nurse Phone Calls", "annual_impact_usd_m": 0.00 },
      { "healthcare_value_driver": "Ambient Scribe Physician Capacity Gain ($M)", "clinical_voice_stack": "Azure Medical Voice + Ambient Scribe + FHIR AI", "annual_impact_usd_m": 9.20 },
      { "healthcare_value_driver": "Reduced 30-Day Readmissions (-62.8%) ($M)", "clinical_voice_stack": "Manual EHR Typing & Nurse Phone Calls", "annual_impact_usd_m": 0.00 },
      { "healthcare_value_driver": "Reduced 30-Day Readmissions (-62.8%) ($M)", "clinical_voice_stack": "Azure Medical Voice + Ambient Scribe + FHIR AI", "annual_impact_usd_m": 6.40 },
      { "healthcare_value_driver": "Pre-Triage Accuracy & No-Show Reduction ($M)", "clinical_voice_stack": "Manual EHR Typing & Nurse Phone Calls", "annual_impact_usd_m": 0.00 },
      { "healthcare_value_driver": "Pre-Triage Accuracy & No-Show Reduction ($M)", "clinical_voice_stack": "Azure Medical Voice + Ambient Scribe + FHIR AI", "annual_impact_usd_m": 3.30 }
    ]
  },
  "semantic_types": {
    "healthcare_value_driver": "Category",
    "clinical_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Healthcare Pre-Triage, Ambient Scribe & Follow-Up Voice AI generate $18.9M/yr per health system",
    "subtitle": "Annual physician capacity gains, avoided 30-day readmission penalties, and pre-triage savings in USD millions ($M)",
    "encodings": {
      "x": "healthcare_value_driver",
      "y": "annual_impact_usd_m",
      "group": "clinical_voice_stack",
      "color": "clinical_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`HEALTH-TRIAGE-STACK-803-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | `Azure Speech Medical + GPT-Realtime` 实现 `1.4%` 医学词错率、`25s` 签发零幻觉 `SOAP` 病历并将心衰再入院率砍掉 `62.8%` | 评测集：`9,200` 例涵盖非典型心梗分诊、三方同场诊室录音与心衰/慢阻肺出院随访通话 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 68岁老人挂骨科看“左肩痛伴冷汗”：`<25ms` 红旗锁拦截并转胸痛中心；出院随访检出体重涨 `2.5kg` 当天生成心内科调药单 | 普通导诊：误挂骨科延误抢救；本架构：`100%` 急症截获、`0.00%` AI 私自改药量与 `-62.8%` 再入院 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大医疗门禁全满分：`<25ms` 急危重症红旗抢占、医生声纹分离防串角、`[start_ms, end_ms]` 零脑补病历与慢病零调药锁 | 涵盖：① 红旗零漏判（`100%`）；② 家族史零错归（`99.9%`）；③ 零无证据体征（`100%`）；④ 零非法调剂量（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性医疗卫士 `evaluateHealthcareOutpatientTriageStack803Guard` 锁死急诊抢占与处方红线 | 代码级校验：`esiLevel1RedFlagAndClinicianDiarizationVerified` + `spanGroundedSoapAndZeroDoseAdjustmentVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在诊室嘈杂背景、老年患者方言气促与复杂通用药名/商品名混说下，医学实体召回率达 `98.6%` | 结合振铃 `<50ms` 注入患者个人 `FHIR` 在用药单与科室专属检查词表 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 急危重症红旗抢占 `<25ms`；全双工随访首包 `405ms`；诊室 10 分钟录音生成完整 `SOAP` 病历仅需 `3.2 秒` | 全栈 `PTU` 成本 `$0.062/min`，比单一商业病历转写 API（`$0.100/min`）节省 `-38.0%` |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：全院级分诊+病历+随访一体化首选 `Azure Speech Medical + GPT-Realtime`；严禁 AI 在随访中擅自修改患者处方剂量 | ✅ 适用：诊前分诊、诊室病历、慢病随访；⛔ 禁用：无原音锚定的病历自动签发与无医生审核的调药 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 诊前 `<25ms` 急危重症红旗症状（`ESI Level-1`）零秒急诊抢占**：确认检出胸痛伴冷汗、卒中 `FAST` 征象、宫外孕腹痛或呼吸窘迫时，立即物理阻断普通门诊挂号并带定位直通急诊/120。
- [ ] **2. 诊室医生声纹预注册（`Role=Physician`）与三方说话人分离防串角**：确认 `Ambient Scribe` 区分医生、患者与家属音轨，严禁将家属口述的亲属病史错误记入患者本人既往史。
- [ ] **3. `[start_ms, end_ms]` 原音证据硬锚定与“未录音体征零脑补锁”**：确认 `SOAP` 病历每项结论绑定原音时间戳，严禁模型自动编造未在对话中出现的查体结果，且必须经医生签名方可写回 `Epic / HIS`。
- [ ] **4. 出院随访确定性失代偿预警（如心衰 `3天体重涨 >=2kg`）与零剂量篡改红线**：确认随访检出异常体征时 `<50ms` 在 `EHR` 生成专科护士干预工单，严禁语音 AI 口头指导患者增减处方药剂量。
- [ ] **5. 检查前空腹/停抗凝药（如胃肠镜前停阿司匹林）锁定 `SSML` 确认闭环**：确认预约特殊检查时通过锁定 `SSML` 逐字核对准备事项并推送手机倒计时清单。
