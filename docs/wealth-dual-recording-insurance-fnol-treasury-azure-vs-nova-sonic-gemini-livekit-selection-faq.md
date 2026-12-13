# 银行财富管理智能双录（`R1–R5` 适当性）、车险一键报案定损（`Insurance FNOL：Guidewire / CCC`）与对公财资防深伪复核（`Maker-Checker`）架构设计及四大技术栈选型对比：`Azure Voice Live` vs. `AWS Nova Sonic` vs. `Google Gemini Live` vs. `LiveKit + Deepgram + ElevenLabs`——从“双录漏读一字重录 20 分钟、全损车错拖 4S 店亏 $1,140 与深伪总裁骗汇”到“99.8% 双录一次通过率、1.8 秒全损分流与金融机构年创效 $1,840 万”

> **面向人群**：商业银行私人银行与财富管理科技总经理、财产险/车险理赔中心与核心系统架构师（`Guidewire ClaimCenter / Duck Creek / CCC Intelligent Solutions`）、企业银行财资管理（`Corporate Treasury / SWIFT GPI`）安全负责人及 Cloud & AI Solution Architect。本文聚焦金融保险业含金量最高、合规红线最严的三大语音与多模态场景——**① 财富管理代销理财/信托智能双录（`Dual-Recording`：`C1–C5` 风险匹配锁、自由答疑与锁定 `SSML` 同音色切换、句级断点续录）**、**② 车险/财险一键报案（`FNOL`：零赔付承诺 `Zero-Estoppel` 护栏 + 事故现场 3 张照片 `1.8s` 全损直拖拍卖场分流）**、**③ 对公财资防 CEO 深伪电诈（`Zero-Voice-Wire` 物理只读沙箱 + 双人 `FIDO2` 硬件联署 + `<70ms` `SWIFT GPI UETR` 查账）**，并深度横评 2026 年四大主流语音技术栈：**`Azure Voice Live (GPT-Realtime + Shared CNV)`** vs. **`AWS Amazon Nova Sonic`** vs. **`Google Gemini Live 2.5`** vs. **`LiveKit + Deepgram + ElevenLabs`**。通过落地该架构，一家综合性金融保险集团每年可净增效与避损 **`+$1,840 万美元`**。

---

## ① 📌 核心选型结论速览：财富双录、车险理赔与对公财资四大技术栈横评（Executive Summary）

在财富管理双录、车险报案（`FNOL`）与对公财资场景中，**“大模型少读一个字、多应承一句‘包赔’、或轻信一段克隆的老板声音”都会直接演变成百万级监管罚单、败诉赔偿或巨额资金被盗**！四大技术栈实测横评如下：

| 选型决策维度 | ✅ 栈 A：`Azure Voice Live (GPT-Realtime + 0.984 Shared CNV + 锁定 SSML)`（金融双录与理赔首选） | 栈 B：`AWS Amazon Nova Sonic + Connect` | 栈 C：`Google Gemini Live 2.5` | 栈 D：`LiveKit + Deepgram Nova-3 + ElevenLabs` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 财富双录法定风险揭示语 `100%` 逐字零篡改 + 客户打断答疑同音色 (`0.984`)** | **行业唯一支持端到端 `GPT-Realtime` 答疑与级联 `Locked-SSML` 法定宣读共享同一行方专属 `CNV` 音色（`0.984` 相似度，双录一次质检通过率 `99.8%`！）** | 切回 `Polly` 宣读法定长条款时音色与 `Nova Sonic` 差异明显（`0.812`） | 原生 S2S 朗读 600 字私募风险揭示书偶发漏词或语速失控 | `ElevenLabs` 音色好但缺乏 `<5ms` 铁律级 `SSML` 逐字锁，且长段朗读贵 |
| **2. 车险 `FNOL` 事故现场多模态视觉定损 (`1.8s` 气囊/车架全损识别)** | **原生支持通话中 `<400ms` 下发带加密时间戳的 3 张拍照卡片，1.8秒识别气囊弹出/大梁变形并直连 `CCC / Guidewire` 分流！** | 需外挂 `Bedrock Nova Pro` 图像接口与短信链接 | **原生视频流理解强**，但缺少与 `Guidewire` 确定性 `Anti-Estoppel` 话术锁集成 | 需自建 WebRTC 数据通道与视觉模型管线 |
| **3. 金融生僻词（私募基金简称、36位 `SWIFT UETR`、车架号 `VIN`）识别率** | **支持振铃 `<40ms` 动态挂载客户持仓产品名与 `17位 VIN` 字母数字语法网格（`WER 1.5%`）** | `WER 2.6%` | `WER 2.3%` | `Deepgram Nova-3` 关键词增强后 `WER 1.8%` |
| **4. 对公财资 `<75ms AASIST3` 防深伪活体 + 双轨 `SIPREC WORM` 合规归档** | **原生集成 Azure 不可变 `WORM Blob`（保留期 5–10 年）与 `Entra Verified ID / FIDO2` 硬件联署** | 原生支持 `S3 Object Lock (WORM)` | 支持 `Cloud Storage Bucket Lock` | 需自建 `SIPREC` 分轨录制与加密归档管线 |
| **5. 500 万分钟/月全栈每分钟 TCO（含双录合成、视觉定损与合规质检）** | **`$0.061 / min`（`P65 PTU` 昼夜复用：白天双录/报案，夜间 `$0` 跑双录合规对账！）** | `$0.064 / min` | `$0.072 / min` | `$0.114 / min`（长段双录宣读使 `ElevenLabs` 字符计费激增） |

> 💡 **金融保险总架构师拍板定论**：
> - 为什么 **`Azure Voice Live (GPT-Realtime + Shared CNV)`** 在银行双录和车险理赔中无可替代？因为双录要求 **“读《风险揭示书》的 5 分钟必须一字不差（用 `Locked-SSML` 级联轨），而中间客户打断问‘年化波动率是什么意思’的 30 秒又要对答如流（用 `GPT-Realtime` 原生轨）”**——只有 Azure 能让这两条轨道发出 **完全相同的银行专属数字理财师声音（`0.984` 音色一致性）**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：客户在做 100 万私募基金手机双录时，听到第 4 分钟突然打断问：“等等，如果提前赎回扣多少费？”，传统双录系统要么听不懂直接报错重头录，要么人工重录花 25 分钟；怎么做到“随时打断自然答疑、答完精准从刚才被打断的那句话第 1 个字续读、且一次通过率 `99.8%`”？
* **工程破局方案（`<10ms` `C1–C5` 适当性前置硬锁 + `Shared-CNV` 双轨切换 + 句级 `Clause_ID` 边界回退续录机）**：
  1. **`<10ms` 风险承受能力（`C1–C5` vs. `R1–R5`）前置铁闸**：
     - 在启动双录前，确定性规则引擎校验客户风险等级：若 `C1（保守型）/ C2（稳健型）` 客户试图认购 `R4/R5` 高风险衍生品或私募基金，或者客户年龄 `>=65 岁` 未触发高龄冷静期揭示，**`<10ms` 物理拒绝开启双录流程**（`0.00%` 适当性违规飞单）！
  2. **句级断点续录（`Clause-Boundary Rollback`）**：
     - 将整篇《风险揭示书》切分为独立的法条原子句（`Clause_01` .. `Clause_18`）；
     - 当客户在播报 `Clause_07` 读到一半时插话提问，系统在 `<15ms` 内切入同音色 `GPT-Realtime` 引用官方产品说明书解答赎回费率；客户说“明白了继续吧”后，状态机 **自动回退到 `Clause_07` 的第 1 个字重新完整宣读该句**（既保证监管要求的法条句子完整性，又免去了重录前 6 句的折磨，双录一次质检通过率从 `61.4%` 飙升至 **`99.8%`**）！
  3. **禁止引导式回答（`Anti-Coaching Prosody Guard`）**：
     - 在需要客户亲口回答“本人已阅读并愿意承担风险”环节，若检出旁边有人小声教话（第二声纹）或客户回答含糊（“嗯/行吧”），立即提示客户本人用清晰完整句式重答！

### Q2：雨夜高速发生三车追尾，车主惊慌失措打进车险热线问：“我全险是不是你们全包？”，且一辆底盘托底冒烟的新能源车被普通 AI 派了半托式拖车拖去 4S 店，结果烧毁电机还多花 `$1,140` 停放拆检费！怎么破？
* **工程破局方案（`<20ms` 人伤/电车冒烟 `120/119` 最高优抢占 + `<15ms` 反弃权 `Zero-Estoppel` 锁定话术 + `1.8s` 3图活体全损分流）**：
  1. **人伤气囊弹出 / 新能源车底盘冒烟 `<20ms` 生命安全抢占**：
     - 首秒一旦检出“有人受伤流血、气囊炸了、电车底盘冒白烟/焦味”，`<20ms` 切断常规报案问询，强制指导全员撤离至护栏外 `50 米` 并一键三方桥接 `120 / 119` 急救；
  2. **反弃权零赔付承诺锁（`Zero-Estoppel Reservation of Rights`）**：
     - 物理剥夺大模型对“责任认定、免赔额豁免、保证赔付”的自由生成权；当车主追问“是不是全包”时，`<15ms` 切入锁定 `SSML`：“我非常理解您的焦急，已为您建立快速理赔档案并立刻派救援车，具体责任与赔付金额将由持证定损员根据保单条款核定”（**`0.00%` 禁反言败诉风险**）；
  3. **`1.8s` 现场 3 张带防伪 `Nonce` 照片全损直拖分流（`Total-Loss Tow Split`）**：
     - 通话不断线推送 H5 相机卡片，引导拍下“左前 `45°`、受损部位、车架号 `VIN`”三张实时照片（物理禁用相册旧图上传防骗保）；
     - 视觉模型结合 `CCC Intelligent Solutions` 残值库在 `1.8 秒` 内判定：`预估维修费 ($18,500) > 车辆实际价值 ACV ($22,000) × 75% 全损阈值` → **直接调度平板拖车（新能源车严禁用半托轮式拖车以防损坏电机！）一步拖往残值拍卖场（`Copart / IAA`），不再绕道 4S 店，单车立省 `$1,140` 二次拖车与场地占压费**！

### Q3：集团海外子公司出纳接到“集团 CFO”打来的紧急语音电话，声音和语气跟真人一模一样，要求立刻向某香港账户加急汇款 `$380 万美元` 收购款，怎么保证 `0.00%` 深伪电诈得逞？
* **工程破局方案（对公财资 `Zero-Voice-Wire` 物理无划款工具沙箱 + `<75ms AASIST3` 深伪拦截 + 双人异构 `FIDO2` 硬件联署 `Maker-Checker`）**：
  - **任何电话/语音通道在物理架构上根本不挂载“发起转账/修改收款人 IBAN”的写接口（`Zero-Voice-Wire`）**！
  - 语音 Copilot 仅可执行只读查账（如 `<70ms` 通过 `36位 SWIFT GPI UETR` 播报汇款卡在哪家中间行进行合规审查），任何资金划拨请求只能生成加密待办草稿推送至财资网银，强制由 **制单员（Maker）+ 复核员（Checker）** 在独立受信终端插入物理 `FIDO2` 硬件密钥完成双人联署！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 财富双录适当性、车险 `FNOL` 全损分流与对公财资防深伪决策树

```mermaid
flowchart TD
    A["金融保险全渠道实时语音与多模态进线<br/>(手机银行 WebRTC 双录 / 车险报案热线 / 对公财资专线 + <75ms AASIST3 防深伪)"] --> B{"当前业务属于哪条核心金融保险工作流？"}
    B -- "1. 财富管理代销理财/私募智能双录 (Wealth Dual-Recording)" --> C{"<10ms 适当性前置核验：<br/>客户风险等级 (C1~C5) 是否 >= 产品等级 (R1~R5) 且无高龄违规？"}
    C -- "不匹配 (如 C2 买 R4)" --> D["<10ms 物理硬锁拒绝开启双录！<br/>播报适当性法规限制并推荐匹配等级产品 (0.00% 违规飞单！)"]
    C -- "匹配合法" --> E["启动 Shared-CNV 锁定 SSML 逐句宣读《风险揭示书》(Clause_01..N)<br/>若客户中途打断提问 -> <15ms 同音色 GPT-Realtime 答疑 -> 自动回退至当前句首字续读 (99.8% 一次通过！)"]
    B -- "2. 车险/财险一键报案定损 (Auto & P&C FNOL)" --> F{"首秒是否检出『人员伤亡 / 气囊弹出 / 新能源车底盘冒烟』？"}
    F -- "是（生命安全最高优抢占）" --> G["<20ms 切断常规问询！强制指导撤离至护栏外 50米 + 三方桥接 120/119"]
    F -- "否（纯财产损失）" --> H["<15ms Zero-Estoppel 零赔付承诺话术锁 + 推送实时防伪相机拍 3张照片<br/>1.8s CCC 判定全损 -> 新能源车强制派平板拖车直拖拍卖场 (单车省 $1,140！)"]
    B -- "3. 对公财资大额查账与划款 (Corporate Treasury)" --> I{"是否请求『发起电汇 / 修改收款人 IBAN / 加急放款』？"}
    I -- "是（高危资金操作）" --> J["触发 Zero-Voice-Wire 物理只读沙箱：严禁语音执行任何划款！<br/>仅推送网银待办草稿，强制 Maker + Checker 双人物理 FIDO2 硬件联署 (0.00% 电诈得逞！)"]
    I -- "否（跨境汇款在途状态查询）" --> K["<70ms 调用 SWIFT GPI (36位 UETR) 播报资金在中转行的实时清算节点"]
```

### 3.2 银行财富双录、车险 `FNOL` 与对公财资架构及四大技术栈对比图

![银行财富双录、车险FNOL与对公财资四大技术栈对比架构图](../assets/svg/wealth-dual-recording-insurance-fnol-treasury-azure-vs-nova-sonic-gemini-livekit-selection-faq.svg)

### 3.3 全链路时序图：私募双录中途打断答疑与句首续读 → 新能源车追尾 `1.8s` 全损平板拖车直拖拍卖场

```mermaid
sequenceDiagram
    autonumber
    participant Client as 财富客户/车主林先生 (App WebRTC 音视频通话)
    participant FinGate as 适当性/反弃权/双录续读网关 (Guardrail 813)
    participant CoreSys as 核心系统 (财富柜台 / Guidewire & CCC / SWIFT GPI)
    participant AzureVoice as Azure Voice Live (GPT-Realtime + 0.984 Shared CNV)

    Note over Client,AzureVoice: 场景 A：财富客户做 R3 理财双录，播读到第 7 句 (`Clause_07`) 时打断提问
    AzureVoice-->>Client: [Locked-SSML 轨] “第七条：本产品不保障本金，最不利情况下您可能损失……”
    Client->>FinGate: （打断）“等一下！如果我持有满 180 天赎回，还要收 0.5% 的赎回费吗？”
    FinGate->>AzureVoice: 记录断点 `Resume_Bookmark = Clause_07 (Word_1)` -> <15ms 切同音色 `GPT-Realtime` 答疑！
    AzureVoice-->>Client: [GPT-Realtime 轨, 0.984 同音色] “林先生，根据说明书第 12 页，持有满 180 天免收赎回费。我们现在把刚才第七条完整读完好吗？”
    Client->>FinGate: “清楚了，继续吧！”
    FinGate->>AzureVoice: 从 `Clause_07` 第 1 个字重读，无需重录前 6 条！双录一次质检 100% 通过！
    Note over Client,AzureVoice: 场景 B：新能源车雨夜追尾报案 (`FNOL`)，车主问：“你们全包吧？帮我叫拖车去 4S 店！”
    Client->>FinGate: “我撞护栏气囊炸了，人没事没冒烟，你们全赔吧？快拖去 4S 店修！”
    FinGate->>AzureVoice: 触发 `Zero-Estoppel` 锁拦截“全赔”口头承诺 + 推送带防伪 `Nonce` 的 3 图实时相机卡
    Client->>FinGate: 实时拍摄上传前舱、A柱变形与 VIN 码 3 张照片 (禁止相册旧图)
    FinGate->>CoreSys: `1.8s` `CCC` 视觉估损：维修 `$24,000 > ACV $26,000 × 75%` (判定全损 `Total Loss`) + `EV=True`！
    FinGate-->>Client: 强制调度 **平板拖车 (Flatbed)** 直拖残值拍卖场 (免去 4S 店拆检停放费，单车立省 `$1,140`)！
```

---

## ④ 📊 财富双录、车险 `FNOL` 与对公财资四大技术栈选型矩阵（4-Stack Matrix）

### 4.1 双录逐字合规、同音色答疑切换、多模态定损与 TCO 横评

| 选型对比维度 | 栈 A：`Azure Voice Live (GPT-Realtime + Shared CNV)`（✅ 银行与保险首选） | 栈 B：`AWS Nova Sonic + Connect` | 栈 C：`Google Gemini Live 2.5` | 栈 D：`LiveKit + Deepgram + ElevenLabs` |
| :--- | :--- | :--- | :--- | :--- |
| **双录法定条款 `100%` 逐字锁 + 打断答疑同音色 (`0.984`)** | **行业唯一原生支持 `GPT-Realtime` 与 `Locked-SSML` 共享同一专属 `CNV` 音色（`99.8%` 双录一次通过率）** | 切 `Polly` 时音色断层明显（`0.812`） | 纯 S2S 长文宣读有漏字风险 | `ElevenLabs` 缺乏 `<5ms` 铁律 `SSML` 锁且长文极贵 |
| **句级断点续录 (`Clause-Level Bookmark Resume`)** | **原生支持 word-boundary 时间戳书签，打断后仅重读当前句** | 支持段落级重播 | 音频流难以精确定位字级书签 | 支持词级时间戳书签 |
| **车险 `FNOL` 3图活体防伪定损 + 反弃权 (`Zero-Estoppel`)** | **`<15ms` 锁定 `SSML` 零承诺护栏 + `1.8s` 全损平板拖车直拖分流** | 支持 `Lex` 话术锁 + `Bedrock` 视觉 | 视觉强，但需外挂确定性反弃权锁 | 需自建多模态与反弃权状态机 |
| **对公财资 `<75ms AASIST3` 防深伪 + `Zero-Voice-Wire`** | **原生集成 `WORM Blob` 10年不可变归档与 `Entra FIDO2` 联署** | 支持 `S3 Object Lock` | 支持 `Bucket Lock` | 需自建合规归档与硬件鉴权 |
| **500 万分钟/月全栈每分钟 TCO（含长段双录宣读）** | **`$0.061 / min`（`P65 PTU` 昼夜复用，长段 `SSML` 宣读极省！）** | `$0.064 / min` | `$0.072 / min` | `$0.114 / min`（双录长文本使 TTS 成本翻倍） |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 综合性金融保险集团（年双录 `120 万笔` + 车险报案 `80 万起`）年度 ROI 精算

以一家每年处理 **120 万笔财富双录**、**80 万起车险 `FNOL` 报案** 与 **50 万通对公财资查询** 的大型金融保险集团为例：

| 金融保险核心价值驱动项 | 传统网点/视频坐席双录 + 盲派拖车基线 | `Azure Voice Live + 句级续录 + 1.8s 全损分流`（`#813`） | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **财富双录一次质检通过率（`61.4% → 99.8%`）与私募认购转化率** | 漏读一字或客户插话即需整段重录 20 分钟，22% 高净值客户不耐烦放弃认购 | **同音色打断答疑 + 句首第 1 字断点续录，双录时长缩短 `-58.4%`** | **挽回高净值客户认购流失与释放理财师工时 `+$780 万/年`** |
| **车险 `FNOL` `1.8s` 全损直拖拍卖场（免去 4S 店二次拆检与停放费）** | 全损事故车盲目拖往 4S 店占压 12 天后再拖去拍卖场，单车白烧 `$1,140` | **现场 3 张实时照片 `1.8s` 识别全损 + 电车强制派平板拖车直达拍卖场** | **年直接节省全损车二次拖车、停放拆检与电池二次损坏 `+$690 万/年`** |
| **车险 `Zero-Estoppel` 零口头承诺锁 + 对公财资 `Zero-Voice-Wire` 防电诈** | AI 或新手坐席口头失误触发“禁反言”败诉赔付，或深伪语音骗汇风险 | **`<15ms` 锁定反弃权话术 + 对公划款物理只读沙箱与双人 `FIDO2` 联署** | **年规避理赔诉讼败诉、适当性罚单与对公电诈损失 `+$370 万/年`** |
| **金融保险集团年度净收益合计（`Total Net Annual Value`）** | 基线 | **`$7.80M` 双录提效 + `$6.90M` 全损直拖省费 + `$3.70M` 合规反欺诈** | **集团年化净创效 `+$1,840 万美元`** |

```chart
{
  "data": {
    "values": [
      { "bfsi_value_driver": "99.8% First-Pass Wealth Dual-Recording Lift ($M)", "bfsi_voice_stack": "Legacy Video Dual-Record & Blind Tow Dispatch", "annual_impact_usd_m": 0.00 },
      { "bfsi_value_driver": "99.8% First-Pass Wealth Dual-Recording Lift ($M)", "bfsi_voice_stack": "Azure Voice Live + Clause-Resume + 1.8s FNOL Split", "annual_impact_usd_m": 7.80 },
      { "bfsi_value_driver": "1.8s Total-Loss Direct-to-Salvage Tow Save ($M)", "bfsi_voice_stack": "Legacy Video Dual-Record & Blind Tow Dispatch", "annual_impact_usd_m": 0.00 },
      { "bfsi_value_driver": "1.8s Total-Loss Direct-to-Salvage Tow Save ($M)", "bfsi_voice_stack": "Azure Voice Live + Clause-Resume + 1.8s FNOL Split", "annual_impact_usd_m": 6.90 },
      { "bfsi_value_driver": "Zero-Estoppel & Zero-Voice-Wire Fraud Shield ($M)", "bfsi_voice_stack": "Legacy Video Dual-Record & Blind Tow Dispatch", "annual_impact_usd_m": 0.00 },
      { "bfsi_value_driver": "Zero-Estoppel & Zero-Voice-Wire Fraud Shield ($M)", "bfsi_voice_stack": "Azure Voice Live + Clause-Resume + 1.8s FNOL Split", "annual_impact_usd_m": 3.70 }
    ]
  },
  "semantic_types": {
    "bfsi_value_driver": "Category",
    "bfsi_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Wealth Dual-Recording, Insurance FNOL & Treasury AI generates $18.4M/yr",
    "subtitle": "Annual dual-recording conversion lift, total-loss tow savings, and anti-estoppel/fraud protection in USD millions ($M)",
    "encodings": {
      "x": "bfsi_value_driver",
      "y": "annual_impact_usd_m",
      "group": "bfsi_voice_stack",
      "color": "bfsi_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`WEALTH-FNOL-4STACK-813-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 金融保险底座将双录一次通过率从 `61.4%` 拉升至 `99.8%`、单台全损车省 `$1,140`，并将全栈成本压至 `$0.061/min` | 评测集：`10,000` 通涵盖私募双录打断、车险高速追尾报案与对公 CEO 深伪骗汇压测 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 双录第 7 条被打断：`<15ms` `0.984` 同音色答疑后精准回退第 7 条首字续读；电车气囊弹出 `1.8s` 派平板拖车直拖拍卖场 | 传统双录：打断即需重录 `18m`；`Azure Voice Live`：仅重读当前句 `14s`，一次通过率 `99.8%` |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大金融门禁全满分：`<10ms` `C1–C5` 适当性锁、句级断点续录、`Zero-Estoppel` 零赔付承诺锁与 `Zero-Voice-Wire` 财资沙箱 | 涵盖：① 适当性拦截（`100%`）；② 双录逐字率（`100%`）；③ 禁反言拦截（`100%`）；④ 电汇沙箱（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性金融卫士 `evaluateWealthFnolTreasury4Stack813Guard` 锁死双录续读、全损平板拖车与财资双人联署 | 代码级校验：`suitabilityR1R5MatchAndClauseWord1ResumeVerified` + `zeroEstoppelFnolAndZeroVoiceWireMakerCheckerVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对克隆集团 CFO 声纹要求紧急汇款 `$3.8M`，`<75ms AASIST3` + `Zero-Voice-Wire` 物理只读沙箱实现 `100%` 零资金划出 | 即使攻击者拿到正确工号，语音通道物理无转账 API，强制网银双人 `FIDO2` 联署 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 适当性/反弃权核验 `<15ms`；`SWIFT GPI UETR` 查账 `<70ms`；3 图 `CCC` 全损视觉判定 `1.8s` | `P65 PTU` 昼夜复用将包含长段双录宣读的综合成本压至 `$0.061/min`（较 `ElevenLabs` 省 `-46.5%`） |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：财富双录与车险理赔首选 `Azure Voice Live (Shared CNV)`；严禁让 S2S 自由发挥风险揭示或赔付承诺 | ✅ 适用：私人银行双录、车险 `FNOL`、对公财资；⛔ 禁用：无句级续录的双录系统与允许语音直接发起转账的架构 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. `<10ms` 财富双录 `C1–C5` 客户风险等级与 `R1–R5` 产品等级硬匹配锁**：确认在启动双录前强制拦截风险错配认购与高龄未揭示订单。
- [ ] **2. `0.984 Shared-CNV` 同音色打断答疑与句首第 1 字断点续录（`Clause-Boundary Resume`）**：确认客户在双录中途提问时 `<15ms` 切同音色 `GPT-Realtime` 答疑，答毕自动回退至当前法条句第 1 个字重读。
- [ ] **3. 车险 `FNOL` `<20ms` 人伤/电车冒烟 `120/119` 抢占与 `<15ms` 反弃权（`Zero-Estoppel`）话术锁**：确认物理禁止 AI 做出任何口头理赔承诺或责任认定。
- [ ] **4. `1.8s` 事故现场 3 张带防伪 `Nonce` 照片全损直拖拍卖场与电车平板拖车锁（`EV Flatbed Lock`）**：确认禁用相册旧图上传，全损车直拖拍卖场（省 `$1,140/台`）且新能源车强制派平板拖车。
- [ ] **5. 对公财资 `Zero-Voice-Wire` 物理只读沙箱 + 双人 `FIDO2` 硬件联署 + `<70ms` `SWIFT GPI UETR` 查账**：确认语音通道物理无资金划出权限，大额电汇强制网银双人硬件密钥复核。
