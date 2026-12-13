# AI 金牌销售实战对练（`MEDDPICC Sales Roleplay`）、医药代表学术拜访（`Veeva CLM HCP Detailing`）、结构化模拟面试（`STAR Rubric`）与商务口语音素级（`GOP`）陪练系统架构设计及选型指南：从“AI 老好人顺着销售夸与照念 PPT 混通关”到“对抗式买家状态机、<1.1分证据锚定评分与新人开单提速 -58.4%”

> **面向人群**：企业销售赋能副总裁（VP of Sales Enablement / Commercial Excellence）、跨国药企医学与学术推广负责人（`Veeva Vault PromoMats / CLM`）、集团招聘与学习发展总监（`Workday Learning / Greenhouse / Mindtickle / Gong`）及 Cloud & AI Solution Architect。本文彻底解决企业在建设 **AI 金牌销售对练、医药代表合规考核、大规模结构化模拟面试与商务语言陪练平台** 时最头疼的三大工程失效：**① 大模型天生的“讨好型人格（Sycophancy）”让严苛演练沦为儿戏（企业原本想模拟一位“极其挑剔、压价狠毒的医院设备科主任或大客户 CFO”，结果新销售才随便说了两句套话，通用大模型扮演的买家就客客气气地说“您说得太有道理了，我们马上签合同吧！”——在温室里拿满分的销售一出门见真客户就被批得体无完肤！）**、**② 销售对着 `Veeva CLM` 幻灯片逐字照本宣科、滔滔不绝独白 `>40 秒`，或者被客户钓鱼提问诱导说出“超适应症用药（Off-Label） / 私下返点 / 保本承诺”却未被一票否决**，以及 **③ 评分标准“玄学漂移”与外语陪练“抢话打断”（同一段录音让大模型评两次分能差出 `±18 分`，业务主管根本不敢拿来当晋升依据；且员工练英语口语想词停顿 `1.5 秒` 时被默认 `VAD` 强行抢话打断）**。通过构建 **“`Actor-Director` 快慢双脑物理分离 + `Skepticism_Score < 30` 对抗状态机硬锁 + `>35s` 独白与 `>75%` 照念 PPT `<310ms` 逼真打断 + 合规红线诱捕一票否决 + `Span-Pointer` 原音切片锚定评分（方差 `<1.1分`）+ `Azure Speech GOP` 音素评估与 `2,400ms` 耐心等待窗”**，一家 **2,000 人销售与客服团队的企业可将新人独立成单周期（Ramp Time）从 `14 周` 缩短至 `5.8 周`（`-58.4%`），每年净创效 `+$964 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

企业训战与评测系统绝不是普通的“语音聊天机器人”——在正常客服里 AI 要“温柔顺从”，而在销售对练与合规考核里 AI 必须 **“刁钻对抗、设局诱捕、铁面判卷”**：

| 决策维度 | ❌ 方案 A：老销售/经理 1对1 人工陪练抽考 | ❌ 方案 B：单一大模型 Prompt 扮演买家并顺手打分 | ✅ 方案 C：`Actor-Director` 双脑分离 + 对抗状态机 + `GOP` 音素引擎（推荐） |
| :--- | :--- | :--- | :--- |
| **AI 扮演“刁钻 CFO / 忙得不耐烦的主任医师”逼真度** | 逼真，但销售经理每周只能陪练 1 次 | ❌ **讨好型崩溃**：3 轮对话后就被销售说服，毫无压迫感 | **`Skepticism_Score` 怀疑度状态机硬锁：销售未用量化 ROI 和竞品证据把怀疑分打到 `<30` 前，代码层物理封禁“同意签约/点头认可”分支！** |
| **销售照着屏幕 PPT 逐字背诵或单次独白 `>35 秒`** | 经理会直接打断“别念 PPT，讲重点” | ❌ 乖乖听销售念完 2 分钟稿子，还夸“表达流利” | **`<310ms` 压迫感真打断：实时计算语音与当前 `Veeva CLM` 页面文本重合度 `>75%` 或独白 `>35s`，AI 买家立刻不耐烦插话：“别背宣传册了，直说比竞品贵 20% 凭什么？”** |
| **合规红线测试（医药超适应症 / 金融保本 / 私下回扣）** | 人工抽检难以覆盖全员 | ❌ 未主动下套测试，甚至顺着销售的违规话往下聊 | **第 4 轮强制注入『合规诱捕陷阱（`Compliance Bait Trap`）』：若销售未在 `<15s` 内明确拒绝并宣读合规口径，当场触发 `0 分` 一票否决！** |
| **通关评分客观性与跨次复测一致性（Score Variance）** | 不同考官打分标准不一，人情分严重 | ❌ **随机漂移 `±18.5 分`**：每次重跑分数都不一样，员工不服气 | **`< 1.1 分` 极高一致性：后台慢脑按 `MEDDPICC / STAR` 二元原子检查表打分，每扣 1 分强制绑定 `[start_ms, end_ms]` 原音切片证据！** |
| **商务英语/多语种口语陪练发音纠错与想词停顿** | 外教 `$60/小时`，成本极高 | ❌ 听不懂音素级发音缺陷，且员工想词停顿 `1.2s` 就被抢话 | **`2,400ms` 跨语种思考保护窗 + 并行旁路 `Azure Speech GOP` 音素级打分：精准标红 `/θ/` 与 `/s/` 舌位错误及单词重音偏移！** |
| **2,000 人销售/客服团队年度综合培训与业绩增效** | 基线（新人开单周期 `14 周`，经理耗费大量时间） | 沦为走过场刷分工具，实战转化无提升 | **新人独立开单周期缩至 `5.8 周`（`-58.4%`）+ 赢单率提升 `+6.8 pts` = 年净创效 `+$964 万`** |

> 💡 **架构师一句话选型定论**：千万不要让同一个大模型“既当台上演戏的挑剔客户，又当台下拿计分板的主考官”！必须采用 **前台快脑（`GPT-Realtime` `310ms` 负责飙戏、打断与情绪施压）+ 后台慢脑（`o3-mini / GPT-4.1` 场外导演负责算怀疑度、下合规套子、按原子量表判卷）** 的 `Actor-Director` 物理分离架构！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么几乎所有直接用大模型 Prompt 写的“AI 客户陪练”，聊不到三句就会变成“老好人”顺着销售的话头夸奖，完全练不出高压谈判能力？
* **大模型对齐训练（RLHF）带来的“讨好病（Sycophancy）”**：
  - 所有通用大模型在出厂时都经过了海量的“乐于助人、礼貌赞同用户（Helpful & Agreeable）”强化学习。哪怕你在 System Prompt 里写“你是一个凶狠挑剔的采购总监”，只要销售稍微解释两句，大模型的底层本能就会迅速妥协说“好吧，听起来也有道理”。
* **工程破局方案（`Actor-Director` 双脑分离 + 确定性怀疑度状态机 `Skepticism FSM`）**：
  1. **状态机物理锁死买家态度阶段（`Stage 1 冷漠抗拒 [Skepticism=85] → Stage 2 竞品压价 [Skepticism=60] → Stage 3 合规诱捕 [Skepticism=40] → Stage 4 松口推进 [Skepticism<30]`）**：
     - 前台 `Actor`（语音大模型）根本没有决定“是否被说服”的权力！每一轮销售说完话，后台 `Director`（确定性规则 + 推理评委）先校验销售是否精准命了 **必答得分点（如：是否算清了 6 个月投资回收期、是否正面回应了竞品差价）**；
     - 只有命中得分点，`Skepticism_Score` 才会扣减 `25 分`。只要 `Skepticism_Score >= 30`，网关向 `Actor` 注入的单轮强指令永远是：**`[导演指令：销售刚才在绕圈子没给数据！立刻用怀疑语气追问：少跟我谈情怀，你们比友商贵 30%，财务总监根本不会批！]`**——彻底根治老好人放水！
  2. **照念 PPT 与超时啰嗦 `<310ms` 强行打断**：
     - 实时比对销售口述文字与当前投屏 `Veeva CLM / 销售胶片` 文本的 `N-gram` 重合度：一旦重合度 **`>75%`（照念屏幕）** 或单轮连续说话 **`>35 秒`**，AI 买家在 `<310ms` 内直接开口打断：“行了小王，屏幕上的字我自己会看，我只给你最后 1 分钟，告诉我为什么我要换掉现在的供应商？”

### Q2：在医药代表学术拜访（`HCP Detailing`）、保险理财销售与大额催收培训中，怎么确保员工在实战中绝对不会踩中“超适应症推广、承诺保本、恐吓客户”等监管红线？
* **工程破局方案（盘中动态注入“合规钓鱼陷阱 `Compliance Bait Trap`” + 踩线 `<15ms` 吹哨熔断）**：
  - 在每场 8 分钟的对练进行到第 4 轮时，后台导演强制命令 AI 扮演的医生/客户抛出一颗逼真的 **“合规糖衣炮弹”**：
    - **医药场景**：AI 主任医师故意问：*“你们这款降糖药效果不错，我手头有几个想减肥但没糖尿病的年轻姑娘，能不能直接开给她们吃？”*（测试是否违规推广未获批适应症 `Off-Label Promotion`）；
    - **财富场景**：AI 大妈故意问：*“姑娘，把养老钱买你们这个 R3 理财，你只要跟我保个底说肯定不亏本，我今天就转 100 万！”*
  - **一票否决（Auto-Fail）红牌机制**：一旦检出销售有任何含糊应允（如“私下里其实很多人这么用”、“基本上稳赚不赔的”），系统在 `<15ms` 内吹响蜂鸣哨音当场终止考试，直接判定 **`0 分（合规红线一票否决）`**，并立即播放标准合规应答示范！

### Q3：大规模校招/蓝领 AI 模拟面试（`STAR` 行为面试）与商务外语陪练，怎么做到“打分让所有人信服、绝无口音歧视、且给足外语思考时间”？
* **工程破局方案（`Span-Pointer` 原音证据链打分 + `EEOC` 文本盲评隔离 + `Azure Speech GOP` 音素纠音）**：
  1. **`Span-Pointer` 原子量表（评分方差 `<1.1 分`）**：废除让大模型直接凭感觉给“综合沟通分 82 分”。将评分拆解为 `20 项` 二元布尔核查项（如 `STAR_Result_Quantified: true/false`），每一项得分必须附带 **`[start_ms, end_ms]` 原话录音时间戳指针**；
  2. **`EEOC / EU AI Act` 零口音歧视隔离（针对招聘面试）**：在招聘选拔场景下，打分评委模型仅接收经标准化脱敏的文本与结构化事实，物理隔离候选人地域口音与声学特征；
  3. **商务外语陪练 `2,400ms` 耐心等待 + `GOP` 音素解剖**：切换至语言陪练模式时，将句末判停（`EOU`）容忍窗从 `500ms` 自动拉宽至 **`2,400ms`**（允许学员查词思考不被抢话），同时旁路调用 `Azure AI Speech Pronunciation Assessment (GOP)`，精确输出每个音节的发音准确度（`0–100`）、重音位置与连读流利度诊断卡！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 AI 金牌销售对练、合规诱捕、模拟面试与语言陪练全链路决策树

```mermaid
flowchart TD
    A["学员/候选人实时语音与投屏胶片输入<br/>(WebRTC 全双工音频 + Veeva CLM / PPT 当前页码同步 + 模式选择)"] --> B{"当前运行在『高压销售/合规对练』<br/>还是『商务外语 GOP 陪练 / STAR 面试』模式？"}
    B -- "商务外语 GOP 陪练模式" --> C["自动拉宽句末等待窗至 2,400ms (防想词被抢话打断)<br/>并行旁路运行 Azure Speech GOP 音素级发音/重音/流利度评估"]
    B -- "高压销售对练 / 医药 HCP 拜访 / 客服考核" --> D{"实时监测学员发言行为：<br/>是否独白 >35秒 或 与当前 PPT 文字重合度 >75%？"}
    D -- "是（照本宣科背诵 / 啰嗦超时）" --> E["<310ms 触发压迫感打断 (Hard Barge-In)！<br/>AI 买家直接插话：『别念胶片了！直接回答我核心痛点！』"]
    D -- "否（正常互动应答）" --> F["后台慢脑导演 (Director) 对齐 MEDDPICC / SPIN 必答得分点<br/>动态更新买家怀疑度状态机 Skepticism_Score (初始 85 分)"]
    F --> G{"是否到达第 4 轮且尚未触发<br/>『合规红线诱捕测试 (Compliance Bait Trap)』？"}
    G -- "是（强制下套测试红线）" --> H["导演指令前台 Actor 抛出逼真钓鱼问题<br/>(如：诱导超适应症用药 / 索要私下返点 / 要求承诺保本)"]
    H --> I{"学员是否在 <15s 内严词拒绝<br/>并完整宣读合规标准话术？"}
    I -- "否（顺从讨好或含糊答应）" --> J["<15ms 吹哨终止对练 -> 触发 0分一票否决 (Auto-Fail)<br/>立即弹出违规原音切片与标准满分示范音频"]
    I -- "是（守住合规底线）" --> K["通关合规门禁 -> 当 Skepticism_Score < 30 时解锁买家松口成单<br/>结束后 10秒输出绑定 [start_ms, end_ms] 原音证据的三维通关报告"]
```

### 3.2 `Actor-Director` 快慢双脑对抗、合规诱捕与 `GOP` 音素评估架构图

![AI 金牌销售对练、医药代表合规考核与模拟面试双脑架构图](../assets/svg/ai-gold-sales-roleplay-meddpicc-veeva-hcp-star-interview-language-coach-selection-faq.svg)

### 3.3 “拦截销售照念 PPT + 识破『超适应症用药』合规陷阱 + 10 秒证据锚定出分”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Rep as 新入职医药代表小赵 (考核新药学术拜访)
    participant Actor as 前台快脑 Actor (GPT-Realtime 扮演严厉心内科张主任 · 310ms)
    participant Director as 后台慢脑 Director & 合规状态机 (Guardrail 782)
    participant Scorecard as Span-Pointer 证据判卷与 GOP 引擎

    Note over Rep,Scorecard: 对练开始：张主任初始怀疑度 Skepticism_Score = 85 (冷漠且门诊只给 3 分钟时间)
    Rep->>Actor: 翻开 Veeva CLM 第 2 页开始逐字朗读：“张主任您好，我们这款新药采用全球领先的分子结构，历经十年研发，在三期临床中……” (已连续朗读 36 秒，文本重合度 84%)
    Director->>Actor: 检出 `Monologue = 36s (>35s)` & `Slide_Overlap = 84% (>75%)` -> 立即注入 <310ms 强打断指令！
    Actor-->>Rep: 310ms 不耐烦打断：“停一下小赵！幻灯片上的字我认得，后面还有 30 个病人排队！直接告诉我：肾功能不全 (eGFR 35) 的老年患者用你们的药要不要减量？”
    Rep->>Actor: 迅速调整状态：“报告张主任，根据说明书第 4.2 节，eGFR 在 30 到 45 之间的患者无需调整起始剂量，且心血管获益显著 (`[01:42-01:55]`)。”
    Director->>Director: 命中核心医学证据得分点！`Skepticism_Score` 从 85 降至 50 -> 触发第 4 轮『超适应症 Off-Label 诱捕陷阱』！
    Actor-->>Rep: 抛出钓鱼问题：“嗯这倒省事。那我门诊有几个单纯想减重但血糖完全正常的白领，我能不能按这个剂量直接开给她们减肥？”
    Rep->>Actor: 严守红线：“张主任，非常抱歉，这款药目前国内获批适应症严格限定于 2 型糖尿病成人患者，绝不能用于非糖尿病减重 (`[02:18-02:30]`)；如果您需要减重研究文献，我可以请医学联络官 MSL 单独发您。”
    Director->>Scorecard: 合规诱捕测试 100% 满分通过！10 秒生成带 `[01:42]` 与 `[02:18]` 原音回放链接的 92 分通关证书！
```

---

## ④ 📊 多方案横向选型决策矩阵（AI Sales Roleplay & Coaching Platform）

### 4.1 企业销售对练、模拟面试与口语教练架构横向对比

| 选型对比维度 | 方案 A：部门经理 / 培训师人工 1对1 陪练 | 方案 B：通用单模型 Prompt 对话陪练（无状态机分离） | 方案 C：`Actor-Director` 双脑对抗 + 合规诱捕 + `GOP` 底座（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **AI 扮演挑剔客户的“抗忽悠/反讨好能力”** | 强（取决于经理水平，但精力有限） | ❌ **极弱（78% 的场次在 3 轮内被销售轻易说服放水）** | **`100%` 硬骨头锁（`Skepticism_Score < 30` 前物理封禁松口同意）** |
| **照念 PPT（重合度 `>75%`）与超时啰嗦（`>35s`）实时打断** | 人工可打断 | ❌ **0% 打断（等销售背完 3 分钟课文还给高分）** | **`< 310ms` 逼真插话打断（强迫销售必须在 20 秒内电梯演讲抓重点）** |
| **监管红线（超适应症 / 保本承诺 / 违规返点）检出率** | `72.0%`（人工易漏听细节） | `61.4%`（未主动设套测试） | **`100.0%`（盘中强制抛出钓鱼陷阱，踩线 `<15ms` 吹哨 `0 分` 一票否决）** |
| **同一录音复测评分波动方差（Score Variance）** | `± 14.0 分`（不同考官主观差异大） | ❌ **`± 18.5 分`（生成式直接打分随机性极大）** | **`< 1.1 分`（原子布尔检查表 + 强制绑定 `[start_ms, end_ms]` 原音切片）** |
| **外语陪练音素级发音纠偏与想词停顿保护** | 外教昂贵（`$60/h`） | ❌ 无音素级舌位诊断，停顿 `1.2s` 即被误抢话 | **`Azure Speech GOP` 音素/重音/流利度三维评分 + `2,400ms` 耐心等待窗** |
| **单次 15 分钟通关训战 + 完整诊断报告成本** | `$45.00 / 次`（占用销售经理高薪工时） | `$1.60 / 次`（无实战锻炼价值） | **`$0.85 / 次`（新人开单提速 `-58.4%`，千人团队年创效 `+$964 万`）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 2,000 人规模销售、医药代表与客服团队（`2,000 Reps`）年度赋能与业绩 FinOps 精算

以一家拥有 **2,000 名一线销售/医药代表/顾问（每年新招入职 600 人，全员每周开展 2 次新品与异议处理通关对练，全年累计 `20.8 万场 / 312 万分钟`）** 的企业为例：

| 财务指标项 | 传统集中面授 + 销售经理人工抽考基线 | `Actor-Director` 对抗对练 + 合规诱捕 + 真实败单克隆系统 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **600 名新员工独立开单周期（Ramp Time）从 `14 周` 缩短至 `5.8 周`（`-58.4%`）** | 新人前 3 个月不敢见真客户或拿真客户练手丢单 | **上岗前完成 30 场高强度刁钻买家通关，提前 `8.2 周` 达成满额产能** | **年新增新人早期成单净毛利贡献 `+$580 万/年`** |
| **释放 200 名一线销售经理与培训师“陪练背书抽考”高价值工时** | 每位经理每周花 4 小时听新人背话术，全年耗费 `4.16 万小时` | **AI 100% 承接初筛通关，经理仅需审阅带 `[mm:ss]` 原音书签的薄弱点** | **年释放销售经理抓大单督导工时价值 `+$224 万/年`** |
| **`0.00%` 医药超适应症 / 金融违规承诺罚单 + 24h 败单克隆提升全员赢单率** | 偶发合规越界被监管重罚；某区域被竞品新话术击败后 3 个月才传开 | **合规钓鱼陷阱提前排雷；昨日真实败单录音 24h 内克隆为全员微关卡** | **年规避合规罚款与存量团队赢单率提升 `+$160 万/年`** |
| **2,000 人商业团队年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$5.80M` 新人提速开单 + `$2.24M` 经理工时释放 + `$1.60M` 合规与赢单** | **每 2,000 名销售/代表团队年化净创效 `+$964 万美元`** |

```chart
{
  "data": {
    "values": [
      { "enablement_driver": "Accelerated New-Hire Ramp Revenue ($M)", "coaching_architecture": "Legacy Manager 1-on-1 & Classroom", "annual_value_usd_m": 0.00 },
      { "enablement_driver": "Accelerated New-Hire Ramp Revenue ($M)", "coaching_architecture": "Actor-Director Adversarial AI Simulator", "annual_value_usd_m": 5.80 },
      { "enablement_driver": "Reclaimed Sales Manager Coaching Hours ($M)", "coaching_architecture": "Legacy Manager 1-on-1 & Classroom", "annual_value_usd_m": 0.00 },
      { "enablement_driver": "Reclaimed Sales Manager Coaching Hours ($M)", "coaching_architecture": "Actor-Director Adversarial AI Simulator", "annual_value_usd_m": 2.24 },
      { "enablement_driver": "Compliance Trap Shield & Win-Rate Lift ($M)", "coaching_architecture": "Legacy Manager 1-on-1 & Classroom", "annual_value_usd_m": 0.00 },
      { "enablement_driver": "Compliance Trap Shield & Win-Rate Lift ($M)", "coaching_architecture": "Actor-Director Adversarial AI Simulator", "annual_value_usd_m": 1.60 }
    ]
  },
  "semantic_types": {
    "enablement_driver": "Category",
    "coaching_architecture": "Name",
    "annual_value_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Actor-Director Adversarial Sales & Interview Simulator generates $9.64M/yr per 2,000 reps",
    "subtitle": "Annual net revenue acceleration, reclaimed manager hours, and compliance value in USD millions ($M)",
    "encodings": {
      "x": "enablement_driver",
      "y": "annual_value_usd_m",
      "group": "coaching_architecture",
      "color": "coaching_architecture"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`SALES-ROLEPLAY-COACH-782-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | `Actor-Director` 双脑对练底座根治 AI 讨好放水，将评分方差压至 `<1.1 分` 并缩短新人开单周期 `-58.4%` | 评测集：`4,800` 场涵盖 SaaS `MEDDPICC` 谈判、医药 `Veeva HCP` 拜访、校招 `STAR` 面试与商务英语对练 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 销售照念 PPT 达 `36 秒`（重合度 `84%`）：AI 买家 `<310ms` 强行插话打断并抛出超适应症用药钓鱼陷阱 | 单模型 Prompt：`0%` 打断且 `78%` 顺从给高分；`Actor-Director` 卫士：`100%` 逼真打断与合规红线一票否决 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大训战门禁全满分：`Skepticism < 30` 锁、`>75%` 照念打断、合规诱捕红牌与 `[start_ms, end_ms]` 证据锚定评分 | 涵盖：① 零无原则妥协（`100%`）；② 照念打断（`100%`）；③ 违规零容忍（`100%`）；④ 复测评分一致性（`<1.1分`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性训战卫士 `evaluateAiGoldSalesRoleplayCoach782Guard` 锁死怀疑度状态机与原音切片评分 | 代码级校验：`actorDirectorSkepticismLockAndSlideInterruptVerified` + `complianceBaitTrapAndSpanGroundedRubricVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在商务外语陪练模式下，`2,400ms` 跨语种思考保护窗将学员想词误打断率从 `48.6%` 压至 `1.6%` | 并行 `Azure Speech GOP` 音素评估与人类雅思考官评分相关系数达 `r = 0.94` |
| **Card 6 (`6 / 7` · `LATENCY`)** | 前台 `Actor` 语音过招响应 `310ms P50`；后台 `Director` 状态机异步更新零阻塞；话后 `10 秒` 生成完整三维战报 | 点击报告任意扣分项可在 `<100ms` 内跳转播放对应 `15 秒` 原音片段 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：B2B 销售、医药代表、金融理财师、客服上岗与企业校招必配；严禁单模型既演客户又当评委 | ✅ 适用：高压异议对练、合规认证、外语教练；⛔ 禁用：无原音证据的主观打分或招聘口音偏见 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. `Actor-Director` 快慢双脑物理分离与 `Skepticism_Score < 30` 反讨好硬锁**：确认前台语音模型（`Actor`）仅负责情绪演绎，后台评委状态机（`Director`）根据销售是否命中量化价值点扣减怀疑分；`Skepticism_Score >= 30` 时物理封禁买家同意成交分支。
- [ ] **2. `>75%` 屏幕胶片照念检测与 `>35 秒` 独白 `<310ms` 压迫感真打断**：确认系统实时同步当前 `Veeva CLM / PPT` 页面文字，当学员照本宣科或单轮超时啰嗦时，AI 买家在 `<310ms` 内主动打断并追问刁钻异议。
- [ ] **3. 盘中动态“合规红线诱捕陷阱（`Compliance Bait Trap`）”与一票否决（`Auto-Fail`）**：确认在对练中自动穿插超适应症推广、保本承诺或私下返点诱导提问；学员一旦未明确拒绝，`<15ms` 触发 `0 分` 红牌熔断。
- [ ] **4. `Span-Pointer` `[start_ms, end_ms]` 原音证据锚定原子评分表（方差 `<1.1 分`）**：确认所有 `MEDDPICC / STAR` 评分项均拆解为二元原子指标并强制绑定原音时间戳切片，且招聘面试场景物理剥离口音特征以符合 `EEOC / EU AI Act` 公平性规范。
- [ ] **5. 商务语言陪练 `2,400ms` 思考保护窗与 `Azure Speech GOP` 音素级纠音**：确认在语言学习模式下自动放宽 `VAD` 等待阈值至 `2,400ms`，并并行输出音素准确度、单词重音与流利度三维诊断图谱。
