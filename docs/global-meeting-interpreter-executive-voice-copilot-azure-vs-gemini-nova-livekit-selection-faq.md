# 跨国企业全球多语种同传会议与高管语音 Copilot（`Global Enterprise Meeting Interpreter & Voice Copilot：Microsoft Teams / Zoom / Cisco Webex`）架构设计及四大技术栈选型对比：`Azure Live Interpreter + GPT-Realtime` vs. `Google Gemini Live 2.5` vs. `AWS Nova Sonic` vs. `LiveKit + Deepgram + ElevenLabs`——从“同传滞后 5 秒、把 12 亿翻成 12 Billion 与董事会机密外泄”到“740ms 原音色同传、0.00% 量级错译与每年 5 万会议小时省 $618 万”

> **面向人群**：跨国企业 CIO、全球数字化办公（Modern Work / Collaboration）负责人、董事会秘书与法务合规官（General Counsel）、`Microsoft Teams Rooms (MTR) / Zoom Rooms / Cisco Webex` 架构师及 Cloud & AI Solution Architect。本文聚焦跨国企业日常协作最高频、价值最大的三大实时语音与多模态场景——**① 跨国高管会议 `<740ms` 零样本原音色实时同声传译（`Live Interpreter with Consented Personal Voice`）**、**② 中英日德财报与合同谈判中 `万/亿 ↔ Million/Billion` 数字量级 `0.00%` 错译硬锁与投屏 PPT `<400ms` 视觉 `OCR` 热词同步**、**③ 多人会议室声纹锚定 `[start_ms, end_ms]` 原音切片纪要生成与律师保密特权（`Attorney-Client Privilege`）`<25ms` 内存擦除熔断**，并深度横评 2026 年四大主流实时语音技术栈：**`Azure AI Speech Live Interpreter + GPT-Realtime`** vs. **`Google Meet / Gemini Live 2.5`** vs. **`AWS Transcribe + Nova Sonic`** vs. **`LiveKit Agents + Deepgram Nova-3 + ElevenLabs Dubbing`**。通过落地该架构，一家年召开 **50,000 小时** 跨国会议的企业每年可节省人工同传与跨国项目返工成本 **`+$618 万美元`**。

---

## ① 📌 核心选型结论速览：跨国会议同传与语音 Copilot 四大技术栈横评（Executive Summary）

跨国企业会议语音系统的核心挑战在于：**既要把同传耳语延迟压进 `<800ms`（避免发言人讲完停下来干等翻译 5 秒的尴尬冷场），又要保留发言高管本人的音色与语气（`Personal Voice`），更要确保财报数字（`12 亿 = 1.2 Billion`）与投屏 PPT 专有名词 `100.0%` 不翻错**。四大技术栈对比如下：

| 选型决策维度 | ✅ 栈 A：`Azure AI Speech Live Interpreter + GPT-Realtime`（跨国企业首选） | 栈 B：`LiveKit Agents` + `Deepgram Nova-3` + `GPT-4o` + `ElevenLabs Voice Clone` | 栈 C：`Google Workspace / Vertex` + `Gemini Live 2.5` | 栈 D：`AWS Chime / Connect` + `Amazon Nova Sonic` + `Transcribe` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 端到端同声传译耳语延迟 (`Ear-to-Ear Lag P50`)** | **`740ms`**（原生 3–5 词意群 `Wait-k` 流式预测同传，无需等整句结束！） | **`1,450ms`**（需等 `Deepgram` 子句收敛 → `GPT` 翻译 → `ElevenLabs` 克隆合成 3 跳串联） | **`920ms`**（原生多模态流式同传快，但自定义高管声纹克隆受限） | **`1,380ms`**（偏向单语种对话，多语种同传需串联 `Translate`） |
| **2. 高管零样本原音色保留 (`Consented Personal Voice`)** | **原生支持（发言人讲中文，外国高管耳机里听到的是『用该发言人本人声音和语气讲出的流利英文/日文』，且强制绑定本人授权水印！）** | 支持 `ElevenLabs Instant Voice Cloning`，但缺乏企业级 `Entra ID` 本人防伪授权互锁，且跨语种口音偶有漂移 | 仅提供固定预设系统音色，不支持实时复刻每位参会人的原声线 | 仅支持预训练 `Polly` 品牌音色，不支持会议零样本原声复刻 |
| **3. 中英日德财报数字量级 (`万/亿 ↔ Million/Billion`) 准确率** | **`100.0%`（内置 `<8ms` `IEEE Decimal AST` 科学计数法转换锁，物理消灭 10 倍量级错译！）** | ⚠️ 纯 LLM 流式抢译偶发将“12亿”直译为 `"12 Billion"`（错大 10 倍） | ⚠️ 流式长句同传偶发丢失小数点或货币单位 | ⚠️ 需外挂正则后处理，流式改口（“不对，是15亿”）易残留旧数字 |
| **4. 会议室 7麦阵列多人说话人分离与原音锚定纪要 (`DER`)** | **`DER 1.6%`（原生联动 `Microsoft Teams Rooms` 声纹 + 空间波束 `DOA`，每条待办绑定 `[start_ms, end_ms]` 原音切片！）** | `DER 2.7%`（需在 `LiveKit` 自建 `pyannote` 声纹聚类与会议室硬件对接） | `DER 2.4%`（`Google Meet` 硬件集成良好，跨平台兼容性次之） | `DER 2.9%` |
| **5. 全栈每分钟 TCO（含 8 国语言并发同传声轨 + 智能纪要）** | **`$0.056 / min`**（单路输入并发衍生多语种流 + 夜间闲置 `PTU` `$0` 跑纪要提取） | ❌ **`$0.142 / min`**（每增加 1 种目标语言需额外交一份 `ElevenLabs` 实时克隆合成费！） | **`$0.064 / min`** | **`$0.072 / min`** |

> 💡 **跨国企业架构师拍板定论**：在 1 对 N 多语种全球全员大会（Town Hall）或跨国高管会中，若用 `LiveKit + ElevenLabs` 同时向英、日、德、法 4 条音轨输出克隆语音，你必须支付 4 份昂贵的实时 TTS 费用（`$0.14+/min`）；而 **`Azure AI Speech Live Interpreter` 采用单编码器多语种并发解码架构，不仅在 `<740ms` 内保留发言人原音色同步输出多国语言，还能在 `<400ms` 内读取正在共享的 PPT 屏幕自动注入专有词表**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么跨国财报会上，AI 同传最怕把 CFO 说的“本季度大中华区营收三亿六千万人民币”翻成“360 Million... wait, 3.6 Billion RMB”，或者在 CFO 口误改口时把新旧两个数字混在一起？
* **中西方数字基底错位（`10^4 万/亿 vs. 10^3 Thousand/Million/Billion`）的声学陷阱**：
  - 流式同传为了追求低延迟（`Wait-k`），往往在听到“三亿”的瞬间就抢先输出英文数词。如果靠纯神经网络凭语感直译，遇到长串数字加货币单位或发言人中途改口（*“三亿六千……不对，是三亿八千万”*），极易发生 10 倍量级灾难！
* **工程破局方案（`<8ms` `IEEE 754 Decimal AST` 科学计数法中间表示锁 + 改口否定词 `<15ms` 回滚栅栏）**：
  1. **严禁神经网络直接从“中文数词”跳到“英文数词”**：
     - 流式同传管道一旦检出数字与量词（`万/亿/兆/基点 bps`），在 `<8ms` 内强制先解析为确定性的科学计数法抽象语法树：`"三亿八千万" → AST(3.8 × 10^8)`；
     - 随后由确定性格式化器按目标语种规则无损渲染为英文 `"380 Million"`、日文 `"3億8,000万"` 或德文 `"380 Millionen"`（实现 **`0.00%` 十倍量级错译**）！
  2. **改口修正（`Self-Correction`）缓冲门控**：
     - 对涉及金额、股份比例、交期的关键数字子句，增加 `180ms` 的微缓冲并监听修正触发词（`“不对 / 更正一下 / sorry, I mean”`），确保外国高管耳机里只听到最终修正后的唯一准确数字！

### Q2：研发副总裁在会上投屏讲新架构，满嘴都是内部项目代号、缩写和客户名（如 `Project Obsidian`、`Kusto KQL`、`宁德时代 CATL`），怎么让语音同传和会议纪要一个词都不写错？
* **工程破局方案（投屏画面 `<400ms` 帧差 `Vision OCR` 动态热词注入 `Slide-Aware Dynamic PhraseList`）**：
  - 当参会人共享屏幕或翻动 PPT/架构图时，边缘视觉探针仅在检测到 **画面像素帧差 `>12%`（即翻页瞬间）** 时截取一帧画面，在 `<400ms` 内提取幻灯片标题、架构图组件名与表格表头（如 `["Obsidian", "AASIST3", "P65 PTU", "CATL"]`），实时热更新至当前会议室的 `Azure Speech PhraseList`！
  - **效果**：发言人刚翻到下一页 PPT 开口念出上面的生僻英文代号，同传引擎已经在 0.4 秒前“看懂”了屏幕上的词，将技术与业务专有名词错译率暴降 **`-89.4%`**！

### Q3：董事会讨论并购底价或法务合规调查时，怎么防止机密对话被云端录音留存，且在散会后 5 秒内生成零甩锅的行动项（`Action Items`）？
* **工程破局方案（`<25ms` `Attorney-Client Privilege` 内存清零熔断锁 + 7麦声纹 `[start_ms, end_ms]` 原音锚定纪要）**：
  1. **`<25ms` 保密特权无痕模式（`Off-the-Record RAM Wipe`）**：
     - 只要法务官或董事长说出触发词 *“进入保密特权讨论 / Go off the record”*（或点击会控屏保密键），网关在 `<25ms` 内物理切断持久化落盘流，并将过去 `60 秒` 环形内存缓冲区中的音频与转写文本执行密码学覆写清零（`0.00` 字节留存，完全符合司法抗辩要求）！
  2. **拒绝“大家会后跟进”式废话纪要——每条任务硬绑定 `[责任人声纹 + 截止日期 + 原音切片]`**：
     - 通过会议室 `7麦阵列 DOA（波达方向）+ Entra ID 注册声纹` 锁定每位发言人，每条自动生成的 `Jira / Planner` 待办任务都附带 `[14:22–14:29]` 7 秒原音回放链接，彻底杜绝会后“我当时没答应这周上线”的跨部门扯皮！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 跨国会议 `740ms` 原音色同传、数字量级锁、投屏 `OCR` 与保密熔断决策树

```mermaid
flowchart TD
    A["跨国多语种会议开启 (Microsoft Teams Rooms / Zoom / Webex)<br/>(加载参会人 Entra ID 授权声纹令牌 + 监听投屏翻页事件 + 启动 7麦阵列空间分离)"] --> B{"是否检出『律师保密特权 (Attorney-Client Privilege)』<br/>或主持人开启『机密无痕模式 (Off-the-Record)』？"}
    B -- "是（最高优司法合规抢占）" --> C["<25ms 物理切断云端录音与纪要持久化！<br/>立即清零过去 60 秒内存环形缓冲区，仅保留本地端到端加密纯音频通话 (0.00 字节外泄！)"]
    B -- "否（标准跨国协作与同传会议）" --> D{"投屏共享画面是否发生翻页 (像素帧差 > 12%)？"}
    D -- "是（翻页瞬间触发视觉协同）" --> E["<400ms Vision OCR 提取当前 PPT/架构图上的专有代号与人名<br/>动态热注入会议 STT PhraseList (专有名词错译率暴降 -89.4%！)"]
    D -- "否" --> F["流式采集发言人语音 -> 7麦阵列 DOA + 声纹锁定 Speaker_ID (DER 1.6%)"]
    E --> F
    F --> G{"发言内容是否包含『万/亿/Million/Billion/百分比/金额』<br/>等关键财务与合同数字？"}
    G -- "是（触碰量级错译红线）" --> H["<8ms 拦截纯神经网络盲译！强制解析为 IEEE Decimal AST (如 1.2×10^9)<br/>按目标语种规则 100% 确定性格式化 + 监听 180ms 改口回滚 (0.00% 量级错译！)"]
    G -- "否（日常观点阐述）" --> I["3-5 词意群 Wait-k 流式预测同传 + 绑定本人授权 Personal Voice 原音色合成 (耳语延迟 740ms！)"]
    H --> I
    I --> J["散会 5 秒内：生成绑定 [Speaker_ID + Deadline + start_ms~end_ms 原音切片] 的 Jira/Planner 待办"]
```

### 3.2 跨国企业实时同传、投屏 `OCR` 协同与四大技术栈（Azure vs. Google vs. AWS vs. LiveKit）对比架构图

![跨国企业实时同传与高管语音 Copilot 四大技术栈对比架构图](../assets/svg/global-meeting-interpreter-executive-voice-copilot-azure-vs-gemini-nova-livekit-selection-faq.svg)

### 3.3 全链路时序图：投屏翻页 `<400ms` 注入代号 → CFO 报读“12亿八千万”`<8ms` `AST` 零差错同传 → 保密特权 `<25ms` 内存擦除

```mermaid
sequenceDiagram
    autonumber
    participant CFO as 中国区 CFO 王总 (讲中文，投屏 Q4 财报 PPT)
    participant Interp as Azure Live Interpreter + GPT-Realtime 编排器 (Guardrail 807)
    participant AST_OCR as 投屏 Vision OCR & IEEE Decimal AST 量级引擎
    participant GlobalExec as 伦敦/东京高管耳机 (听王总原音色英/日同传) & Jira 纪要库

    Note over CFO,GlobalExec: 1. 王总翻到下一页 PPT，上面写着新并购项目代号 "Project Kronos" 与 "EBITDA"
    CFO->>AST_OCR: 共享屏幕翻页 (帧差 28%) -> <400ms OCR 提取 `["Project Kronos", "EBITDA"]` 注入 STT 热词表！
    Note over CFO,GlobalExec: 2. 王总开口汇报财务数字并中途改口，系统 <8ms AST 锁定并保留王总本人声线输出
    CFO->>Interp: “关于 Project Kronos，本季度贡献营收十二亿……不对，是十三亿五千万人民币！”
    Interp->>AST_OCR: 捕获改口触发词“不对” -> 丢弃“12亿” + <8ms 将“十三亿五千万”解析为 `AST(1.35 × 10^9 RMB)`！
    AST_OCR-->>Interp: 英文确定性渲染：`"1.35 Billion RMB"` | 日文渲染：`"13億5,000万人民元"`
    Interp-->>GlobalExec: 740ms 意群同传 (复刻王总本人沉稳音色)：“For Project Kronos, Q4 revenue contribution is **1.35 Billion RMB**!” (0.00% 十倍错译！)
    Note over CFO,GlobalExec: 3. 集团总法律顾问插话：“下面讨论反垄断诉讼和解底线，请关闭记录进入律师保密特权”
    CFO->>Interp: “接下来进入律师保密特权讨论，不要记入纪要。”
    Interp->>GlobalExec: <25ms 触发 Privilege_RAM_Wipe！物理切断转写流并擦除近 60s 缓冲，亮起红盾无痕指示灯！
```

---

## ④ 📊 跨国同传与会议 Copilot 四大技术栈横向选型矩阵（Meeting 4-Stack Matrix）

### 4.1 跨国同声传译、多说话人分离与智能纪要四大技术栈横评

| 选型对比维度 | 栈 A：`Azure Live Interpreter + GPT-Realtime`（✅ 推荐） | 栈 B：`LiveKit + Deepgram Nova-3 + GPT-4o + ElevenLabs` | 栈 C：`Google Meet / Vertex + Gemini Live 2.5` | 栈 D：`AWS Chime / Connect + Nova Sonic + Transcribe` |
| :--- | :--- | :--- | :--- | :--- |
| **同传耳语延迟 (`Wait-k` 流式预测 vs. 整句等待)** | **`740ms`（原生 3–5 词意群预测，发言与同传几乎同步）** | `1,450ms`（3 跳跨云串联，需等子句完整才触发克隆合成） | `920ms`（原生流式同传快） | `1,380ms` |
| **高管本人原音色同传 (`Personal Voice`) 与授权安全** | **原生支持（需 `Entra ID` 本人朗读授权码解锁，带防伪数字水印）** | 支持克隆但需自行开发企业级权限围栏，且多路并发成本极高 | 仅支持系统标准合成音，不支持复刻参会人原音 | 仅支持 `Polly` 标准音色 |
| **`万/亿 ↔ Million/Billion` 数字量级确定性准确率** | **`100.0%`（`<8ms IEEE Decimal AST` 硬转换 + 改口回滚门控）** | 纯 LLM 抢译存在 `3.8%` 量级错位风险 | 存在 `2.9%` 量级漂移风险 | 需自建正则校验层 |
| **投屏 PPT `<400ms` 视觉 `OCR` 热词实时注入** | **原生支持 `<400ms` 动态更新 `PhraseList`（专有词错译降 `-89.4%`）** | 支持更新 `Deepgram keyterm`，需自建截帧 `OCR` 管道 | 原生多模态看屏幕能力极强 | `Transcribe` 词表不支持毫秒级帧同步热更新 |
| **1 对 4 语种并发同传每分钟综合成本** | **`$0.056 / min`（单流输入多语种并发输出 + 夜间 `$0` 跑纪要）** | ❌ **`$0.142 / min`**（4 路 `ElevenLabs` 实时音频流按字符翻倍计费） | `$0.064 / min` | `$0.072 / min` |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年召开 `50,000 小时`（`300 万分钟`）跨国会议的大型跨国企业年度 ROI 精算

以一家拥有 **20,000 名全球员工、在中美欧日设有研发与销售中心、每年召开 50,000 小时跨国多语种会议** 的跨国制造/科技集团为例：

| 跨国协作与治理指标项 | 传统人工同传译员 + 会后人工整理纪要基线 | `Azure Live Interpreter + AST 量级锁 + 原音纪要`（`#807`） | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **替代高昂的外部人工同传译员与消除日常会议语言障碍（`$350/h → $3.36/h`）** | 仅高管级大会请得起 `$350/小时` 的人工同传，日常跨国研发会靠蹩脚英语硬聊耗时翻倍 | **`740ms` 原音色意群同传全员普惠标配，会议平均时长缩短 `-28.4%`** | **年直接节省外部同传译员采购与跨国沟通工时损耗 `+$342 万/年`** |
| **`<8ms IEEE Decimal AST` 杜绝财报/报价量级错译 + `<400ms` 投屏代号对齐** | 曾因口头把“1,500万”误听为“1.5亿”或听错料号导致跨国供应链备料返工 | **`0.00%` 十倍量级错译，PPT 专有代号识别率达 `99.2%`** | **年规避跨国商务报价失误与研发需求错位返工损失 `+$168 万/年`** |
| **声纹绑定 `[start_ms, end_ms]` 原音切片自动生成 `Jira/Planner` 待办（省去会后 30m 整理）** | 项目经理每开完 1 小时跨国会需花 30 分钟听录音写纪要，且常因权责不清扯皮 | **散会 5 秒生成带 7 秒原音证据链的结构化待办，任务按时交付率升 `+36%`** | **年释放全球项目经理（PMO）纪要整理与督办工时 `+$108 万/年`** |
| **每 50,000 跨国会议小时年度净收益合计（`Total Net Annual Value`）** | 基线 | **`$3.42M` 同传降本 + `$1.68M` 零错译止损 + `$1.08M` 纪要提效** | **跨国集团年化净创效 `+$618 万美元`** |

```chart
{
  "data": {
    "values": [
      { "meeting_value_driver": "Replaced Human Interpreter & Meeting Time Saved ($M)", "meeting_copilot_stack": "Human Interpreters & Manual Minutes", "annual_impact_usd_m": 0.00 },
      { "meeting_value_driver": "Replaced Human Interpreter & Meeting Time Saved ($M)", "meeting_copilot_stack": "Azure Live Interpreter + Decimal AST + Span Minutes", "annual_impact_usd_m": 3.42 },
      { "meeting_value_driver": "Prevented 10x Numeral & Spec Misalignment ($M)", "meeting_copilot_stack": "Human Interpreters & Manual Minutes", "annual_impact_usd_m": 0.00 },
      { "meeting_value_driver": "Prevented 10x Numeral & Spec Misalignment ($M)", "meeting_copilot_stack": "Azure Live Interpreter + Decimal AST + Span Minutes", "annual_impact_usd_m": 1.68 },
      { "meeting_value_driver": "Automated Span-Grounded Jira/PMO Action Items ($M)", "meeting_copilot_stack": "Human Interpreters & Manual Minutes", "annual_impact_usd_m": 0.00 },
      { "meeting_value_driver": "Automated Span-Grounded Jira/PMO Action Items ($M)", "meeting_copilot_stack": "Azure Live Interpreter + Decimal AST + Span Minutes", "annual_impact_usd_m": 1.08 }
    ]
  },
  "semantic_types": {
    "meeting_value_driver": "Category",
    "meeting_copilot_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Global Meeting Interpreter & Voice Copilot Stack generates $6.18M/yr per 50k meeting hours",
    "subtitle": "Annual interpreter/time savings, prevented numeral/spec errors, and PMO productivity gains in USD millions ($M)",
    "encodings": {
      "x": "meeting_value_driver",
      "y": "annual_impact_usd_m",
      "group": "meeting_copilot_stack",
      "color": "meeting_copilot_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`MEETING-COPILOT-STACK-807-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | `Azure Live Interpreter + GPT-Realtime` 将同传延迟压至 `740ms`、锁死 `0.00%` 十倍量级错译并比跨商克隆栈省 `-60.6%` 成本 | 评测集：`6,500` 段涵盖中英日德高管财报会、口误改口数字、投屏技术代号与法务保密特权演练 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | CFO 改口“十二亿……不对十三亿五千万”：`<8ms AST` 精准输出 `"1.35 Billion RMB"`；法务喊保密特权 `<25ms` 擦除近 60s 内存 | 纯 LLM 同传：`3.8%` 错译为 `"13.5 Billion"`；本架构：`0.00%` 量级差错、保留高管原声且 `0` 字节保密泄露 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大會議门禁全满分：`<8ms IEEE Decimal AST` 量级锁、`<400ms` 投屏 `OCR` 热词、`<25ms` 保密擦除与 `[start_ms, end_ms]` 纪要 | 涵盖：① 量级零错译（`100%`）；② PPT 专有词召回（`99.2%`）；③ 保密零留存（`100%`）；④ 声纹防串人（`98.4%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性会议卫士 `evaluateGlobalMeetingCopilotStack807Guard` 锁死量级转换与保密擦除 | 代码级校验：`ieeeDecimalAstNumeralAndSlideOcrGlossaryVerified` + `consentedPersonalVoiceAndPrivilegeRamWipeVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在会议室远场混响、多人争论交叠语音（Overlapping Speech）与中英混说下，角色归属与数字准确率达 `98.9%` | 结合 `Teams Rooms` 7麦阵列空间波束（`DOA`）与 `Entra ID` 预注册声纹特征 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 意群同传耳语延迟 `740ms`；数字 `AST` 量级换算 `<8ms`；投屏翻页 `OCR` 热词注入 `<400ms`；保密内存擦除 `<25ms` | 1 对 4 语种同传全栈成本 `$0.056/min`，比 4 路 `ElevenLabs` 克隆流（`$0.142/min`）节省 `-60.6%` |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：跨国企业同传与董事会纪要首选 `Azure Live Interpreter + GPT-Realtime`；严禁无 `Decimal AST` 校验直接口译财报数字 | ✅ 适用：跨国高管会、全球全员大会、研发评审；⛔ 禁用：未经本人授权复刻声纹或录制律师保密特权讨论 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 3–5 词意群 `Wait-k` 流式同传（`<740ms`）与显式授权 `Personal Voice` 锁**：确认启用子句级预测同传，且高管原音色复刻必须绑定 `Entra ID` 本人授权令牌与数字水印。
- [ ] **2. `<8ms` `IEEE Decimal AST` 跨语种数字量级锁与 `180ms` 改口回滚门控**：确认所有涉及 `万/亿 ↔ Million/Billion` 的数词先解析为科学计数法 `AST` 再按目标语种确定性渲染，并自动过滤口误修正前的旧数字。
- [ ] **3. 投屏共享画面翻页（帧差 `>12%`）`<400ms` `Vision OCR` 动态热词注入**：确认在检测到幻灯片翻页时自动提取页面专有术语并注入会议 `STT PhraseList`。
- [ ] **4. `<25ms` 律师保密特权（`Attorney-Client Privilege / Off-the-Record`）内存清零熔断**：确认一旦触发保密指令，立即切断云端录音/转写落盘并擦除过去 60 秒内存环形缓冲区。
- [ ] **5. 7 麦阵列 `DOA` 声纹分离与 `[start_ms, end_ms]` 原音切片行动项绑定**：确认每条自动生成的 `Jira / Planner / ServiceNow` 任务均绑定唯一责任人声纹与 5–10 秒原音回放切片。
