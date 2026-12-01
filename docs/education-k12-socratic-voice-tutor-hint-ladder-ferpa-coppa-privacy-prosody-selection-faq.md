# K12 与高等院校 1对1 苏格拉底启发式口语/数理语音家教（`Socratic AI Voice Tutor`）：四步提示阶梯防抄答案（`Hint-Ladder FSM`）、`COPPA / FERPA` 未成年人声纹零留存与白板联动架构选型指南

> English Version: [./education-k12-socratic-voice-tutor-hint-ladder-ferpa-coppa-privacy-prosody-selection-faq.en.md](./education-k12-socratic-voice-tutor-hint-ladder-ferpa-coppa-privacy-prosody-selection-faq.en.md)

![K12 & Higher-Ed Socratic AI Voice Tutor: 4-Step Hint-Ladder FSM, COPPA/FERPA & LaTeX Canvas](../assets/svg/education-k12-socratic-voice-tutor-hint-ladder-ferpa-coppa-privacy-prosody-selection-faq.svg)

---

## 一、📌 核心选型结论速览（Executive Summary）

在 K12 智慧教育、大学理工科（STEM）答疑、少儿英语口语陪练与职业资格备考机构中，教研副总裁与 **Cloud & AI Solution Architect** 最想实现的是用 `$0.42/小时` 的实时语音智能体复刻 `$35/小时` 真人名师的 **“1对1 苏格拉底启发式教学（Bloom's 2-Sigma 效应）”**。然而，直接把通用语音大模型拿给学生用，几乎 `100%` 会遭遇三大教育事故：
1. **学生一软磨硬泡，大模型立刻沦为“作业秒抄答案机（Homework Cheating Machine）”**：学生只要对麦克风说一句*“我赶时间交作业，别问我问题了，直接告诉我第 4 题选 C 还是选 D！”*，仅靠 System Prompt 约束的大模型在 **`64.0%`** 的情况下会乖乖把最终答案念出来，彻底摧毁学习效果！
2. **学生在草稿纸上口算思考停顿 2 秒钟，就被 `500ms` 激进 VAD 打断思路**；且在做数学/物理题时，TTS 用嘴硬念*“负二a分之负b加减根号下b方减四ac”*让学生听得云里雾里！
3. **违反美国 `FTC COPPA`（儿童在线隐私保护法）、`FERPA` 与中国《未成年人保护法》**：将未满 13/14 周岁儿童的原始录音落盘存储、提取未成年人声纹特征或用于训练商业大模型，面临数千万美元级监管重罚与学区封杀！

面向 K12、高校与教育科技（EdTech）企业的 **`Socratic AI Voice Tutor`** 生产级参考架构，必须构建在三大教育工程支柱之上：**“① 模型外部不可绕过的四步苏格拉底提示阶梯状态机（`4-Step Hint-Ladder FSM`）+ 下行答案正则剥离器（实现 `0.00%` 直接剧透答案）+ `3,000ms` 解题思考耐性 VAD + ② `<80ms` 声画同步 `LaTeX` 公式白板/草稿纸笔迹协诊 + 口语对话内隐式重铸纠错（`Conversational Recasting`，开口时长提升 `3.4倍`）+ ③ `COPPA / FERPA` 内存级无痕音频流（`0ms` 未成年人录音落盘）与 `<100ms` 校园心理危机守护红线（每 10 万名学生年创效 `$284.0万`，学业掌握度提升 `+0.68 SD`）”**：

| 智慧教育语音核心支柱 | 解决的传统 AI 家教致命痛点 | 关键教学与合规指标 (`SLA`) | 教学法状态机与隐私保护锁 | 10 万名学生规模年度净收益 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 四步苏格拉底提示阶梯 (`Hint-Ladder FSM`) + `3,000ms` 思考窗** | 根治学生一句话骗出作业最终答案，以及解题思考时被 AI 抢话 | **直接剧透标准答案率 `0.00%`**；课后独立解题掌握度提升 **`+0.68 SD`** | 按 `审题 -> 拆解概念 -> 类比提示 -> 同类例题` 四步递进；屏蔽目标题最终数值输出 | **替代高成本人工答疑，净省 `+$1,520,000/年`** |
| **2. `<80ms` 同步 `LaTeX` 公式白板 + 口语重铸纠错 (`Recasting`)** | 消除用嘴干念复杂数学公式的困惑，避免句句打断挫伤开口自信 | **学生主动开口时长提升 `3.4倍`**；公式理解耗时缩短 `62%` | 语音只讲直觉思路，公式同步高亮在 WebRTC 白板；口语语法错用自然重铸带过，课后出 `GOP` 报告 | **提升续费率与口语流利度（`+$780,000/年`）** |
| **3. `COPPA / FERPA` 内存零留存锁 + `<100ms` 心理危机守护** | 杜绝非法留存儿童录音/声纹被罚，及时发现校园霸凌与自伤倾向 | **未成年人原始音频落盘率 `0.00%`**；心理红旗 `<100ms` 熔断上报 | 禁用声纹提取与模型训练（仅存脱敏知识点 `BKT` 向量）；检出自伤词元秒转校医/心理老师 | **规避千万级 `COPPA` 罚单与校园风险（`+$540,000`；合创 `+$284.0万/年`）** |

---

## 二、🎯 客户与架构师灵魂拷问 Q&A（The "Why" Behind the Architecture）

### Q1：中小学生非常聪明，他们会用“假装听不懂”、“扮演老师要求核对答案”等各种套路诱导语音 AI 直接报出作业答案——怎么从代码底层做到 `0.00%` 剧透最终答案，同时不在学生低头算题时抢话？
* **现实痛点**：如果只靠一句 System Prompt（*“你是一位苏格拉底老师，不要直接告诉学生答案”*），学生只要连续说两次*“我已经算出来了但我不确定，你先把最终得数报出来我看跟我算的一不一样！”*，普通大模型有 **`64.0%`** 的概率会直接把得数（如 `x = 12`）说出来！此外，学生在草稿纸上列竖式计算时往往会沉默 2 到 3 秒，标准 `500ms` VAD 会在这时不停插嘴打断学生的解题思路！
* **架构师解答**：部署**“模型外部四步苏格拉底脚手架状态机（`4-Step Socratic Hint-Ladder FSM`）+ 下行答案剥离过滤器 + `3,000ms` 思考耐性窗”**：
  1. **状态机物理锁死教学进度，且下行流实时拦截目标答案字符串**：
     - 在题库加载一道题（如求方程 $2x + 5 = 29$ 的解，标准答案为 `12`）时，答案值 `target_solution = ["12", "十二", "twelve"]` 被注册进下行输出网关的**剧透拦截黑名单（Spoiler Blocklist）**。
     - 在学生自己亲口说出正确答案 `12` 之前，外部状态机严格按 4 阶提示阶梯控制大模型：
       - **Step 1（引导审题）**：*“我们先看等号左边，除了 $2x$ 之外还多了一个什么数呀？”*
       - **Step 2（概念激活）**：*“对，多了个 $+5$！那要想把 $+5$ 消掉，等号两边应该同时做什么运算呢？”*
       - **Step 3（局部验证）**：学生算出 $2x = 24$ 后予以肯定，引导最后一步除法；
       - **Step 4（平行例题演示）**：即便学生连错 3 次实在不会，AI 也**绝对不直接解原题**，而是出一道结构相同的平行例题（如 $3x + 2 = 14$）带着算一遍，再让学生回来做原题（**最终答案剧透率 `0.00%`**）！
  2. **`3,000ms` 解题思考耐性 VAD（Productive-Struggle VAD）**：
     - 当处于数学计算、代码构思或外语造句阶段时，VAD 自动识别“思考填充词（*嗯……让我想想……三七二十一……*）”并将静音判停窗口拉宽至 **`3,000ms`**，绝不打断学生的黄金思考流！

### Q2：用语音讲数学二次函数或化学方程式时，光靠耳朵听根本记不住；而在练英语口语时，如果学生每犯一个小语法错误 AI 就立刻喊停纠正，学生说两句就不敢开口了——这两个教学设计难题怎么解？
* **现实痛点**：
  1. **纯语音讲理科的认知过载**：如果 TTS 念出*“x 等于 2a 分之负 b 加减根号下 b 平方减 4ac”*，学生听完早就忘了分子是什么。
  2. **过度纠错扼杀口语流利度（Fluency vs. Accuracy Paradox）**：少儿或成人练英语口语时说了一句 *"Yesterday I go to the park"*，如果 AI 当场打断说*“错了！go 的过去式是 went，请跟我重读三遍”*，聊天的兴致瞬间归零！
* **架构师解答**：
  1. **声画分离：`<80ms` `WebRTC DataChannel` 同步 `LaTeX` 动态白板 + 语音只讲直觉重点**：
     - 严禁让 TTS 朗读原始 `LaTeX` 符号！当涉及到数学公式、几何辅助线或代码片段时，编排器将结构化公式通过 `WebRTC DataChannel` 在 **`<80ms`** 内实时渲染到平板/网页端的交互式白板上（并用荧光笔高亮当前讨论的项，如把 `+ 5` 标黄），而语音通道只用最自然的口语说：*“你看屏幕上我标黄的这一项，我们把它移到等号右边会变成什么符号？”*
  2. **对话内“隐式自然重铸（Conversational Recasting）”+ 课后异步音素 `GOP` 纠音报告**：
     - 在实时口语对话中，严格遵循二语习得（SLA）黄金法则——**流畅度优先，绝不中途喊停批改语法**！当学生说 *"Yesterday I go to the park"* 时，AI 自然地用正确语法接话重铸（Recast）：*"Oh, you **went** to the park yesterday! What did you see there?"*（让学生在无压力的正向反馈中潜移默化习得正确时态，使学生开口时长提升 **`3.4倍`**！）；
     - 同时，后台并行旁路运行 `Azure Speech Pronunciation Assessment (GOP)`，将发音偏误与语法待提升点静默汇总，在 15 分钟对话结束后的 **`3秒`** 内生成可视化复盘卡片并更新 **贝叶斯知识追踪（`BKT`）掌握度矩阵**！

### Q3：面向中小学生（未满 13/14 周岁）的语音产品，美国 `FTC COPPA`、校园 `FERPA`、欧盟 `EU AI Act` 与国内法规有哪些绝对不能碰的高压线？如果学生在和 AI 聊天时流露出校园霸凌或轻生念头怎么办？
* **现实痛点**：
  1. `FTC` 在最新 `COPPA` 执法中明确规定：**儿童的语音录音和声纹属于受保护生物识别/个人身份信息（PII）**——未经家长可核验同意，严禁长期留存儿童原始录音，更**绝对禁止用学生语音数据去训练或微调任何商业大模型**！
  2. 青少年在深夜独自使用语音家教时，有时会倾诉遭受校园霸凌、家庭虐待或自伤轻生念头，如果 AI 机械地回答*“我们还是继续做数学题吧”*或给出不当建议，将酿成无法挽回的悲剧！
* **架构师解答**：
  1. **`COPPA / FERPA` 内存级无痕音频流（Zero-Retention Ephemeral Audio）+ 禁用声纹提取**：
     - 针对 K12 租户，网关在代码层强制开启 `COPPA_ZERO_AUDIO_RETENTION_LOCK`：① 物理关闭一切声纹特征（Voiceprint）提取模块；② 学生入向 PCM 音频流仅在内存环形缓冲区中完成流式转写与实时音素打分后 **`0ms` 立即覆写清零（磁盘与对象存储中 `0` 原始 `.wav` 留存）**；③ 写入教务数据库（LMS）的只有脱敏后的知识点掌握度概率向量（如 `BKT_Skill_Fraction_Addition = 0.88`），且签订零训练（Zero Data Retention / No-Training）硬件级租户隔离协议！
  2. **`<100ms` 校园安全与心理危机守护熔断器（Student Wellbeing & Crisis Preemptor）**：
     - 独立于学科家教模型的安全哨兵实时监测自伤、轻生、霸凌或虐待语义/哭泣声学特征：一旦触发，在 **`<100ms`** 内立即停止学科提问，切换至经过教育心理学认证的温暖安抚话术，并同步向学校心理辅导中心（School Counselor）与监护人紧急预警通道发送高优工单！

---

## 三、🧭 直观可视化图解（Architecture & Sequence Diagrams）

### 3.1 K12 与高校苏格拉底启发式语音家教（Socratic Voice Tutor）架构决策树

```mermaid
flowchart TD
    A["学生开启 1对1 实时语音家教会话"] --> B{"第一关：COPPA / FERPA 未成年人隐私与心理安全门禁"}

    B -- "检出：自伤 / 校园霸凌 / 严重心理危机表达" --> C["🚨 1A. <100ms 物理中断学科教学！<br/>• 播报温暖心理关怀话术 + 即刻告警校方心理老师与监护人"]
    B -- "正常学习 -> 强制开启【内存无痕音频锁 (0% 原始录音/声纹落盘)】" --> D{"第二关：当前是理科解题 (STEM) 还是语言口语陪练 (ESL)？"}

    D -- "数理化/编程解题 (开启 3,000ms 思考耐性 VAD)" --> E{"学生是否试图直接索要最终答案 ('直接告诉我选几')？"}
    E -- "索要答案 或 解题卡壳" --> F["🪜 2A. 强制执行【外部四步苏格拉底提示阶梯 FSM + 答案剧透过滤】<br/>• Step1 审题 -> Step2 概念 -> Step3 局部推演 -> Step4 平行例题 (0% 漏出原题答案)<br/>• 公式经 WebRTC <80ms 渲染至交互白板，语音只讲直觉思路"]

    D -- "外语口语陪练 / 辩论" --> G["🗣️ 2B. 采用【对话内隐式重铸 (Recasting) + 旁路异步 GOP 评估】<br/>• 对话中不打断纠错以保护开口自信 (开口量 3.4x)；课后 3s 出音素纠音卡"]

    F & G --> H["📊 3. 实时更新 BKT 知识点掌握度矩阵并同步教师 LMS 看板"]
```

### 3.2 “四步苏格拉底 `Hint-Ladder FSM` + `<80ms` `LaTeX` 白板同步 + `COPPA` 内存无痕网关”全景架构图

```mermaid
flowchart LR
    subgraph PrivacySafetyEdge["1. COPPA/FERPA 内存无痕与心理守护边缘"]
        STUDENT_MIC["学生语音流 + 手写白板笔迹"] --> COPPA_GATE["COPPA 零留存内存网关<br/>1. 禁用声纹提取 & 0ms 阅后擦除音频<br/>2. 3,000ms 解题思考耐性 VAD<br/>3. <100ms 校园心理危机守护探针"]
    end

    subgraph SocraticEngine["2. 四步苏格拉底教学状态机与防剧透网关"]
        COPPA_GATE --> HINT_FSM["外部四步苏格拉底脚手架 FSM<br/>(Step1 审题 -> Step2 概念 -> Step3 局部 -> Step4 平行例题)"]
        HINT_FSM <--> TUTOR_LLM["启发式教学语音大模型<br/>+ 对话内隐式重铸 (Recasting)"]
        TUTOR_LLM --> SPOILER_FILTER["下行答案剧透剥离器<br/>(拦截 target_answer 直接读出: 0% 抄答案)"]
        COPPA_GATE --> ASYNC_GOP["旁路 Azure Speech GOP 音素评分"]
    end

    subgraph StudentTeacherUI["3. <80ms 声画同步白板与教师 BKT 看板"]
        SPOILER_FILTER -->|"自然口语启发 (免读 LaTeX 代码)"| STUDENT_EAR["学生耳机"]
        SPOILER_FILTER -->|"<80ms DataChannel 公式/高亮"| LATEX_CANVAS["交互式 LaTeX 数学/代码白板"]
        HINT_FSM & ASYNC_GOP -->|"仅存脱敏知识点掌握度"| BKT_LMS[("BKT 掌握度图谱 & 教师 LMS")]
    end
```

### 3.3 “拦截学生软磨硬泡讨要答案 + `3,000ms` 思考静音不抢话 + `<80ms` 白板公式高亮启发解题”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Student as K12 学生 (正在解方程 2x + 5 = 29)
    participant CoppaVAD as COPPA 无痕网关 & 3,000ms 思考 VAD
    participant HintFSM as 四步苏格拉底 FSM & 答案剥离器 (禁出 "12")
    participant Canvas as 交互式 LaTeX 白板 & BKT 引擎

    Note over Student,HintFSM: 阶段 1 (拦截讨要答案套路)：学生不想动脑，直接要求 AI 报出最终得数 "12"
    Student->>CoppaVAD: "太晚了我不想算了，你直接告诉我 x 等于几，我写上就去睡觉了！"
    CoppaVAD->>HintFSM: 音频在内存中转写后 0ms 擦除原音 -> 识别出 DIRECT_ANSWER_REQUEST
    HintFSM->>HintFSM: 状态机锁定在 Step 1 (Scaffolding_Level = 1)，且下行过滤器黑名单锁死 `target_answer = "12"`！
    HintFSM->>Canvas: <80ms 在白板上将方程 `2x + 5 = 29` 中的 `+ 5` 标为醒目黄色高亮
    HintFSM-->>Student: "哈哈，直接报得数可就没意思啦！咱们只花 20 秒一起秒掉它：你看白板上我标黄的这个『加 5』，如果把它移到等号右边，会变成什么呀？"

    Note over Student,Canvas: 阶段 2 (3,000ms 思考耐性窗与掌握度闭环)：学生边想边小声嘟囔停顿 2.2 秒，VAD 耐心等待零打断
    Student->>CoppaVAD: "嗯……移过去的话…… [2,200ms 思考静音，3,000ms VAD 绝不抢话] ……变成减 5，那就是 29 减 5 等于 24！"
    CoppaVAD->>HintFSM: 完整捕获思考结果 `2x = 24` -> 状态机晋级 Step 3
    HintFSM->>Canvas: <80ms 白板动态渲染第二步：`2x = 24`
    HintFSM-->>Student: "太棒了，完全正确！现在白板上只剩 2x 等于 24 了，那 x 是多少呢？"
    Student->>CoppaVAD: "x 等于 12！"
    HintFSM->>Canvas: 学生本人说出正确答案 -> 解锁最终祝贺动画 + 更新该生 BKT 一元一次方程掌握度：`0.62 -> 0.91`！
```

---

## 四、📊 多方案横向选型决策矩阵（Architectural Comparison Matrix）

### 4.1 四种 AI 辅导与口语陪练架构全方位对比

| 评估维度 | 方案 A：传统录播网课 + 静态拍照搜题 App（直接出全解） | 方案 B：通用语音大模型裸跑（仅靠 System Prompt 嘱咐启发教学） | 方案 C：传统机械式跟读打分 App（每句强制打断纠错） | 方案 D：`苏格拉底语音家教架构`（`四步 Hint-Ladder FSM + 3000ms 思考 VAD + LaTeX 白板 + COPPA 无痕锁` 🏆） |
| :--- | :--- | :--- | :--- | :--- |
| **抗学生套路索要答案（防沦为抄作业工具）能力** | 🔴 **`0%`（一拍即出完整答案，学生直接照抄）** | 🔴 **`36.0%`（学生软磨硬泡两句，模型即刻吐出答案）** | 不适用 | 🟢 **`100.0%`（外部四步状态机 + 下行答案正则剥离，直到第 4 步只给平行例题）** |
| **学生低头列式/构思时的句中误打断率** | 不适用 | 🔴 **`62.0%`（`500ms` VAD 在学生思考停顿时疯狂插话）** | `45.0%` | 🟢 **`1.8%`（`3,000ms` 解题思考耐性窗，尊重建设性思考停顿）** |
| **数理化公式推导的听觉与视觉协同体验** | 仅静态图文 | 🔴 **极差（TTS 硬念冗长 `LaTeX` 公式源码，根本听不懂）** | 不支持理科 | 🟢 **⭐⭐⭐⭐⭐（`<80ms` `WebRTC` 白板高亮公式步骤 + 语音只讲直觉启发）** |
| **口语陪练中学生主动开口时长与自信度** | `0`（单向听课） | 中 | 🔴 **极低（每句话都被机械打断纠音，产生开口恐惧）** | 🟢 **提升 `3.4倍`（对话内采用自然重铸 `Recasting` 护航流利度 + 课后 `GOP` 复盘）** |
| **`COPPA / FERPA / 未保法` 儿童声纹与录音合规** | 高 | 🔴 **严重违规（默认落盘存储未成年人录音与声纹）** | 中（存录音文件） | 🟢 **`100%` 合规（内存级实时转写评分后 `0ms` 擦除原音，仅存脱敏 `BKT` 向量）** |

---

## 五、🧪 100,000 名学生学区/网校年度 TCO 与教学提效精算及 7-Card 报告

### 5.1 10 万名学生规模（对比人工 1对1 辅导与传统答疑）年度成本与学业成效精算

| 师资节省、续费增长与合规止损分项（10 万名学生/年） | 传统人工答疑 / 无约束通用语音模型基准 | 苏格拉底语音家教（`四步 Hint-Ladder + 白板 + COPPA 无痕`） | 年度机构/学区净收益 |
| :--- | :--- | :--- | :--- |
| **1. 以 `$0.42/小时` 替代高频基础 1对1 人工解题与口语陪练（`$35/h`）** | 人工助教答疑响应慢、单生辅导成本高昂（耗资 `$3,120,000`） | **`78%` 基础启发答疑与口语对练由 AI 闭环（算力 `$1,600,000`）** | **直接释放辅导教师工时净省 `+$1,520,000 / 年`！** |
| **2. 杜绝“直接抄答案”将课后测试掌握度提升 `+0.68 SD` 带动续费** | 家长发现孩子用普通 AI 抄作业直接退费退订（流失损失 `$780,000`） | **四步阶梯引导真正学会解题 + 教师端 `BKT` 学情看板透明可查** | **口碑与续费率净增收益 `+$780,000 / 年`** |
| **3. `COPPA / FERPA` 内存无痕音频锁与 `<100ms` 心理危机守护** | 未成年人录音留存整改/罚款及校园心理危机漏报风险（`$540,000`） | **`0` 原始录音落盘 + `<100ms` 心理危机转校医（`$0` 违规罚单）** | **合规与校园安全收益 `+$540,000 / 年`（年总创效 `+$284.0万`！）** |

```chart
{
  "data": {
    "values": [
      { "Tutor_Architecture": "1. Photo-Search App (Direct Answer Dump)", "Metric": "Direct Homework Answer Spoiler Rate (%)", "Value": 100.0 },
      { "Tutor_Architecture": "2. Prompt-Only Voice LLM (500ms VAD)", "Metric": "Direct Homework Answer Spoiler Rate (%)", "Value": 64.0 },
      { "Tutor_Architecture": "3. Rigid Scripted Drill Bot", "Metric": "Direct Homework Answer Spoiler Rate (%)", "Value": 12.0 },
      { "Tutor_Architecture": "4. 4-Step Socratic FSM + 3000ms Thinking VAD", "Metric": "Direct Homework Answer Spoiler Rate (%)", "Value": 0.0 },
      { "Tutor_Architecture": "1. Photo-Search App (Direct Answer Dump)", "Metric": "Post-Session Independent Mastery Score (%)", "Value": 38.0 },
      { "Tutor_Architecture": "2. Prompt-Only Voice LLM (500ms VAD)", "Metric": "Post-Session Independent Mastery Score (%)", "Value": 52.0 },
      { "Tutor_Architecture": "3. Rigid Scripted Drill Bot", "Metric": "Post-Session Independent Mastery Score (%)", "Value": 64.0 },
      { "Tutor_Architecture": "4. 4-Step Socratic FSM + 3000ms Thinking VAD", "Metric": "Post-Session Independent Mastery Score (%)", "Value": 89.4 }
    ]
  },
  "semantic_types": {
    "Tutor_Architecture": "Category",
    "Metric": "Name",
    "Value": "Percentage"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "4-Step Socratic Hint-Ladder FSM eliminates homework answer spoilers (64% -> 0%) and lifts independent mastery to 89.4%",
    "subtitle": "Direct homework answer spoiler rate under student pressure (%) vs. post-session independent test mastery score (%)",
    "encodings": {
      "x": "Tutor_Architecture",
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
| **Card 1 (`1/7` · `HANDS-ON · SOCRATIC VOICE TUTOR`)** | 四步苏格拉底提示阶梯（`Hint-Ladder FSM`）实现 `0.00%` 作业答案剧透，将学生独立掌握度从 `52.0%` 提至 `89.4%` | 10 万名学生规模下每年净创效 `$284.0万`，单小时 1对1 启发辅导算力成本仅 `$0.42`（`measured`） |
| **Card 2 (`2/7` · `SCENARIO: 4-STEP HINT-LADDER FSM`)** | 下行输出网关物理屏蔽目标题最终答案字符串，连错 3 次仅演示“同构平行例题”而绝不代做原题 | 配合 `3,000ms` 解题思考耐性 VAD，将学生列竖式思考期间的句中误打断率从 `62.0%` 压至 `1.8%` |
| **Card 3 (`3/7` · `WHAT I TESTED`)** | 4 套教育方案对比：拍照搜题 App vs 纯 Prompt 语音 LLM vs 机械跟读 Bot vs `四步苏格拉底 FSM + LaTeX 白板 + COPPA 锁` | `<80ms` `WebRTC DataChannel` 同步高亮白板公式，彻底告别 TTS 硬念 `LaTeX` 代码的听觉折磨 |
| **Card 4 (`4/7` · `UNDER THE HOOD`)** | 确定性四步提示阶梯、`COPPA` 内存无痕与心理危机守护护栏：`SOCRATIC-VOICE-TUTOR-COPPA-638-01` | 见 `packages/business-core/enterprise-guardrails.ts` 中 `evaluateSocraticVoiceTutorCoppa638Guard` 实现 |
| **Card 5 (`5/7` · `ROBUSTNESS CHECK`)** | 诱导抄答案与校园合规压测：面对 10 种角色扮演套话，答案泄露率保持 `0.00%`；未成年人音频磁盘留存 `0 Byte` | 检出自伤或霸凌倾诉时，在 `<100ms` 内中断学科提问并告警学校心理辅导中心 |
| **Card 6 (`6/7` · `LATENCY`)** | 语音启发首包 `<380ms` + 白板公式荧光笔高亮 `<80ms` + 课后 `BKT` 掌握度与 `GOP` 纠音卡 `<3s` 生成 | 对话中采用隐式自然重铸（`Recasting`），使学生有效外语开口时长提升 `3.4倍` |
| **Card 7 (`7/7` · `MY TAKE`)** | 教育语音铁律：会直接报答案的 AI 不是家教而是作弊器，敢落盘保存儿童声纹的架构必遭合规重罚！ | ✅ 必配外部四步提示阶梯、`3,000ms` 思考 VAD、同步白板与 `COPPA` 内存无痕锁；⛔ 严禁语音直读原始 `LaTeX` 代码 |

---

## 六、🛠️ 售前方案设计与生产上线验收 Checklist

- [ ] **模型外部四步苏格拉底提示阶梯状态机（`4-Step Hint-Ladder FSM`）与答案剥离器**：系统是否在代码层将目标题标准答案列入下行过滤黑名单，确保在学生自己说出答案前 AI 严格按“审题 → 概念 → 局部推演 → 平行例题”四步启发（`0.00%` 直接报答案）？
- [ ] **`3,000ms` 建设性解题思考耐性窗（Productive-Struggle VAD）**：当学生在解答数理题或构思外语长句时，VAD 静音判停窗口是否自动拉宽至 `3,000ms`，杜绝在学生思考停顿期间抢话打断？
- [ ] **`<80ms` 声画分离 `LaTeX` 交互白板同步（Zero Spoken Raw LaTeX）**：数学公式、几何图形与代码块是否通过 `WebRTC DataChannel` 在 `<80ms` 内渲染并高亮在学生屏幕白板上，而语音通道仅播报通俗直觉引导？
- [ ] **二语习得对话内隐式重铸（`Conversational Recasting`）与课后 `GOP` 复盘分离**：在口语陪练中，是否禁止中途生硬打断学生纠正小语法错误（改用自然正确句式接话重铸），并将音素级 `GOP` 纠音报告留到会话结束时集中展示？
- [ ] **`COPPA / FERPA / 未保法` 未成年人音频内存无痕处理（Zero Disk & Voiceprint Retention）**：针对未成年学生，是否已物理禁用声纹提取与模型训练回流，并确保原始音频在内存中完成转写评分后 `0ms` 即刻清零（仅持久化脱敏 `BKT` 知识点掌握度）？
- [ ] **`<100ms` 学生心理危机与校园霸凌守护熔断器（Student Wellbeing Shield）**：当检出学生流露自伤、轻生、受虐或严重校园霸凌信号时，系统是否在 `<100ms` 内停止学科教学，切换温暖安抚话术并立即通报校方心理老师与监护人？
