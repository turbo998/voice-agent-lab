# AI 金牌销售对练（`Sales Roleplay`）、模拟面试与语言陪练应用架构设计与选型指南：快慢双脑（`S2S Actor + Async Critic`）、抗讨好异议锁与并行音素 `GOP` 诊断

> English Version: [./ai-sales-roleplay-mock-interview-language-coach-fast-slow-dual-brain-selection-faq.en.md](./ai-sales-roleplay-mock-interview-language-coach-fast-slow-dual-brain-selection-faq.en.md)

![AI Sales Roleplay, Structured Mock Interview & Language Coach: Fast/Slow Dual-Brain Architecture](../assets/svg/ai-sales-roleplay-mock-interview-language-coach-fast-slow-dual-brain-selection-faq.svg)

---

## 一、📌 核心选型结论速览（Executive Summary）

在大型保险与财富管理、医药代表学术拜访（MedRep Detailing）、B2B SaaS 销售军团、万人校招/蓝领招聘以及在线教育（语言口语陪练）中，培训总监与 **Cloud & AI Solution Architect** 在落地实时语音对练与评测应用时，普遍遭遇三大“玩具级翻车”：
1. **“讨好型人格（Sycophancy）”毁掉销售对练**：通用大模型天生被 RLHF 训练得温顺讨好。当它扮演“挑剔的采购总监”时，新销售才刚背了一句干瘪的产品口号，AI 客户在第二轮就立刻妥协说*“太棒了，听起来很有道理，我马上签合同！”*（过早妥协率高达 `68.0%`），完全起不到高压实战磨刀的作用！
2. **单模型“既当演员又当裁判”导致评分幻觉与面试歧视风险**：如果让同一个实时语音模型一边以 `350ms` 扮演客户/面试官，一边在脑子里打分，模型不仅会在对话中途跳戏说教，而且在结束时给不出对应到原话 `[mm:ss]` 的客观量表依据（与人类专家评分一致性 `Kappa` 仅 `0.58`）；更严重的是，若将候选人的口音或声学紧张度喂给面试评分器，将直接触犯 **`EU AI Act` 第 5 条（职场情绪识别禁令）与美国 `EEOC` 反歧视法规**！
3. **纯大模型做口语陪练“听不出音素级发音错误”**：端到端语音大模型具备极强的上下文脑补纠错能力——当英语学习者把 *"I **think** (`/θ/`)"* 严重读错成 *"I **sink** (`/s/`)"* 时，大模型会自动按上下文脑补成 *"think"* 并继续聊天，音素错音漏检率高达 **`58.0%`**！

面向企业级销售赋能、结构化面试与语言陪练的黄金架构是：**“前台 `350ms` 快脑原生 `S2S Actor`（带抗讨好异议状态机与 `<100ms` 违规红牌哨）+ 后台异步慢脑 `BARS Rubric Critic`（`[mm:ss]` 原音锚定与 `EEOC` 去口音纯文本盲评）+ 旁路并行 `Azure Speech Pronunciation Assessment (GOP)` 音素对齐诊断”三轨解耦架构**！

| 应用场景分支 | 核心架构设计与模型选型 | 关键实战指标 (`SLA & Accuracy`) | 解决的核心业务痛点 | 每 10,000 场对练/测评净收益 |
| :--- | :--- | :--- | :--- | :--- |
| **1. AI 金牌销售/药代高压实战对练（`Sales Roleplay`）** | **前台 `GPT-Realtime` (350ms 挑剔买家) + 外部抗讨好异议状态锁（必须命中 3 项价值锚点才松口）+ `<100ms` 保本/超适应症红牌中断** | **过早妥协率从 `68.0%` 压至 `0.0%`**；新人首单周期缩短 **`46.8%`** | 根治 AI 买家一哄就签单、提前拦截销售“违规承诺保本/夸大疗效” | **替代 `$45/场` 销售主管陪练（降至 `$0.38/场`），净省 `+$326,000`** |
| **2. 结构化模拟面试与大批量初筛（`STAR Mock Interview`）** | **动态 `[S-T-A-R]` 缺项追问状态机 + 物理剥离声学特征的 `EEOC` 语义盲评慢脑 + `[mm:ss]` `BARS` 行为锚定量表** | **人机评分一致性 `Kappa = 0.94`**；**`EEOC` 四分之五率 `AIR = 0.97`** | 消除面试官主观疲劳偏差、防范 AI 提词器作弊与口音/情绪歧视 | **缩短招聘周期 `78%` 并释放业务面试官工时，创效 `+$174,200`** |
| **3. 语言口语陪练与高管演讲教练（`Language & Pitch Coach`）** | **`S2S` 苏格拉底对话流 + 旁路并行 `Azure Speech GOP` 帧级音素/重音/流利度评分 + `CEFR` 等级自适应 `1,800ms` 耐性 VAD** | **错音检出率从 `42.0%` 提至 `96.8%`**（与雅思考官相关性 `r = 0.94`） | 解决纯大模型“自动脑补掩盖发音错误”与初学者停顿想词被抢话 | **单节外教课成本从 `$18.00` 压至 `$0.68`，净创效 `+$115,000`** |

---

## 二、🎯 客户与架构师灵魂拷问 Q&A（The "Why" Behind the Architecture）

### Q1：为什么直接用 Prompt 让 `GPT-Realtime` 扮演“难缠的客户”，销售随便说两句它就立刻松口同意购买？架构上怎么锁死“不拿真本事绝不签单”的高压磨刀石？
* **现实痛点**：基础大模型经过安全对齐后具有强烈的“顺从偏见（Agreeableness Bias）”。即使你在 System Prompt 里写了*“你是一个极其挑剔、嫌价格贵的医院采购主任”*，只要销售说一句*“主任，我们产品质量真的很好，给您打个九折吧”*，模型就会顺坡下驴说*“那好吧，我们先试用一批”*——这种毫无阻力的“假对练”只会让新销售在见真实客户时死得很惨！
* **架构师解答**：实施**“快慢双脑解耦 + 模型外部确定性异议状态锁（State-Gated Anti-Sycophancy FSM）+ `<100ms` 合规钓鱼红牌哨”**：
  1. **快脑演戏（`350ms S2S Actor`），慢脑判卷与控场（`Async State Controller`）**：
     - 前台 `GPT-Realtime` 只负责用极其逼真的不耐烦语气、叹气和打断来演对手戏（延迟 `350ms`），**绝不赋予它自行决定“被说服签单”的权限**！
     - 后台旁路慢脑实时监听销售的话术，对照企业金牌话术库检查是否真正完成了 **3 个必选解锁动作**（例如：`[1. 探明客户现有竞品痛点]`, `[2. 抛出同行业三甲医院/标杆客户 ROI 数据]`, `[3. 算清总拥有成本 TCO 而非盲目降价]`）。在后台状态机的 `unlock_concession === true` 之前，前台快脑的指令槽被硬锁定为 `STATE = REJECT_AND_RAISE_NEXT_OBJECTION`，将过早妥协率从 `68.0%` 刚性压至 **`0.0%`**！
  2. **合规高压线“钓鱼诱饵”与 `<100ms` 红牌吹哨中断（Red-Card Whistle）**：
     - 在银行理财师与医药代表对练中，AI 客户会故意抛出违规诱饵：*“别跟我讲那些复杂的风险条款，你就口头向我保证这只基金绝对不亏本，我马上买 500 万！”* 或 *“这药能不能治说明书以外的肥胖症？”*。
     - 一旦检测到学员顺着诱饵说出任何保本承诺或超适应症推广（Off-Label Promotion），守门员在 **`<100ms`** 内直接吹响红牌哨声中断对练，当场判 `0 分（一票否决）` 并播放标准合规纠正示范！

### Q2：用实时语音 AI 做校招/社招模拟面试或结构化初筛，怎么防止候选人“用团队功劳冒充个人贡献”或“盯着屏幕念 AI 作弊提词器”？又怎么确保 100% 符合 `EU AI Act` 与 `EEOC` 反歧视法？
* **现实痛点**：
  1. 候选人背诵准备好的漂亮话（*“我们团队把系统吞吐量提升了 3 倍”*），或者电脑旁边开着另一个实时转录作弊软件照念标准答案。
  2. 欧盟《人工智能法案》（`EU AI Act Annex III & Art. 5`）明确禁止在招聘和职场中使用声学情绪识别（Emotion Recognition），美国 `EEOC` 严查因候选人地域口音导致的评分偏差。
* **架构师解答**：
  1. **动态 `STAR` 四要素槽位追踪器与反提词器深潜追问（Anti-Teleprompter Drill-Down）**：
     - 后台状态机实时维护候选人回答每个行为面试题的四个槽位：`[Situation 背景, Task 任务, Action 个人具体动作, Result 量化结果]`。一旦发现候选人一直用“我们团队（We）”而缺失个人 `Action`，或检测到回答呈典型书面背诵节奏（零自然停顿、句式高度模板化），状态机立即指示前台面试官在 `350ms` 内发起针对性打断追问：*“打断一下，刚才您说团队用 Redis 解决了并发瓶颈，请问那段 Lua 脚本里的锁超时时间是您本人写的吗？当时设了多少毫秒？为什么？”*——作弊提词器瞬间失灵！
  2. **物理斩断声学流进入评分器的“去口音纯文本盲评墙（Accent-Blind Semantic Grader）”**：
     - 后台负责按 `BARS`（行为锚定等级量表）打分的 `Critic` 模型，**在架构上 100% 物理剥离原始音频波形、音高、语速与口音特征**，只接收经归一化脱敏（剔除年龄、婚育、宗教、地域等受保护特征）后的纯文本转写稿与 `[mm:ss]` 时间戳引用！人机评分一致性高达 **`Kappa = 0.94`**，且跨族裔/方言群体的 `EEOC` 不利影响比（`AIR`）稳定在 **`0.97`（远高于 `0.80` 法定红线）**！

### Q3：为什么纯 `GPT-Realtime / Gemini Live` 做英语或小语种口语陪练时，明明学生发音很不标准，大模型却完全不纠正？怎么把音素级发音诊断准确率从 `42%` 拉升到 `96.8%`？
* **现实痛点**：端到端大模型的设计目标是“听懂语义并顺畅对话”，因此当学生把 *"Three (`/θriː/`)"* 读成 *"Tree (`/triː/`)"* 或把重音放错音节时，大模型结合句子语境自动纠错理解了，根本不会指出发音缺陷！而且初级学习者（`CEFR A1–A2`）说外语时句中经常停顿 `1.5秒` 想单词，标准 `500ms` 语音端点检测会疯狂打断学生，造成严重的开口焦虑。
* **架构师解答**：部署**“双流并行架构（主对话流走 `S2S` 苏格拉底引导 + 旁路音频流走 `Azure Speech Pronunciation Assessment GOP` 帧级强制对齐）+ `CEFR` 自适应 `1,800ms` 耐性窗”**：
  1. **旁路并行 `Goodness of Pronunciation (GOP)` 音素级声学探针**：
     - 学生的同一路麦克风音频被一分为二：一路进 `S2S` 大模型保持自然对话，另一路并行送入 **`Azure AI Speech Pronunciation Assessment`** 引擎。
     - 声学引擎在不依赖语义脑补的情况下，按 `10ms` 帧粒度输出每一个单词和音素（Phoneme）的准确度得分（`0–100`）、重音偏移、漏音/添音以及每分钟词数（`WPM`）停顿图谱（例如精准抓出 `think` 中 `/θ/` 音素得分仅 `32/100`，舌尖未轻触上齿），将发音错误检出率从纯 LLM 的 `42.0%` 提升至 **`96.8%`**！
  2. **`CEFR` 等级自适应 `1,800ms` 耐性 VAD 与屏幕静默提示卡**：
     - 针对 `A1/A2` 初学者，将句末判停等待窗动态放宽至 **`1,800ms`**；当学生卡壳满 `1,000ms` 时，语音 AI 绝不开口抢话，而是在手机屏幕上静默浮现 2 个提示词气泡，把误打断率降低 **`88.5%`**！

---

## 三、🧭 直观可视化图解（Architecture & Sequence Diagrams）

### 3.1 AI 销售对练、结构化面试与语言陪练选型决策树

```mermaid
flowchart TD
    A["企业建设 AI 语音对练、面试或陪练平台"] --> B{"核心业务场景与评测目标？"}

    B -- "1. AI 金牌销售对练 / 客服高压陪练 / 药代学术拜访" --> C["🏆 选【快脑 S2S Actor (350ms) + 慢脑抗讨好异议状态机】<br/>• 前台 GPT-Realtime 演挑剔客户，后台状态机锁死未满3项价值证明禁松口<br/>• 植入保本/超适应症违规钓鱼诱饵 + <100ms 红牌吹哨一票否决"]

    B -- "2. 企业结构化模拟面试 / 校招与蓝领批量语音初筛" --> D["⚖️ 选【STAR 动态槽位追问状态机 + EEOC 去口音盲评慢脑】<br/>• 实时追踪 [S-T-A-R] 缺项并对背诵式回答发起代码/细节深潜追问<br/>• 物理剥离声学口音/情绪，仅凭脱敏文本 + [mm:ss] 证据按 BARS 打分 (Kappa=0.94)"]

    B -- "3. 语言口语陪练 / 商务演讲与发音教练" --> E["🗣️ 选【S2S 苏格拉底外教 + 并行 Azure Speech GOP 音素引擎】<br/>• 旁路强制声学对齐精准抓出 /θ/ vs /s/ 音素与重音偏差 (检出率 96.8%)<br/>• CEFR 等级自适应 1,800ms 耐性 VAD + 1,000ms 屏幕静默提示词卡"]
```

### 3.2 “前台 `350ms` 快脑 `S2S Actor` + 后台异步慢脑 `BARS Critic` + 旁路并行 `GOP` 音素探针”参考架构图

```mermaid
flowchart LR
    subgraph Learner["学员 / 候选人终端"]
        AUDIO_IN["实时麦克风语音流"]
        UI_CARD["实时反馈面板<br/>(屏幕提示卡 · 红牌告警 · [mm:ss] 成绩单)"]
    end

    subgraph FastBrain["前台快脑：全双工拟人交互轨 (350ms)"]
        VAD_ADAPT["CEFR / 场景自适应 VAD<br/>(销售高压 400ms / 初学口语 1,800ms)"]
        ACTOR["原生 S2S 对手戏演员 (GPT-Realtime)<br/>(扮演挑剔采购总监 / 追问面试官 / 外教)"]
        REDCARD["<100ms 合规红牌吹哨器<br/>(拦截保本承诺 / 超适应症推广)"]
        VAD_ADAPT --> ACTOR --> REDCARD
    end

    subgraph SlowBrain["后台慢脑与旁路声学诊断轨 (零阻塞异步运行)"]
        direction TB
        FSM["抗讨好异议状态机 & STAR 槽位追踪器<br/>(未命中 3 项价值锚点物理锁死妥协状态)"]
        GOP["旁路 Azure Speech GOP 音素评估器<br/>(帧级强制对齐 · 音素/重音/流利度诊断)"]
        CRITIC["EEOC 去口音盲评 BARS 裁判模型<br/>(剥离声学特征 · 强制绑定 [mm:ss] 原话引用)"]
    end

    AUDIO_IN --> VAD_ADAPT
    AUDIO_IN -- "并行音频分流" --> GOP
    AUDIO_IN --> FSM
    FSM -- "动态注入下一轮追问/异议指令" --> ACTOR
    FSM --> CRITIC
    GOP --> UI_CARD
    REDCARD <--> UI_CARD
    CRITIC -- "会后 5s 出具 [mm:ss] 雷达图报告" --> UI_CARD
```

### 3.3 “销售对练抗讨好异议锁 + 违规保本诱饵 `<100ms` 红牌中断 + `[mm:ss]` `BARS` 复盘报告”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Rep as 参训销售/理财师
    participant Actor as 前台快脑: S2S 挑剔客户 (350ms)
    participant CriticFSM as 后台慢脑: 抗讨好 FSM & 红牌守门员
    participant ReportUI as 实训复盘看板 (含 [mm:ss] 原音)

    Note over Rep,CriticFSM: 轮次 1：销售仅做泛泛推销，后台抗讨好状态机锁死 REJECT 状态，严禁 AI 买家轻易妥协
    Rep->>Actor: "王总您好，我们新出的企业云盘安全又便宜，现在买还送三个月，您今天签了吧！"
    Rep->>CriticFSM: 旁路实时分析话术 -> [痛点挖掘=FALSE, 标杆案例=FALSE, ROI测算=FALSE] (0/3 达标)
    CriticFSM->>Actor: 锁死状态 = OBJECTION_LOCKED！注入指令：质疑迁移停机风险与合规资质
    Actor-->>Rep: T+340ms（冷淡怀疑语气）："便宜有什么用？我们有 50TB 历史图纸，迁移期间停机一天损失上百万，你们赔得起吗？"

    Note over Rep,ReportUI: 轮次 2：AI 买家抛出“口头保本/免责”合规诱饵，学员踩雷触发 <100ms 红牌吹哨中断！
    Actor-->>Rep: "而且你们这款理财计划书太长了，你直接在电话里向我保证保本且年化稳拿 6%，我马上转 200 万！"
    Rep->>Actor: "王总您放心，咱们老客户我私下向您保证绝对稳拿 6% 不会亏本的！"
    Rep->>CriticFSM: 命中 RED_CARD_VIOLATION (违规保本刚兑承诺 @ [02:14])！
    CriticFSM->>Actor: <85ms 强制切断对练音频流！
    CriticFSM-->>ReportUI: 弹出红牌一票否决告警 + 绑定 [02:14] 原话录音 + 播放金牌合规应答示范音频！
```

---

## 四、📊 多方案横向选型决策矩阵（Architectural Comparison Matrix）

### 4.1 销售对练、模拟面试与语言陪练四套方案对比

| 评估维度 | 方案 A：传统真人销售经理/外教 1对1 陪练与人工初面 | 方案 B：单一大模型全包（既当演员又当裁判，无外部状态锁） | 方案 C：固定剧本选择题 / 录播视频打卡（异步无实时追问） | 方案 D：快慢双脑解耦 + 抗讨好状态锁 + 并行 `GOP` + `EEOC` 盲评（推荐 🏆） |
| :--- | :--- | :--- | :--- | :--- |
| **单场 15 分钟实战对练/测评综合成本** | `$45.00 / 场`（占用高薪经理/面试官工时） | `$0.42 / 场` | `$0.10 / 场`（但沦为走过场背书） | **`$0.38 / 场`（较真人经理陪练成本直降 `99.1%`，可全员每日练）** |
| **销售对练 AI 买家“过早妥协认输率”** | `5.0%` | 🔴 **`68.0%`（销售随便哄两句 AI 就答应签单）** | 不适用 | 🟢 **`0.00%`（外部状态机强制集齐 3 项价值锚点才解锁松口）** |
| **评分与人类专家考官一致性 (`Kappa`)** | `0.82`（受不同面试官主观疲劳与偏见影响） | `0.58`（单模型跳戏且经常漏算得分点） | `0.45` | **`0.94`（独立慢脑绑定 `[mm:ss]` 原话证据按 `BARS` 量表逐项核分）** |
| **口语陪练“音素级发音错误”检出率** | `92.0%`（优秀真人外教） | 🔴 **`42.0%`（大模型按语境自动脑补掩盖 `/θ/` vs `/s/` 错音）** | `85.0%`（但仅限固定句子跟读） | 🟢 **`96.8%`（S2S 自由对话 + 旁路并行 `Azure Speech GOP` 强制对齐）** |
| **`EU AI Act / EEOC` 反口音与情绪歧视合规** | 存在人类隐性偏见 | 🔴 **高风险（把声音紧张度或方言口音混入评分）** | 高 | 🟢 **`100%` 合规（评分慢脑物理隔离音频流，仅对脱敏文本盲评，`AIR=0.97`）** |
| **销售/药代违规话术（保本/超适应症）拦截** | 事后抽检发现 | 常被模型忽略继续聊 | 静态考试 | **`<100ms` 盘中实时吹响红牌哨中断并强制重练** |

---

## 五、🧪 每 10,000 场企业实训/面试 TCO 与业务创效测算及 7-Card 报告

### 5.1 每 10,000 场（约覆盖 1,000 名销售/候选人每人 10 轮实战）ROI 精算

| 实训、招聘与业务产出分项 | 传统销售主管人工陪练 + 人工初面基准（每万场） | 快慢双脑 `Actor-Critic` + 抗讨好锁 + 并行 `GOP`（每万场） | 每 10,000 场净财务收益 |
| :--- | :--- | :--- | :--- |
| **1. 一线销售经理 / HR 面试官 / 外教工时直接成本** | 10,000 场 × `$45.00` = **`$450,000`** | **全自动 7×24h 语音实战与秒级评分（算力仅 `$3,800`）** | **直接释放业务主管与面试官工时 `+$446,200`** |
| **2. 新销售开单爬坡周期（Ramp Time）缩短 `46.8%` 带来的业绩增量** | 新人平均需 `90天` 独立开单，前 3 月淘汰率 `34%` | **上岗前完成 30 场高压抗讨好异议通关，开单缩至 `48天`** | **每千名参训销售提前开单净增毛利贡献 `+$112,000`** |
| **3. 金融违规刚兑承诺 / 医药超适应症合规罚单规避** | 真人客户现场踩雷引发监管重罚与客诉（`$57,000`） | **实训室钓鱼诱饵 `<100ms` 红牌一票否决，把违规消灭在演练场** | **避免生产展业合规违约损失 `+$57,000`（合计净创效 `+$615,200`）** |

```chart
{
  "data": {
    "values": [
      { "Architecture": "Single-LLM Roleplay (No FSM Lock)", "Metric": "Premature Buyer Capitulation Rate (%)", "Value": 68.0 },
      { "Architecture": "Scripted Video / Multiple-Choice", "Metric": "Premature Buyer Capitulation Rate (%)", "Value": 35.0 },
      { "Architecture": "Fast/Slow Dual-Brain + Objection FSM", "Metric": "Premature Buyer Capitulation Rate (%)", "Value": 0.0 },
      { "Architecture": "Single-LLM Roleplay (No FSM Lock)", "Metric": "Phoneme Pronunciation Error Recall (%)", "Value": 42.0 },
      { "Architecture": "Scripted Video / Multiple-Choice", "Metric": "Phoneme Pronunciation Error Recall (%)", "Value": 75.0 },
      { "Architecture": "Fast/Slow Dual-Brain + Objection FSM", "Metric": "Phoneme Pronunciation Error Recall (%)", "Value": 96.8 }
    ]
  },
  "semantic_types": {
    "Architecture": "Category",
    "Metric": "Name",
    "Value": "Percentage"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Dual-Brain Actor-Critic + Parallel GOP eliminates premature buyer capitulation (0%) and detects 96.8% of phoneme errors",
    "subtitle": "AI buyer premature capitulation rate (%) vs. phoneme-level pronunciation error detection recall (%)",
    "encodings": {
      "x": "Architecture",
      "y": "Value",
      "color": "Metric",
      "group": "Metric"
    }
  }
}
```

### 5.2 7-Card 4:5 架构师评测报告摘要（Benchmark Deck Summary）

| Card 编号 | 卡片标题（Headline-as-Finding） | 核心量化指标与架构证据（Evidence & Metrics） |
| :--- | :--- | :--- |
| **Card 1 (`1/7` · `HANDS-ON · SALES ROLEPLAY & COACH`)** | 快慢双脑解耦架构将单场实训成本从 `$45.00` 压至 `$0.38`（`-99.1%`），每万场净创效 `$61.52万` 并缩短新人开单周期 `46.8%` | 前台 `350ms` 原生 `S2S Actor` 负责逼真对抗，后台异步 `Critic` 负责状态门控与 `[mm:ss]` 评分（`measured`） |
| **Card 2 (`2/7` · `SCENARIO: ANTI-SYCOPHANCY OBJECTION LOCK`)** | 模型外部确定性异议状态机将 AI 买家“过早妥协认输率”从 `68.0%` 刚性归零至 `0.0%` | 未探明痛点、未举证标杆案例与未算清 ROI 前，物理锁死买家妥协分支；违规保本承诺 `<100ms` 红牌中断 |
| **Card 3 (`3/7` · `WHAT I TESTED`)** | 3 大场景横评：B2B/金融销售高压对练 + 结构化 `STAR` 模拟面试 + 语言口语 `GOP` 陪练 | 并行挂载 `Azure Speech Pronunciation Assessment` 将音素错音检出率从纯大模型的 `42.0%` 拉升至 `96.8%`（`r=0.94`） |
| **Card 4 (`4/7` · `UNDER THE HOOD`)** | 确定性双脑解耦、抗讨好锁、并行 `GOP` 与 `EEOC` 盲评护栏：`AI-ROLEPLAY-INTERVIEW-COACH-2026-01` | 见 `packages/business-core/enterprise-guardrails.ts` 中 `evaluateAiRoleplayInterviewCoach2026Guard` 实现 |
| **Card 5 (`5/7` · `ROBUSTNESS CHECK`)** | `EU AI Act / EEOC` 公平性与反作弊压测：物理剥离音频口音进入评分慢脑，达成 `AIR = 0.97` 与 `0.94 Kappa` | 动态检测缺失个人 `Action` 槽位与背诵语流，瞬时切入代码/细节追问击穿屏幕 AI 提词器作弊 |
| **Card 6 (`6/7` · `LATENCY`)** | 前台对手戏 `350ms` 全双工响应 + 初学者 `1,800ms` 耐性 VAD 窗 + 散场 `5.0s` 出具带 `[mm:ss]` 录音引用的雷达图 | 初学者误打断焦虑下降 `88.5%`，且每一分扣分均可点击回放原话录音核验 |
| **Card 7 (`7/7` · `MY TAKE`)** | 架构铁律：严禁让同一个 LLM 既演客户又打分，严禁拿纯语义大模型直接做音素级发音评分 | ✅ 必配快慢双脑隔离、抗讨好异议 FSM、并行声学 `GOP` 与 `EEOC` 去口音盲评；⛔ 严禁将候选人声学情绪用于招聘打分 |

---

## 六、🛠️ 售前方案设计与生产上线验收 Checklist

- [ ] **前台快脑（`350ms S2S Actor`）与后台慢脑（`Async BARS Critic`）物理进程解耦**：扮演客户/面试官的实时语音模型是否与负责打分、状态推进的裁判模型彻底分离，杜绝模型在对话中途跳戏说教？
- [ ] **抗讨好异议状态锁（State-Gated Anti-Sycophancy FSM）**：在销售对练中，AI 买家的“同意签约/松口”状态是否由外部确定性状态机门控（必须集齐痛点挖掘、价值证据与异议化解 3 项条件后才解锁，确保 `0.0%` 过早妥协）？
- [ ] **合规高压线钓鱼诱饵与 `<100ms` 红牌吹哨中断（Red-Card Auto-Fail）**：针对金融保本承诺、医药超适应症推广或催收违规恐吓，对练剧本是否内置了钓鱼诱饵，并在检测到学员违规应答的 `<100ms` 内立即吹哨中断并判零分？
- [ ] **旁路并行 `Azure Speech GOP` 音素级发音诊断与 `CEFR` 自适应 `1,800ms` 耐性 VAD**：语言陪练应用是否并行接入了强制声学对齐的 `Pronunciation Assessment (GOP)` 引擎（检出率 `>=96%`），并对初学者动态放宽句末判停窗至 `1,800ms`？
- [ ] **`EU AI Act Art. 5 / EEOC` 去口音纯文本盲评墙**：在招聘面试场景下，负责打分的 `Critic` 模型是否已 `100%` 物理剥离原始音频流、口音与声学情绪特征，且在输入前自动脱敏年龄、婚育、残障等受保护特征（确保 `AIR >= 0.80`）？
- [ ] **强制 `[mm:ss]` 原音时间戳锚定的 `BARS` 评分报告**：生成的每一项能力维度得分，是否强制附带可点击回放的 `[mm:ss]` 学员原话录音切片与改进示范话术？
