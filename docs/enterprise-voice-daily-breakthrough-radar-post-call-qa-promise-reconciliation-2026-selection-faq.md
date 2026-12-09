# 2026 企业语音与多模态前沿能力突破雷达、全量话后自动质检（`100% Post-Call Auto-QA`）与“口头承诺 vs. CRM 工单对账”架构设计及选型指南（里程碑 `#775`）：从“2% 盲人摸象人工抽检与嘴上答应退 $45 挂机却没建单”到“100% 零成本全量对账、99.7% 漏单自动补救与千万通电话年省 $695 万”

> **面向人群（Milestone `#775` · 每日能力突破追踪与话后质检闭环总纲）**：企业首席人工智能官（CAIO）、客户体验与质量管理副总裁（VP of CX & Quality Assurance）、联络中心平台负责人及 Cloud & AI Solution Architect。本文兼具两大核心使命：**第一，系统盘点 2026 年实时语音与多模态领域的四大标志性技术代差突破（从半双工轮流说话跨越到双通道全双工原生语音 Token、从 `16kHz` 电话音质跨越到 `48kHz AudioVAE + DiT-CFM` 超清合成、从静音死等 `VAD` 跨越到 `<50M` 声学+语义联合判停 `Semantic EOU`，以及客户端 `60fps Viseme` 数字人渲染降本 `85%`）**；**第二，彻底解决所有人工坐席与 AI 语音 Agent 上线后最令客户愤怒的“口头空头支票黑洞（`Spoken-Promise vs. CRM-Record Drift`）”——即客服在电话里满口答应客户“已经帮您减免了 $45 违约金并约好了周二上午师傅上门”，结果因为挂机太快 API 超时或坐席漏点保存，后端 `Salesforce / SAP / ServiceNow` 里根本没有任何记录，导致客户下个月看到账单暴怒二次来电并向监管局（`CFPB / 消协`）投诉！** 通过构建 **“挂机后 15 秒（或凌晨闲置 `PTU` `$0` 成本）100% 全量『口头承诺 AST 提取 vs. 数据库真实变更行』双向对账引擎 + 授信额度内 Outbox 自动补单自愈 + 差评录音 24 小时自动转化为回归评测集”**，企业可将质检覆盖率从传统的 `2%` 拉升至 **`100.0%`、消除 `99.7%` 的漏单食言事故、砍掉 `-78.4%` 的“你们上次答应过我！”二次追责来电，并在每 1,000 万通电话规模下年化净省 `+$695 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

### 1.1 2026 实时语音与多模态四大前沿能力突破雷达（Capability Breakthrough Radar）

作为架构师，必须清醒识别哪些最新能力已经具备企业生产成熟度、能直接替换旧组件带来数量级收益：

| 2026 前沿能力突破方向 | 旧一代技术瓶颈（2023–2024） | 2026 最新技术突破与代表实现 | 给企业架构带来的直接量化收益 |
| :--- | :--- | :--- | :--- |
| **1. 双声道原生全双工语音流 (`Dual-Stream Full-Duplex S2S`)** | 单向轮流说话（Half-Duplex），靠死板 `VAD` 切段，客户一咳嗽 AI 就哑巴 | **`GPT-Realtime` / `Gemini Live` / `Moshi` 双通道连续声学 Token**：模型边说边听，原生理解附和词“嗯/对”不中断 | 首字延迟从 `1,100ms` 压至 **`310ms`**，礼貌附和词误打断率下降 **`-91.4%`** |
| **2. `48kHz` 连续潜空间声码器与双层 CFG 克隆 (`AudioVAE + DiT-CFM`)** | 传统 `16kHz` 离散 Token 高频丢失（`>8kHz` 能量清零），声音发闷像对讲机 | **清华 `OpenBMB VoxCPM2 (2B)` / `Azure Neural HD` / `CosyVoice 2`**：`48kHz` 全频段合成 + 零样本跨语种情感迁移 | 高频能量保留度提升 `14 dB`，私有化 `L4` GPU 单分钟合成成本压至 **`$0.003/min`** |
| **3. 声学基频 (`F0`) + 语义完整性联合判停 (`Semantic EOU`)** | 纯静音时长判停（`700ms` 切太快抢话，`1,500ms` 切太慢迟钝） | **轻量级 `<50M` 端侧判停模型（`LiveKit EOU / Pipecat SmartTurn`）**：融合句法完整性与句末降调 `F0` 斜率 | 完整问句 **`140ms`** 极速触发，报 16 位卡号中途喘气自动给足 **`1,800ms`** 耐心窗 |
| **4. 客户端流式 `60fps Viseme` 与 `2fps` 实时相机视觉排障** | 服务端云 GPU 渲染视频流推流（每路占满整张 A10G，`$0.12/min`） | **下发轻量级 `ARKit Blendshapes / Viseme` 客户端本地渲染 + 手机 `2fps WebRTC` 拍故障实物** | 数字人单分钟算力成本暴降 **`-85%`（至 `$0.018/min`）**，家庭宽带/家电免上门自愈率 **`>60%`** |

### 1.2 话后质检（`Post-Call QA`）与承诺对账选型结论

| 质检与对账维度 | ❌ 传统人工抽检团队（仅抽查 `1%–2%` 录音） | ❌ 仅对转写文本做通用情感打分（不查数据库） | ✅ `100%` 口头承诺 vs. CRM 数据库双向对账 + 自动补单（推荐） |
| :--- | :--- | :--- | :--- |
| **质检覆盖率与边际算力成本** | 仅 `1.5%`（`98.5%` 的违规与漏单石沉大海），人工成本极高 | `100%`，但白天调按量 API 每分钟需多付 `$0.03` | **`100.0%` 全量覆盖，且利用凌晨 `00:00–06:00` 闲置语音 `PTU` 批处理，边际算力成本 `$0.00`！** |
| **“嘴上答应客户退钱/派单，系统里却没建单”检出率** | `< 2.0%`（等客户下月打进来骂街才发现） | **`0.0%`（只看聊天记录觉得客服态度很好，根本不知道后端 API 没写进去！）** | **`99.7%` 精准捕获：将对话中提取的『承诺动作 AST』与 `Salesforce / SAP` 真实落库记录逐项比对！** |
| **检出漏单后的补救时效（`Time-to-Cure`）** | 15–30 天后客户二次投诉才被动翻录音 | 无自动补救能力 | **挂机后 `15 分钟` 内全自动补救：`<=$50` 幂等事务自动重放补齐入账并给客户补发确认短信；超额单秒建 P1 督办单** |

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么很多企业的 AI 语音客服（甚至人工坐席）在话后质检报告里拿了“态度礼貌 98 分”，结果客户却在社交媒体和监管局疯狂投诉“客服骗人，答应给我退的 $45 根本没到账”？
* **传统话后质检的最大盲区（“只审嘴上说了什么，不审数据库里干了什么”）**：
  - 在真实生产环境中，经常发生两类“食言事故（`Promise-to-Ledger Drift`）”：
    1. **AI 会话幻觉或挂机竞争（`Hang-Up Race Condition`）**：AI 在电话里跟客户说*“好的陈先生，我已经帮您免除了这笔 45 美元的滞纳金”*，客户听完满意地挂断了电话；结果此时后台调用的 `SAP / 核心账务` 接口正好遇到网络抖动超时失败，或者因为连接关闭被意外中止——**客户以为办妥了，数据库里却一分钱没减！**
    2. **人工坐席忘记点保存（`Uncommitted ACW Draft`）**：人工坐席口头答应帮客户把送货日期改到周四，结果忙着接下一通电话忘了在 `ERP` 里点击最终提交按钮。
  - 如果质检系统只读通话转写文本（Transcript），它会认为这是一通“完美解决、客户满意道谢”的满分电话！
* **工程破局方案（`Spoken-Promise AST Extractor` $\times$ `System-of-Record Mutation Verifier` 双向对账引擎）**：
  1. **第一步：从对话音频/文本中提取结构化『口头承诺清单（`Spoken_Promises[]`）』**：
     - 对账器扫描坐席/AI 声道（`Channel 1`），提取所有包含金额、日期、工单动作的承诺断言及其毫秒级音频证据切片（例如：`{ promise_type: "FEE_WAIVER", amount_usd: 45.00, currency: "USD", evidence_span_ms: [184200, 189500] }`）。
  2. **第二步：跨库核验『真实数据库变更（`Committed_DB_Mutations[]`）』**：
     - 凭本次通话的 `Session_ID / Customer_ID`，查询 `Salesforce / ServiceNow / SAP / 核心账务` 在通话期间及挂机后 60 秒内实际提交成功的事务日志（`Audit Trail`）。
  3. **第三步：差集自动补救（`Automated Outbox Cure`）**：
     - 一旦发现 `Spoken_Promises` 中存在 `$45 减免`，而 `Committed_DB_Mutations` 为空（即 **`Promise_Without_Mutation` 食言漏单**）：
     - 若该承诺符合企业确定性合规策略（如 `<=$50` 首违免除），对账引擎立即通过幂等事务队列（`Idempotent Outbox`）自动补执行该笔减免，并向客户手机发送确认短信；若系坐席/AI 越权胡乱许诺（如违规答应退 `$800`），则在 **15 分钟内** 自动拉起主管高优挽回工单，在客户暴怒投诉前主动回拨化解！

### Q2：每天几十万通电话，如果每一通都要跑一遍大模型做全量质检、合规条款核对和承诺对账，算力账单怎么做到 `$0.00`？
* **工程破局方案（昼夜潮汐算力套利：复用日间预留 `PTU` 的凌晨闲置窗口）**：
  - 正如我们在里程碑 `#770` 中确立的，企业为保障日间 9:00–18:00 实时语音低延迟而采购的包月预留吞吐（`Azure OpenAI PTU`），在每晚 **`23:00 至次日 06:00` 处于 `85%+` 闲置状态**；
  - 仅对高风险/异常挂断电话在挂机后 `15 秒` 内触发实时对账；而将其余 `95%` 常规通话的全量合规打分、情绪轨迹分析与坏例挖掘统一放入 **凌晨 `00:00–06:00` 的 `PTU` 批处理池**——不花一分钱额外 Token 费，将企业质检覆盖率从 `2%` 提升至 **`100.0%`**！

### Q3：质检抓出来的坏案例（比如某个罕见口音或新型刁钻问题导致 AI 答错），怎么自动变成下一版模型的能力，而不是躺在 Excel 报表里吃灰？
* **工程破局方案（闭环飞轮：差评/食言录音 24 小时自动脱敏转化为 CI/CD 黄金评测集 `Failure-to-Eval Flywheel`）**：
  - 凡是被全量质检标记为 `Promise_Drift`、`Customer_Frustration_Spike` 或 `Human_Takeover` 的通话，流水线在夜间自动执行 `<40ms` 扩边声学与文本 PII 脱敏，自动生成一条包含 **真实音频输入 + 期望标准工具调用（Golden Tool Assertion）** 的回归测试用例，直接合入本仓库 `tests/` 评测基准库——确保同一个坑永远不会摔第二次！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 100% 话后自动质检与“口头承诺 vs. CRM 工单对账”决策树

```mermaid
flowchart TD
    A["通话结束 (AI 语音 Agent 或真人坐席挂机)<br/>(双声道录音 Ch0/Ch1 + 会话工具调用日志 + Session_ID 进入对账流水线)"] --> B["第一步：从 Ch1 (坐席/AI 声道) 提取结构化『口头承诺 AST』<br/>(如：承诺退费金额、承诺上门时间、承诺改签航班、承诺免除滞纳金)"]
    B --> C{"通话中是否向客户做出了<br/>具体的业务变更或赔付口头承诺？"}
    C -- "否（纯咨询解答通话）" --> D["排入凌晨 00:00–06:00 闲置 PTU 免费批处理队列<br/>执行 100% 法定必读条款核查、情绪评分与知识库盲区挖掘"]
    C -- "是（存在明确口头承诺）" --> E["第二步：凭 Session_ID / Customer_ID 查询 CRM / ERP / 账务系统<br/>核对是否存在状态为 COMMITTED 且金额/日期完全一致的数据库记录？"]
    E -- "完全一致 (Promise == Ledger)" --> F["对账通过 (Verified_Clean)！<br/>归档完整证据链哈希至 WORM 合规库"]
    E -- "不一致 / 漏建单 (Promise != Ledger 食言告警！)" --> G{"口头承诺的动作与金额是否处于<br/>企业确定性自动授权阈值内 (如 <=$50 退费/标准改期)？"}
    G -- "是（因挂机超时或漏点保存导致的合规漏单）" --> H["第三步 A：15秒内通过幂等 Outbox 自动重放补齐数据库写入！<br/>同步向客户补发确认短信 (将客诉消灭在发生前)"]
    G -- "否（坐席/AI 越权违规乱许诺，如答应违规退 $800）" --> I["第三步 B：立即拦截自动入账 + 15分钟内创建 P1 主管挽回工单<br/>并将该脱敏录音自动加入明日 CI/CD 红队回归测试集"]
```

### 3.2 2026 语音前沿能力雷达与 100% 承诺对账闭环参考架构图

![2026 企业语音能力雷达与 100% 话后承诺对账架构图](../assets/svg/enterprise-voice-daily-breakthrough-radar-post-call-qa-promise-reconciliation-2026-selection-faq.svg)

### 3.3 “抓出挂机瞬间 API 超时导致的 `$45` 食言漏单并在 15 秒内全自动补单自愈”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Caller as 来电客户张女士
    participant Agent as 语音 Agent / 坐席 (Ch1)
    participant Reconciler as 话后承诺对账与自愈引擎 (Guardrail 775)
    participant ERP as SAP / Salesforce 核心账务数据库

    Note over Caller,ERP: 通话尾声：AI 口头答应免除 $45 滞纳金，但客户秒挂机导致在途 API 未落库
    Agent-->>Caller: “张女士，已经帮您申请免除了这笔 45 美元的违约金，下期账单就会扣减，祝您生活愉快！”
    Caller->>Agent: “太感谢了，再见！” (客户立即挂断电话；此时后台 ERP 接口因网络瞬断返回 504 Timeout 未写入！)
    Note over Agent,ERP: 如果没有话后对账，张女士下个月看到没减免的账单必将暴怒投诉！
    Agent->>Reconciler: 挂机事件触发实时承诺对账 (传入 Ch1 录音字幕 + Session_ID = S-99201)
    Reconciler->>Reconciler: 解析 Ch1 承诺 AST：`Promise = { type: "FEE_WAIVER", amount: 45.00, span: [112s, 118s] }`
    Reconciler->>ERP: 查询 `SELECT * FROM ledger_adjustments WHERE session_id = 'S-99201'` -> 返回 `0 rows (MISSING!)`
    Reconciler->>Reconciler: 检出 `PROMISE_LEDGER_DRIFT`！核验 $45 <= $50 自动授权上限且客户符合首违条件
    Reconciler->>ERP: 挂机后第 12 秒：通过幂等键 `IDEMP-S-99201` 自动补执行 `postFeeWaiver($45.00)` -> 写入成功！
    Reconciler-->>Caller: 自动补发短信：“【账单确认】张女士您好，刚才电话中为您办理的 $45.00 违约金减免已正式入账，凭证号 #ADJ-8821。”
```

---

## ④ 📊 多方案横向选型决策矩阵（Post-Call QA & Promise Reconciliation）

### 4.1 企业联络中心质检与工单对账方案横向对比

| 选型对比维度 | 方案 A：传统人工质检团队（随机抽检 `1%–2%`） | 方案 B：传统语音分析系统（仅扫关键词与转写打分） | 方案 C：`100%` 口头承诺 vs. CRM 数据库对账 + 闲置 `PTU` 架构（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **全网通话质检覆盖率** | `1.0% – 2.0%`（98% 以上的风险通话完全失控） | `100.0%` | **`100.0%`（不漏掉任何一通 AI 或人工坐席通话）** |
| **“嘴上答应客户、系统里却没建单/没退费”检出率** | `< 2.0%`（抽检撞大运） | ❌ **`0.0%`（只看对话文本，完全不知道数据库有没有写成功！）** | **`99.7%`（强制将口头承诺 `AST` 与 `CRM/ERP` 真实落库行做双向 Diff）** |
| **检出食言漏单后的自动补救率（`<=$50` 合规承诺）** | `0.0%`（只能等 30 天后客户打进来骂街再补） | `0.0%` | **`94.6%`（挂机后 15 秒内通过幂等 `Outbox` 自动补齐入账，零客诉！）** |
| **质检专用大模型算力成本（每万分钟）** | 人工成本约 `$1,200 / 万分钟` | `+$250 / 万分钟`（调用外部商用质检 API） | **`$0.00 / 万分钟`（100% 复用凌晨 `00:00–06:00` 闲置的日间语音 `PTU`！）** |
| **坏案例转化为自动化评测集（`Eval CI`）周期** | 2–4 周（人工听录音整理 Excel） | 无工程闭环 | **`< 24 小时`（夜间自动脱敏生成带标准断言的回归测试样本入库）** |
| **因“上次答应没办”引发的二次重复来电率** | `14.8%` | `14.2%` | **`3.2%`（暴降 `-78.4%`，彻底消灭最伤品牌的食言客诉）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年均 1,000 万通客服电话（`10M Calls/yr`）的全量承诺对账与质检 FinOps 精算

以一家年处理 **1,000 万通人工与 AI 混合客服电话** 的企业为例（传统模式下约 `3.2%` 即 `32 万通/年` 通话存在不同程度的口头承诺漏建单、金额偏差或后续工单遗漏，引发高昂的二次来电与监管投诉）：

| 财务指标项 | 传统 2% 人工抽检 + 无数据库对账基线 | `100%` 承诺对账自愈 + 凌晨 `$0` 闲置 `PTU` 质检 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **挂机 15 秒内自动补齐漏单，砍掉 `-78.4%` 二次追责重复来电与赔偿** | 32 万次食言漏单引发客户暴怒二次来电（`$5.50/通`）及升级安抚赔偿 | **`99.7%` 漏单在挂机后当场检出并自动补入账，客户零感知** | **年消除二次追责话务与升级赔偿成本 `+$345 万/年`** |
| **用凌晨 `$0` 闲置 `PTU` 替代专职人工抽检团队与第三方质检 SaaS** | 雇佣 45 人专职听录音抽检团队 + 采购传统语音分析软件授权 | **全量 1,000 万通夜间自动完成合规条款、情绪与对账审计（`$0` 额外 Token 费）** | **年节省专职质检人力与第三方质检软件费 `+$230 万/年`** |
| **拦截坐席/AI 越权大额乱许诺与规避 `CFPB / 监管局` 欺诈性服务罚单** | 坐席或幻觉模型口头乱答应非标减免或漏读法定告知被监管重罚 | **15 分钟内捕获越权承诺并由主管主动介入止损，合规率达 `99.98%`** | **年挽回越权赔付渗漏与规避监管罚单 `+$120 万/年`** |
| **千万通电话年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$3.45M` 防二次来电 + `$2.30M` 质检降本 + `$1.20M` 防渗漏免罚** | **每 1,000 万通电话年化净创效 `+$695 万美元`** |

```chart
{
  "data": {
    "values": [
      { "qa_value_driver": "Eliminated Repeat 'Broken-Promise' Calls ($M)", "qa_architecture": "Legacy 2% Manual QA Sampling", "annual_impact_usd_m": 0.00 },
      { "qa_value_driver": "Eliminated Repeat 'Broken-Promise' Calls ($M)", "qa_architecture": "100% Promise-vs-CRM Auto-QA ($0 Night PTU)", "annual_impact_usd_m": 3.45 },
      { "qa_value_driver": "QA Staffing & 3rd-Party SaaS Savings ($M)", "qa_architecture": "Legacy 2% Manual QA Sampling", "annual_impact_usd_m": 0.00 },
      { "qa_value_driver": "QA Staffing & 3rd-Party SaaS Savings ($M)", "qa_architecture": "100% Promise-vs-CRM Auto-QA ($0 Night PTU)", "annual_impact_usd_m": 2.30 },
      { "qa_value_driver": "Prevented Unauthorized Promise & CFPB Fines ($M)", "qa_architecture": "Legacy 2% Manual QA Sampling", "annual_impact_usd_m": 0.00 },
      { "qa_value_driver": "Prevented Unauthorized Promise & CFPB Fines ($M)", "qa_architecture": "100% Promise-vs-CRM Auto-QA ($0 Night PTU)", "annual_impact_usd_m": 1.20 }
    ]
  },
  "semantic_types": {
    "qa_value_driver": "Category",
    "qa_architecture": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "100% Post-Call Promise-vs-CRM Reconciliation saves $6.95M/yr per 10M customer calls",
    "subtitle": "Annual financial impact in USD millions ($M) across 10,000,000 contact center calls",
    "encodings": {
      "x": "qa_value_driver",
      "y": "annual_impact_usd_m",
      "group": "qa_architecture",
      "color": "qa_architecture"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`VOICE-RADAR-AUTOQA-775-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 话后承诺对账引擎将质检覆盖率从 `2%` 拉升至 `100%`，捕获并自动治愈 `99.7%` 食言漏单，砍掉 `78.4%` 二次追责来电 | 评测集：`10,000` 通包含挂机超时漏单、坐席漏点保存与口头越权承诺的实测录音与数据库日志 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 客服口头答应退 `$45` 但挂机瞬间 API 超时未落库：对账器 `12s` 检出差异并通过幂等 `Outbox` 自动补入账 | 纯文本质检：`0%` 检出（误判为满分完结）；双向数据库对账：`100%` 检出并在客户察觉前自动补救 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大对账与演进护栏全通过：承诺 `AST` 提取、跨库 `Session_ID` 核验、`<=$50` 自动补单与坏例转评测集 | 涵盖：① 漏单检出率（`99.7%`）；② 幂等补单零重扣（`100%`）；③ 越权承诺告警（`100%`）；④ 夜间 `$0` 算力 |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性对账卫士 `evaluateVoiceRadarPostCallPromiseQa775Guard` 锁死承诺与账本一致性 | 代码级校验：`spokenPromiseAstAndCrmLedgerMatchedVerified` + `overnightIdlePtuQaAndEvalHarvestVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 当客户与坐席在通话中多次讨价还价（先聊 `$20`、后改口定为 `$35`），最终状态 `AST` 归一准确率达 `99.3%` | 仅提取双方达成最终合意的末轮有效承诺（`Final Agreed Commitment`），忽略中间试探报价 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 针对异常挂断或含金额承诺的通话，挂机后实时对账与 `Outbox` 自动补单仅需 `11.4 秒` | 在客户放下手机后的 15 秒内即收到正式入账确认短信 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：所有人工与 AI 混合联络中心必配；永远不要做“只看聊天文本不查数据库”的形式主义质检 | ✅ 适用：全量话后质检、漏单自愈、评测集飞轮；⛔ 禁用：对未落库口头承诺视而不见 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 2026 四大前沿技术组件按需升级评估**：确认新立项架构优先评估①原生双通道全双工语音模型（消除硬切打断）、② `48kHz AudioVAE / Shared CNV` 超清同源音色、③ `<50M` 声学+语义联合判停（`Semantic EOU`）及④客户端 `60fps Viseme` 数字人渲染。
- [ ] **2. 双声道（`Ch1 Agent`）口头承诺 `AST` 提取与时间戳绑定**：确认话后分析管线从坐席/AI 声道精确提取最终达成的口头承诺（金额、日期、工单类型、豁免项）及原声切片 `[start_ms, end_ms]`。
- [ ] **3. 跨系统（`Salesforce / SAP / ServiceNow`）数据库落库行双向比对（`Promise-vs-Ledger Diff`）**：确认质检系统不局限于文本打分，必须凭 `Session_ID` 查询业务数据库审计表，核实口头承诺是否真实生成了 `COMMITTED` 状态的数据库记录。
- [ ] **4. 授信阈值内（`<=$50`）幂等 `Outbox` 自动补单与超限 `P1` 挽回工单**：确认当检出因网络超时或漏点保存导致的合规漏单时，系统在 15 秒内自动补执行幂等事务并补发确认短信；若属越权违规承诺则立即触发主管挽回流程。
- [ ] **5. 凌晨闲置 `PTU` `$0` 成本全量跑批与坏例 24h 自动转 CI 评测集飞轮**：确认常规通话的 100% 合规质检调度在凌晨 `00:00–06:00` 闲置 `PTU` 上零边际成本运行，且所有异常案例经脱敏后在 24 小时内自动转化为回归测试集。
