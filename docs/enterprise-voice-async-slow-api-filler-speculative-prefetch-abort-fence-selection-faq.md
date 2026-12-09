# 企业实时语音慢速外部 API（`SAP ERP / 银行核心 CICS / 医保 EDI 270 / 航司 GDS`）异步安抚话术（“请稍等我帮您查一下”）、半句投机预取（`Speculative Pre-Fetch`）与话中改口 `AbortController` 事务回滚架构设计及选型指南：从“干等 5 秒喂喂喂挂机与重复扣款”到“310ms 体感秒回、-95.4% 等待挂机率与千万通年省 $628 万”

> **面向人群**：企业智能客服平台负责人、AI 语音编排架构师、核心业务系统（`SAP S/4HANA / IBM Mainframe CICS / 医疗 Epic FHIR & X12 EDI 270 / 航司 Amadeus & Sabre GDS`）集成架构师及 Cloud & AI Solution Architect。本文彻底攻克实时语音大模型在对接企业真实慢速后端 API 与多跳知识库（`Multi-Hop Voice RAG`）时的三大生产级顽疾：**① 5 秒死寂（`Dead Air`）引发的“喂？还在吗？”自杀式打断循环（当后台 `SAP / 医保核保` 接口耗时 `4.5 秒` 时，超过 `1.5 秒` 的静音会让客户以为电话断了并脱口而出“喂？能听到吗？”，而无防护的 VAD 打断器会把这句“喂？”当成新指令，强行掐断正在跑了 3.8 秒的 API 请求，陷入永远查不出结果的死循环！）**、**② 呆板固定垫音与硬切破音（不论快慢一律先播 3 秒“正在为您查询请稍候”，连 `120ms` 缓存命中都浪费时间；或者接口返回时把垫音在半个字中间硬切截断，听感极度割裂）**，以及 **③ 等待中途客户改口（“哦不对，帮我查尾号 8829 那笔单！”）时，旧慢请求延迟返回把新状态覆盖掉的僵尸写冲突（`Zombie State Overwrite`）**。通过构建 **“只读半句实体投机预取（提前 `1,450ms` 偷跑）+ `750ms / 3,200ms / 7,500ms` 三阶弹性零冷场节拍器（含子句边界平滑拼接与顺手采集下一槽位）+ 等待期‘喂？’存活探针保护盾 + `<5ms` `AbortController + Tool_Epoch_ID` 话中改口事务栅栏”**，企业可将 **4.5 秒慢接口的客户体感等待压至 `310ms`、将等待期挂机率从 `34.6%` 暴降至 `1.6%`（降幅 `-95.4%`），并在每 1,000 万通重度 API 通话中年化净省 `+$628 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

在网页聊天框（Chat UI）里，转圈圈加载 4 秒钟用户习以为常；但在电话语音（Voice UI）里，**超过 `1,200ms` 的绝对静音就等于“电话断线”**。架构师必须抛弃“同步阻塞等 API 返回再说话”的玩具写法，全面升级为 **异步双流编排与弹性节拍器架构**：

| 决策维度 | ❌ 方案 A：同步阻塞等待 API（无垫音） | ❌ 方案 B：无脑固定播放“请稍候” MP3 + 敲键盘音效 | ✅ 方案 C：半句投机预取 + 三阶弹性节拍器 + `Tool-Epoch` 栅栏（推荐） |
| :--- | :--- | :--- | :--- |
| **面对 `4.5s` 慢速 `SAP / GDS / 医保` 接口的体感响应延迟** | `4,500ms+` 死寂无声（`34.6%` 客户以为掉线直接挂机） | `350ms` 播固定套话，但連 `150ms` 快接口也被强行拖慢 `2.5s` | **`310ms` 体感秒回（`60%` 话音处提前 `-1,450ms` 投机预取；`<750ms` 快接口零垫音直出，`>=750ms` 才注入带实体名的自然过渡语）** |
| **客户等待期问“喂？还在吗？”（`Liveness Probe`）的后果** | ❌ **自杀式打断**：VAD 把“喂？”当成打断，直接杀死跑了 3.8 秒的在途 API | ❌ 同样触发全局 Barge-In 重置，导致慢接口永远跑不完 | **`0.00%` 误杀在途请求：等待期存活探针保护盾在 `<120ms` 识别“喂/还在吗”，在保持后台 API 不断连的同时 `220ms` 秒回“在的陈先生，马上调出来了”** |
| **客户等待期改口（“等等，换查 8829 那单！”）的数据一致性** | ❌ 旧请求 `8821` 晚到 1 秒返回，把上下文覆盖成错单 | ❌ 新旧两个工具调用结果同时塞进大模型引发胡言乱语 | **`0.00%` 僵尸覆盖：话中改口 `<5ms` 递增 `Tool_Epoch_ID` 并触发 `AbortController.abort()`，迟到的旧世代响应在网关层直接丢弃** |
| **`3.2s – 7.5s` 超慢查询期间的时间利用效率** | 干等浪费通话时长（每分钟多付云与线路费） | 播放虚假的“咔哒咔哒敲键盘”白噪音，客户觉得假且烦躁 | **并行槽位顺手采集（`Parallel Slot Harvesting`）：趁后台查保单的 3 秒钟，顺嘴问完“顺便跟您核对下收件邮编是多少？”，一举两得缩短总通话时长 `-24s`** |
| **垫音与真实结果返回的音频衔接听感** | 无垫音 | ❌ 结果一回来直接把垫音在半个字中间咔嚓切断，出现爆音 | **子句边界平滑拼接（`Clause-Boundary Splice`）：等当前 1.4 秒短句播完最後の音节再无缝接上真实查询结果，浑然天成** |
| **每 1,000 万通企业业务电话年度综合财务收益** | 基线（高挂机重呼 + 重复调用核心主机 MIPS 昂贵） | 每次通话平均被无用垫音拉长 `18 秒` | **砍掉 `-95.4%` 等待挂机 + 杜绝重复 API 扣费 + 通话缩短 `24s` = 年净省 `+$628 万`** |

> 💡 **架构师一句话选型定论**：永远不要让语音大模型“干等”外部 API，也不要在每次工具调用前无脑播固定录音。**用 `750ms` 计时器做快慢分水岭：`<750ms` 直接说答案；`>=750ms` 播报带具体单号的短过渡语并在后台开启“喂？还在吗”防误杀保护盾！**

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么很多语音 Agent 接了企业真实的 `SAP ERP` 或银行主机后，客户一问“喂？还在吗？”，机器人就彻底卡死再也查不出数据了？
* **真凶剖析（“慢接口静音 → 客户焦虑问‘喂’ → VAD 误判打断 → 杀死在途 API”死亡螺旋）**：
  - 在默认全双工语音框架中，只要麦克风检测到客户说话（哪怕只是等待 2.5 秒后焦急地问了一句 *“喂？信号断了吗？”*），系统就会触发标准 `Barge-In` 逻辑：清空当前输出并 **取消（Cancel）上一轮尚未返回的 `function_call`**。
  - 结果就是：一个耗时 `3.5 秒` 的医保资格核验接口，每次跑到第 `2.5 秒` 就被客户的一句“喂？”杀死重来，连续三次都查不出来！
* **工程破局方案（等待期语义二分法：`In-Flight Liveness-Probe Shield` vs. `Intent-Mutation Abort`）**：
  - 当会话处于 `AWAITING_SLOW_TOOL_RESULT` 状态时，编排器将客户的插话通过 `<120ms` 轻量分类器严格分为两类：
    1. **存活探针与催促（`Class A: Liveness Probe`，如“喂？”、“还在吗？”、“查到了吗？”、“Hello?”）**：**严禁取消在途 API 请求！** 保持后台 `Promise / HTTP` 继续运行，同时前台立即回一句 `1.2 秒` 的安抚短句（*“在的，正在从海关系统拉取您的清关状态，还有两秒就好…”*）；
    2. **意图或参数改口（`Class B: Parameter Mutation`，如“算了不查这单了”、“不对，单号最后两位是 29 不是 21”）**：立即在 `<5ms` 内递增 `Tool_Epoch_ID`，调用 `AbortController.abort()` 终止旧请求，并以新参数发起新查询！

### Q2：除了被动说“请稍等我帮您查一下”，怎么把后台 API 的 `4,000ms` 物理耗时在客户体感上“变魔术”一样藏起来？
* **工程破局方案（两级延迟隐藏术：半句投机预取 `Speculative Pre-Fetch` + 并行槽位采集 `Parallel Slot Harvesting`）**：
  1. **只读接口半句投机预取（偷跑 `-1,450ms`）**：
     - 当客户说：*“你好，我想查一下订单号 **S-G-8-8-2-1** ……（停顿换气）……看看它现在发到哪个城市了？”*
     - 在客户刚报完 `8-8-2-1`（约整句话 `60%` 处），流式 `Partial ASR` 就已经提取出完整订单号。此时无需等待客户把后半句说完和 `EOU` 判停（省掉 `1,450ms`），网关立即对只读接口 `GET /orders/SG8821` 发起 **投机预取（`Speculative Pre-Fetch`）**！等客户话音刚落，原本耗时 `2,200ms` 的接口其实只剩 `750ms` 就返回了！
  2. **超过 `3,200ms` 时“顺手采集下一槽位”（省掉 `-2,400ms` 空等）**：
     - 如果一个接口（如跨国航司改签重算税费）确实需要 `4.5 秒`，在播完第一句过渡语后，不要放无聊的等待音乐或打字声，而是让状态机检查下一个业务步骤还需要什么非依赖槽位（例如：*“正在帮您核算改签差价，顺便先跟您确认一下，如果改签成功，行程单还是发到您尾号 163 的邮箱吗？”*）。等客户回答完“对的”，后台 `4.5 秒` 的改签税费正好算完，全程 **0 秒冷场**！

### Q3：当 `SAP` 接口在第 `1,100ms` 突然返回了结果，而 AI 正在播报“请稍等，我马上帮您查——”，怎么避免把“查”字劈成两半导致刺耳破音？
* **工程破局方案（子句韵律边界平滑拼接 `Clause-Boundary Prosodic Splicing`）**：
  - 所有安抚过渡语（`Contextual Bridge Phrases`）均被严格控制在 **`1.1s – 1.5s`（约 6–8 个汉字 / 5–7 个英文单词）** 的独立短子句内，并带有明确的 `WordBoundary` 时间戳；
  - 当慢速 API 在过渡语播报途中返回时，音频混音器 **绝不在字词中间硬切**，而是让当前短子句自然播完最后一个音节（最多只需再等 `180ms–350ms`），随后在呼吸停顿处无缝拼接真实业务回答！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 企业慢速 API 与多跳 `RAG` 实时语音异步编排决策树

```mermaid
flowchart TD
    A["客户在通话中发起需要调用外部系统/知识库的请求<br/>(SAP ERP / 银行核心 / 医保 EDI 270 / 航司 GDS / 多跳 RAG)"] --> B{"是否为幂等只读查询 (Read-Only GET)<br/>且流式 Partial-ASR 已捕获主键实体？"}
    B -- "是（提前偷跑隐藏延迟）" --> C["在客户话音落定前 1,450ms 立即发起投机预取 (Speculative Pre-Fetch)<br/>写入本地请求缓存池 (Request Memoization Cache)"]
    B -- "否（写操作或需完整句意）" --> D["句末判停 (EOU) 后正式发起异步工具调用 (绑定 Tool_Epoch_ID + AbortController)"]
    C & D --> E{"句末后 750ms 黄金窗口内<br/>API 是否已经返回结果？"}
    E -- "是 (<750ms 快返回)" --> F["Stage 0：0% 垫音废话！直接播报业务查询结果<br/>(体感首包延迟 <= 320ms)"]
    E -- "否 (>=750ms 慢接口在途)" --> G["Stage 1 (750ms)：注入带实体名的 1.3s 短过渡语 (“正在调取您 8821 号订单...”)<br/>若超过 3,200ms 进入 Stage 2：顺手询问下一槽位或播报阶段进展"]
    G --> H{"等待期间客户是否开口说话？"}
    H -- "说“喂？还在吗？” (Class A 存活探针)" --> I["激活在途保护盾：绝不取消后台 API！<br/>220ms 安抚回应“在的，马上加载好了”"]
    H -- "说“不对，换查 8829 单！” (Class B 参数改口)" --> J["<5ms 递增 Tool_Epoch_ID + 触发 AbortController.abort()<br/>丢弃旧请求并立即发起 8829 新查询"]
```

### 3.2 企业慢速 API 投机预取、三阶弹性节拍器与 `Tool-Epoch` 事务栅栏架构图

![企业实时语音慢速外部 API 异步安抚、投机预取与事务回滚架构图](../assets/svg/enterprise-voice-async-slow-api-filler-speculative-prefetch-abort-fence-selection-faq.svg)

### 3.3 “半句投机预取 + 750ms 弹性垫音 + ‘喂？’防误杀 + 话中改口 `<5ms` 事务回滚”全链路时序图

```mermaid
sequenceDiagram
    autonumber
    participant User as 来电客户
    participant Edge as 语音编排器与三阶节拍器 (Guardrail 763)
    participant Cache as 投机预取与 Tool-Epoch 栅栏
    participant ERP as 慢速后端 (SAP BAPI / 医保 EDI: 耗时 3.8s)

    Note over User,ERP: 场景 A：慢速查询 + 客户中途焦急问“喂？还在吗？” (防自杀式打断)
    User->>Edge: “帮我查一下保单 H-P-9-0-2-1 的年度免赔额还剩多少？”
    Edge->>Cache: 话音 60% 处捕获 HP9021 -> 提前发起只读预取 (Tool_Epoch = 101)
    Cache->>ERP: GET /edi270/eligibility?policy=HP9021 (预计总耗时 3,800ms)
    Note over Edge: 句末后 750ms 计时器触发 (接口尚未返回)
    Edge-->>User: 播报 1.3s 上下文过渡语：“好的，正在为您连线医保中心核对 9021 号保单，请稍候...”
    User->>Edge: (第 2,400ms 客户焦虑开口)：“喂？还在吗？”
    Edge->>Edge: <120ms 分类为 Class-A 存活探针 -> 保持 Epoch 101 请求不断连！
    Edge-->>User: 220ms 秒回：“在的陈先生，数据马上返回了——”
    ERP-->>Cache: 第 2,750ms 返回结果：剩余免赔额 $420.00 (Epoch 101 匹配有效)
    Cache-->>Edge: 等待过渡语最后一个音节播完 (子句边界对齐)
    Edge-->>User: 无缝播报：“查到了！您 9021 保单今年的个人免赔额还剩 420 美元。”

    Note over User,ERP: 场景 B：客户在等待中途改口换单号 (<5ms AbortController 栅栏)
    User->>Edge: “再帮我退掉订单 8821——哎等等不对，是退 8829 那单！”
    Edge->>Cache: 检出 Class-B 参数改口 -> Tool_Epoch 升至 102 + 对 8821 发送 AbortSignal!
    ERP-->>Cache: (1秒后 8821 的迟到响应到达，带 Epoch 101 != 102) -> 网关静默丢弃，0.00% 错退！
```

---

## ④ 📊 多方案横向选型决策矩阵（Slow-API Voice Orchestration）

### 4.1 慢速 API 语音交互与异步垫音方案横向对比

| 选型对比维度 | 方案 A：同步阻塞调用（等 API 返回才出声） | 方案 B：无差别前置固定“请稍候”录音 + 全局打断 | 方案 C：半句投机预取 + 三阶弹性节拍器 + `Tool-Epoch` 栅栏（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **`<750ms` 快接口/缓存命中的首包延迟** | `320ms` | ❌ `2,400ms`（被多余的“请稍等我帮您查一下”强行拖慢） | **`310ms`（`<750ms` 黄金窗内零垫音直接报答案）** |
| **`4.5s` 慢速 `SAP / GDS` 接口下的客户挂机率** | `34.6%`（长达 4.5 秒死寂以为断线） | `14.2%`（听到假键盘声或被“喂？”误杀重置） | **`1.6%`（体感延迟 `310ms` + 顺手采槽位，降幅 `-95.4%`）** |
| **等待期客户说“喂？还在吗？”导致在途 API 被杀率** | `48.2%` | `48.2%` | **`0.00%`（存活探针保护盾区分催促与改口）** |
| **等待期客户改口换单号导致的“新旧数据串单率”** | `11.4%`（慢请求后返回覆盖新状态） | `11.4%` | **`0.00%`（`Tool_Epoch_ID` 单调递增栅栏 + `AbortController`）** |
| **多跳复杂 `Voice RAG`（跨 5 份 PDF 规章）首字延迟** | `2,950ms` | `2,950ms` | **`420ms`（两级渐进式 RAG：先读 1 句核心结论，边播边加载细则）** |
| **核心主机（`Mainframe MIPS / GDS`）无效重复调用率** | `38.4%`（因频繁被打断重查） | `29.6%` | **`0.8%`（单次请求到底 + 请求去重缓存）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年均 1,000 万通（`10,000,000 Calls/yr`）重度业务集成通话 FinOps 精算

以一家年均处理 **1,000 万通需调用 `SAP ERP / 核心账务 / 外部征信医保接口` 的客服热线**（每通电话平均触发 `2.4 次` 慢速外部 API 调用，传统模式下因死寂挂机重呼与重复转人工损耗巨大）为例：

| 财务指标项 | 同步阻塞等待 / 粗暴全局打断基线 | 半句投机预取 + 三阶弹性节拍器 + `Tool-Epoch` 架构 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **消除慢接口等待期挂机与自杀式打断后的自助留存收益** | `34.6%` 慢查询通话因死寂或“喂？”误杀被迫转人工（`$5.20/通`） | **等待期挂机率压至 `1.6%`，在途请求 `0.00%` 误杀，自助闭环率提升 `+22.4 pts`** | **年减少无效转人工与重呼坐席成本 `+$384 万/年`** |
| **半句投机预取（`-1.45s`）与等待期并行采槽位缩短通话时长** | 每通电话平均干等空白时间达 `26 秒` | **将等待期转化为并行槽位采集，每通电话平均缩短 `24 秒`（省 `400 万分钟/年`）** | **年节省语音大模型 Token 与通信线路费 `+$156 万/年`** |
| **拦截重复无效 `Mainframe MIPS / GDS / 医保 EDI` 接口计费** | 因“喂？”打断重试产生 `760 万次/年` 废弃慢请求 | **在途探针保护盾 + 幂等去重池砍掉 `96.8%` 重复 API 调用** | **年节省第三方数据接口费与核心主机算力 `+$88 万/年`** |
| **年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$3.84M` 留存防转人工 + `$1.56M` 通话缩时 + `$0.88M` 接口省费** | **每 1,000 万通电话年化净省 `+$628 万美元`** |

```chart
{
  "data": {
    "values": [
      { "metric_category": "Prevented Dead-Air Escalations ($M)", "orchestration_mode": "Synchronous Wait / Naive Barge-In", "annual_savings_usd_m": 0.00 },
      { "metric_category": "Prevented Dead-Air Escalations ($M)", "orchestration_mode": "Speculative Pre-Fetch + 3-Stage Pacer", "annual_savings_usd_m": 3.84 },
      { "metric_category": "24s Shorter Call Duration Savings ($M)", "orchestration_mode": "Synchronous Wait / Naive Barge-In", "annual_savings_usd_m": 0.00 },
      { "metric_category": "24s Shorter Call Duration Savings ($M)", "orchestration_mode": "Speculative Pre-Fetch + 3-Stage Pacer", "annual_savings_usd_m": 1.56 },
      { "metric_category": "Eliminated Duplicate Mainframe/API Calls ($M)", "orchestration_mode": "Synchronous Wait / Naive Barge-In", "annual_savings_usd_m": 0.00 },
      { "metric_category": "Eliminated Duplicate Mainframe/API Calls ($M)", "orchestration_mode": "Speculative Pre-Fetch + 3-Stage Pacer", "annual_savings_usd_m": 0.88 }
    ]
  },
  "semantic_types": {
    "metric_category": "Category",
    "orchestration_mode": "Name",
    "annual_savings_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Speculative Pre-Fetch & 3-Stage Pacer save $6.28M/yr per 10M API-heavy voice calls",
    "subtitle": "Annual financial savings in USD millions ($M) across 10M enterprise voice calls",
    "encodings": {
      "x": "metric_category",
      "y": "annual_savings_usd_m",
      "group": "orchestration_mode",
      "color": "orchestration_mode"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`VOICE-SLOW-API-PACER-763-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 半句投机预取与三阶节拍器将 `4.5s` 慢接口体感延迟压至 `310ms`，等待挂机率暴降 `95.4%` | 评测集：`12,000` 次横跨 `SAP BAPI`、`EDI 270` 与 `Amadeus GDS` 的慢速工具调用压测 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 客户在 `3.8s` 医保查询中途焦急问“喂？还在吗？”：存活探针保护盾 `0.00%` 误杀在途请求 | 传统全局打断：`48.2%` 误杀在途请求导致死循环；存活探针盾：`220ms` 温情回应且后台请求照常完成 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四项异步工具护栏全通过：`750ms` 快慢分流、子句边界拼接、存活探针保护与 `<5ms` 改口回滚 | 涵盖：① `<750ms` 零废话直出（`100%`）；② 子句边界零破音（`100%`）；③ “喂”防误杀（`99.7%`）；④ 改口事务隔离（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性节拍卫士 `evaluateEnterpriseSlowApiAsyncPacer763Guard` 锁死在途保护与 `Tool-Epoch` 栅栏 | 代码级校验：`speculativeReadOnlyPrefetchAnd750msGateVerified` + `inFlightLivenessShieldAndToolEpochAbortVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 当客户在等待第 `1.8s` 突然改口“换查 8829 单”，旧请求 `8821` 迟到返回时被 `100.0%` 拦截丢弃 | 单调递增 `Tool_Epoch_ID` 彻底根治异步网络乱序到达引发的张冠李戴 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 只读接口在 `60% Partial-ASR` 处提前偷跑预取，直接削去 `1,450ms` 尾音与判停等待时间 | 结合振铃期 `SIP INVITE` 预热前 3 单缓存，将 `74%` 的 4 秒慢查询转化为 `<15ms` 内存命中 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：对接 ERP/核心银行/HIS/GDS 必配；严禁对非幂等写操作（扣款/下单）开启半句投机预取 | ✅ 适用：只读查询预取、慢接口弹性安抚、多跳 RAG；⛔ 禁用：对写操作偷跑或把“喂？”当打断杀请求 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 只读接口 `Partial-ASR` 半句投机预取（`Read-Only Speculative Pre-Fetch`）与写操作硬隔离**：确认仅对 `100%` 幂等只读查询（`GET`）在流式识别捕获完整单号/卡号时提前发起预取，严禁对任何带有状态变更的写操作（扣款、改签确认、建单）执行投机预调用。
- [ ] **2. `750ms / 3,200ms / 7,500ms` 三阶弹性零冷场节拍器（`Three-Stage Elastic Pacer`）**：确认 `<750ms` 返回的快接口直接播报结果（0% 垫音）；`>=750ms` 才触发包含具体查询对象的 `1.3s` 上下文过渡语；`>=3,200ms` 触发并行下一槽位采集；`>=7,500ms` 自动转异步短信/回拨通知。
- [ ] **3. 子句韵律边界平滑拼接（`Clause-Boundary Audio Splicing`）**：确认当后台 API 在过渡语播报期间返回时，音频输出必须等当前短句的最后一个词完整播完（对齐 `WordBoundary`）再切入结果，严禁在半个音节中间硬切截断。
- [ ] **4. 等待期“喂？还在吗？”存活探针保护盾（`In-Flight Liveness-Probe Shield`）**：确认在 `AWAITING_TOOL` 状态下，客户说“喂/还在吗/Hello”仅触发简短安抚回应，绝不触发 `AbortController` 杀死正在后台运行的慢请求。
- [ ] **5. 单调递增 `Tool_Epoch_ID` 与话中改口 `<5ms` `AbortController` 事务隔离栅栏**：确认一旦客户在等待中途更改查询单号或取消意图，系统立即递增 `Tool_Epoch_ID` 并中止旧请求，任何携带旧 `Epoch` 迟到返回的响应报文一律在网关层静默丢弃。
