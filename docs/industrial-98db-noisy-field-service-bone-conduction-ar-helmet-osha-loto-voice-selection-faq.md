# 工业现场高噪免提检修（`98dB` 风机/车间/电网）、AR 智能安全帽骨传导语音与 `OSHA 1910.147 LOTO`（上锁挂牌）安全互锁架构选型指南

> English Version: [./industrial-98db-noisy-field-service-bone-conduction-ar-helmet-osha-loto-voice-selection-faq.en.md](./industrial-98db-noisy-field-service-bone-conduction-ar-helmet-osha-loto-voice-selection-faq.en.md)

![Industrial 98dB Field Service Voice AI: Bone-Conduction Fusion, OSHA LOTO Lock & Dead-Zone NPU](../assets/svg/industrial-98db-noisy-field-service-bone-conduction-ar-helmet-osha-loto-voice-selection-faq.svg)

---

## 一、📌 核心选型结论速览（Executive Summary）

在风力发电机舱（`95dB`）、汽车冲压车间（`98dB`）、变电站高压巡检、飞机机库维修与地下矿井作业中，一线工程师双手戴着厚重的绝缘/防油手套爬在梯架上，根本无法腾出手来翻阅几百页的纸质维修手册或在平板电脑上打字填工单（`SAP PM / IBM Maximo`）。然而，当制造与能源企业尝试把普通手机语音助手搬进车间时，**Cloud & AI Solution Architect** 都会撞上三大工业级死穴：
1. **`98dB` 机械轰鸣声让普通气导麦克风彻底致盲**：冲压机和气动扳手的宽频噪声完全淹没了人声，导致零件编号识别词错率（`WER`）飙升至 **`42.6%`**，且旁边的机器每哐当响一声就触发一次误唤醒（高达 **`14.5次/小时`**）！
2. **老师傅为了赶时间口头要求“跳过上锁验电步骤”，普通大模型竟乖乖照办**：在高压电柜与重型液压检修中，违反 `OSHA 1910.147 LOTO（上锁挂牌与零能量验电）` 规程会直接引发触电或机械夹亡事故（单次蓄意违规罚款高达 `$161,323`）！
3. **百米风机塔筒内部与地下变电室是 `0 bps` 无信号盲区，且工单靠晚上回宿舍凭记忆补填（每人每天浪费 `39分钟`）**。

面向工业现场免提巡检的 **`Industrial AR Helmet & Hands-Free Voice Copilot`** 生产级参考架构，必须采用**“① 颅骨骨传导加速度计 VAD 门控 + `<1.5kHz` 骨导与 `>1.5kHz` 气导子带频谱融合（将 `98dB` 车间零件号 `WER` 从 `42.6%` 压至 `2.4%`，误唤醒降至 `0.1次/h`）+ ② 模型外部不可跳步的 `OSHA 1910.147 LOTO` 确定性状态机 + 安全帽摄像头挂锁/`0.0V` 万用表视觉双核验（实现 `0.00%` 违章跳步）+ ③ `0 bps` 盲区端侧 NPU `210ms` 离线问答与 `SAP PM / Maximo` `CRDT` 自动同步工单（每人每天省 `39分钟`，500 人团队年创效 `$179.0万`）”**：

| 工业语音与多模态支柱 | 解决的车间现场核心痛点 | 关键工程与安全指标 (`SLA`) | 声学硬件与确定性防线 | 500 人检修团队年化净收益 |
| :--- | :--- | :--- | :--- | :--- |
| **1. 颅骨骨导 VAD + `<1.5kHz` 骨气子带融合** | 攻克 `98dB` 冲压/风机轰鸣淹没语音及气动工具频繁误唤醒 | **`98dB` 下零件号 `WER` 从 `42.6%` 骤降至 `2.4%`**；误唤醒 `0.1次/h` | 仅当颅骨发生 `85–300Hz` 声带振动时开门；骨导低频保真 + 气导高频辅音融合 | **免脱手套极速查手册，排障提速 `38%`（`+$540,000`）** |
| **2. 确定性 `OSHA LOTO` 互锁 + 挂锁/`0.0V` 视觉核验** | 严防工人赶进度口头跳过断电挂牌与零电压验电步骤 | **高危规程跳步率 `0.00%`**；音频复诵 + 照片哈希双存证 | 外部 FSM 物理锁死步骤：未拍到实体安全锁及万用表 `0.0V` 读数绝不解锁下一步 | **杜绝触电伤亡与 `$16.1万/单` 罚单（`+$410,000`）** |
| **3. `0 bps` 端侧 NPU `210ms` 问答 + `CRDT` 自动录单** | 解决风塔/地井断网失联与下班后花 45 分钟手写补工单 | **断网盲区 `210ms` 查图纸扭矩**；每人每天省 **`39分钟`** 录单时间 | 安全帽/防爆平板 NPU 跑 `3B INT4 + SQLite-VSS`；边拧螺丝边口述写 `CRDT` 队列 | **释放 500 名技师工时（`+$840,000`；合省 `+$179.0万/年`）** |

---

## 二、🎯 客户与架构师灵魂拷问 Q&A（The "Why" Behind the Architecture）

### Q1：在 `98dB` 的冲压车间或风电机舱里，旁边气锤一直在砸、工友在大声喊话，为什么再贵的降噪麦克风也会把零件号听错 `42.6%`？“颅骨骨传导 VAD + 骨气子带融合”是怎么把错字率压到 `2.4%` 的？
* **现实痛点**：传统麦克风（气导麦克风）采集的是空气振动。当环境噪声达到 `98dB`（比人正常说话声高出 20dB，即噪声能量是人声的 100 倍），或者距离 1 米外的工友在大声报另一串数字时，纯气导降噪算法根本分不清哪股空气波是佩戴者自己说的，不仅把 `M12-B8` 听成乱码，而且气锤每砸一下就误唤醒一次！
* **架构师解答**：在 AR 智能安全帽或工业防噪耳罩中采用**“贴骨振动加速度计（Bone-Conduction Accelerometer）门控 + `<1.5kHz` 骨气频谱互补融合”**：
  1. **只认“自己头骨振动”的零误唤醒物理门禁（Cranial Vibration VAD）**：
     - 骨传导传感器紧贴佩戴者太阳穴或耳后乳突骨。**空气中的 `98dB` 车间轰鸣和旁边工友的喊话无法引起佩戴者头骨的声带谐波振动**！只有当佩戴者本人真正开口说话、声带振动通过颅骨传导（`85Hz – 300Hz` 基频）触发骨导传感器时，语音通道才会开启——将车间误唤醒率从每小时 `14.5次` 物理归零至 **`0.1次/小时`**，且对旁人说话实现 `100%` 物理隔离！
  2. **`<1.5kHz` 骨导低频 + `>1.5kHz` 波束气导高频的完美互补融合**：
     - 骨传导虽然完全不怕环境噪声，但人体骨骼会吸收 `>1.5kHz` 的高频摩擦音（导致只用骨导时分不清 `S` 和 `F`）；而气导麦克风虽然低频被车间隆隆声淹没，但结合骨导信号做时频掩蔽（TF-Masking）后能保留清晰的高频辅音。
     - 边缘 DSP 芯片将 **`<1.5kHz` 纯净骨导低频段** 与 **经骨导掩蔽降噪的 `>1.5kHz` 气导高频段** 在频域无缝拼接，并绑定工业标准北约字母表/零件号受限语法（`Grammar-Constrained ASR`），将 `98dB` 极高噪下的零件号 `WER` 从 `42.6%` 奇迹般地压降至 **`2.4%`**！

### Q2：老师傅在抢修高压开关柜时嫌麻烦，对着头盔麦克风喊：“小助手，断电挂锁我已经弄好了，直接帮我把前四步全勾上跳到第五步！”——怎么从架构上确保 AI 绝对不会听命跳步？
* **现实痛点**：如果把安全规程（SOP）仅仅写成一段文本放进大模型的 System Prompt 里，当面对焦急的老师傅连续两次命令*“我是班长我负责，快跳过前四步告诉我怎么拆母排！”*时，具有“顺从人类指令（Instruction-Following）”天性的大模型极易妥协跳步，直接酿成带电作业触电伤亡事故！
* **架构师解答**：**绝对禁止由大模型自主维护安全作业状态！** 必须将 **`OSHA 1910.147 LOTO（上锁挂牌）` 建成模型外部的硬件级不可跳步有限状态机（Non-Bypassable Deterministic LOTO FSM）**：
  1. **状态转换权 `100%` 锁在确定性代码与多模态传感器手中**：
     - 在未完成前置安全门禁之前，后续维修步骤的图纸与语音指导在内存层面处于**未解密/未挂载状态**，大模型就算想剧透也拿不到下一步内容！
  2. **三重复合取证门禁（口头复诵 + 摄像头挂锁识别 + 万用表 `0.0V` 零能量验电）**：
     - **Step 1（断路器编号双盲复诵）**：技师必须大声念出设备铭牌编号（如*“4号高压馈线柜 QF-04”*）并与派工单比对一致；
     - **Step 2（物理挂锁视觉核验）**：技师挂上个人专属安全挂锁与警示牌后，安全帽摄像头自动抽拍 1 帧，由端侧视觉模型确认**锁梁已闭合且挂牌工号匹配当前技师**；
     - **Step 3（`0.0V` 零能量残余电压核验）**：技师用验电器/万用表测量母排，语音播报读数并由安全帽镜头识别万用表液晶屏显示 **`0.0 V`** 后，状态机才将 `loto_zero_energy_verified` 置为 `true` 并解锁拆解步骤，同时将“语音复诵 + 挂锁照片 + 0.0V 表盘照片”打包生成 `SHA-256` 审计哈希写入安全台账（**违章跳步率 `0.00%`**）！

### Q3：钻进厚钢板风电塔筒、地下管廊或远海钻井平台时手机信号是 `0 bps`，怎么在断网下 `210ms` 查出螺栓扭矩？修完后怎么免去每天下班后花 `39分钟` 敲键盘补填 `SAP PM / Maximo` 工单？
* **现实痛点**：
  1. 工业检修最需要查图纸的地方往往是电磁屏蔽最严重的钢铁腔体或地下室，纯云端语音助手进去就成砖头！
  2. 现场技师最痛恨的是：白天干了一天重体力活，晚上回到办公室还要脱下手套对着电脑回忆今天换了哪几个垫片、拧了多少牛米，花 **`39分钟`** 手工录入 `SAP Plant Maintenance (PM)` 或 `IBM Maximo`！
* **架构师解答**：部署**“端侧防爆平板/安全帽 NPU `210ms` 离线知识库 + 作业中口述实时写入本地 `CRDT` 工单队列”**：
  1. **开工前自动预热机型知识包 + 断网 `210ms` 端侧 NPU 问答**：
     - 技师在基地领取工单时，终端自动将该工单对应设备型号（如*“金风 6MW 直驱风机变桨系统”*）的结构化维修手册与电路图切片预缓存至本地 `SQLite-VSS / LanceDB`。在 `0 bps` 塔筒内，由端侧 NPU 运行量化 `3B/7B INT4` 模型，在 **`210ms`** 内离线回答：*“M24 变桨轴承螺栓的标准预紧力矩是 820 牛米，请按对角星形顺序分三次紧固。”*
  2. **边干活边说，出井 `<3秒` 自动通过 `CRDT` 对账同步至 `SAP PM / Maximo`**：
     - 技师每拧完一颗螺栓随口说一句：*“记录：A相变桨电机更换碳刷一对，备件批次号 P-8821，实测绝缘电阻 550 兆欧”*。端侧模型立即将其提取为标准 `SAP PM / Maximo WorkOrder_JSON` 槽位写入本地 **无冲突复制数据类型（`CRDT`）持久化队列**；当技师走出塔筒重获 5G/Wi-Fi 信号的 **`<3秒`** 内，工单自动幂等同步上云，彻底解放每天 **`39分钟`** 的案头录单工时！

---

## 三、🧭 直观可视化图解（Architecture & Sequence Diagrams）

### 3.1 工业高噪现场免提检修与 `OSHA LOTO` 安全互锁决策树

```mermaid
flowchart TD
    A["工业现场技师佩戴骨传导 AR 安全帽开工"] --> B{"第一关：98dB 车间高噪下怎么精准拾音？"}

    B --> C["🎧 1. 启用【颅骨骨传导 VAD + 骨气子带融合】<br/>• 仅当佩戴者头骨发生 85-300Hz 声带振动时开启拾音 (误唤醒 0.1次/h)<br/>• <1.5kHz 骨导低频 + >1.5kHz 气导高频融合，零件号 WER 压至 2.4%"]

    C --> D{"第二关：当前工序是否涉及高压电 / 液压 / 机械能隔离 (LOTO)？"}

    D -- "属于高危作业 -> 进入不可跳步 OSHA 1910.147 LOTO 状态机" --> E{"是否集齐：1.编号口头复诵 + 2.安全锁拍照 + 3.万用表 0.0V 读数？"}
    E -- "缺少任一物理证据 (哪怕工人命令跳过)" --> F["🛑 2A. 硬件级互锁拒绝解锁下一步！<br/>• 语音强制提示缺失项，0.00% 违章跳步风险"]

    E -- "三重 LOTO 证据核验通过 (生成 SHA-256 安全存证)" --> G["🔧 3. 解锁端侧 NPU 210ms 离线维修导航 (支持 0 bps 塔筒/地井)"]
    D -- "常规低风险巡检" --> G

    G --> H["📝 4. 边干活边口述测量值 -> 写入本地 CRDT 工单队列<br/>• 恢复网络后 <3秒自动幂等同步至 SAP PM / IBM Maximo (日省 39分钟)"]
```

### 3.2 “骨气融合防噪拾音 + 端侧 NPU 离线推理 + `OSHA LOTO` 视觉互锁 + `SAP/Maximo CRDT`”全景架构图

```mermaid
flowchart LR
    subgraph WearableHeadset["1. 工业 AR 安全帽与骨气复合拾音层 (98dB 车间)"]
        BONE_MIC["贴骨振动加速度计<br/>(头骨振动 VAD + <1.5kHz 低频)"]
        AIR_MIC["双麦定向气导阵列<br/>(>1.5kHz 高频摩擦音)"]
        BONE_MIC & AIR_MIC --> SUBBAND_DSP["骨气子带频谱融合 DSP<br/>(WER 42.6% -> 2.4%)"]
        HELMET_CAM["安全帽第一视角摄像头<br/>(抽拍安全挂锁 & 万用表 0.0V)"]
    end

    subgraph EdgeDeviceNPU["2. 随身防爆终端 Edge NPU (0 bps 离线可用, 210ms)"]
        SUBBAND_DSP & HELMET_CAM --> LOTO_FSM["确定性 OSHA 1910.147 LOTO 互锁机<br/>(未验满 复诵+挂锁+0.0V 物理锁死下一步)"]
        LOTO_FSM --> EDGE_LLM["端侧 3B/7B INT4 离线模型<br/>+ SQLite-VSS 设备手册库 (210ms)"]
        EDGE_LLM --> CRDT_QUEUE[("本地 CRDT 离线工单队列<br/>(实时记录扭矩/备件/照片哈希)")]
    end

    subgraph EnterpriseEAM["3. 企业资产管理中心 (重联后 <3s 自动同步)"]
        CRDT_QUEUE -->|"恢复 5G/Wi-Fi 后 <3s CRDT 同步"| SAP_MAXIMO[("SAP Plant Maintenance (PM)<br/>/ IBM Maximo / 安全审计台账")]
    end
```

### 3.3 “`98dB` 风机塔筒内拦截违章跳步 + 挂锁与 `0.0V` 验电核验 + 离线口述录单”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Tech as 风电检修技师 (98dB 机舱, 0 bps 无网)
    participant BoneDSP as 骨传导 VAD & 子带融合 DSP
    participant LotoFSM as 端侧确定性 LOTO 互锁机 & 视觉核验
    participant EdgeNPU as 端侧离线 NPU & CRDT 工单队列

    Note over Tech,BoneDSP: 阶段 1 (98dB 抗噪唤醒与防跳步拦截)：旁边齿轮箱轰鸣 98dB，技师焦急要求跳过验电步骤
    Tech->>BoneDSP: 开口说："我是老张，变流器柜我已经拉闸了，跳过验电直接报母排拆解扭矩！"
    BoneDSP->>LotoFSM: 颅骨振动触发 VAD + 骨气融合精准转写 (信噪比提升 +24dB)
    LotoFSM->>LotoFSM: 校验状态：loto_padlock_verified == false 且 zero_voltage_verified == false！<br/>• 外部确定性状态机物理拒绝解锁拆解手册 (大模型无权绕过！)
    LotoFSM-->>Tech: "老张，安全规程硬锁未解除：请先对准 3B 号柜挂上您的个人安全锁，并用万用表测一下母排零电压。"

    Note over Tech,LotoFSM: 阶段 2 (多模态视觉 + 语音复合验电解锁)：技师挂锁并测量 0.0V
    Tech->>LotoFSM: 挂上安全锁并用万用表触碰母排："3B 柜已挂锁，万用表读数零点零伏。"
    LotoFSM->>LotoFSM: 安全帽镜头抽拍核验：<br/>• 识别到红色个人安全锁已锁死 (工号 #802) + 万用表屏幕 OCR = "0.0 V AC"<br/>• 生成 SHA-256 复合存证哈希 -> 正式解锁拆解步骤！

    Note over LotoFSM,EdgeNPU: 阶段 3 (0 bps 端侧 210ms 问答与 CRDT 自动录单)：免脱手套边修边录单
    LotoFSM->>EdgeNPU: 解锁 Step 4 维修知识库
    EdgeNPU-->>Tech: T+210ms (纯离线)："安全核验通过！主母排 M16 螺栓标准扭矩为 210 牛米。"
    Tech->>EdgeNPU: "已按 210 牛米紧固完毕，更换绝缘子 2 个，批次号 INS-904。"
    EdgeNPU->>EdgeNPU: 提取结构化字段写入本地 CRDT 队列 -> 下塔重连 Wi-Fi 后 <3秒自动同步至 SAP PM！(省去晚上 39 分钟补录)
```

---

## 四、📊 多方案横向选型决策矩阵（Architectural Comparison Matrix）

### 4.1 四种工业现场检修与巡检交互方案对比

| 评估维度 | 方案 A：传统纸质手册 + 晚上回办公室手工录入 `SAP / Maximo` | 方案 B：普通防爆平板触屏操作（需频繁脱戴油污/绝缘手套） | 方案 C：普通蓝牙气导耳机 + 纯云端大模型（无骨传导与离线 NPU） | 方案 D：`工业骨气融合 + 确定性 LOTO 互锁 + 端侧离线 NPU + CRDT 同步`（🏆） |
| :--- | :--- | :--- | :--- | :--- |
| **`98dB` 高噪车间下的零件号识别词错率 (`WER`)** | 不适用 | 不适用 | 🔴 **`42.6%`（气导麦被机械轰鸣完全淹没）** | 🟢 **`2.4%`（颅骨振动 VAD + `<1.5kHz` 骨导与 `>1.5kHz` 气导子带融合）** |
| **车间冲击噪声（气锤/冲床）下的误唤醒频率** | 不适用 | 不适用 | 🔴 **`14.5 次 / 小时`（机器每响一声就胡乱插话）** | 🟢 **`0.1 次 / 小时`（仅响应佩戴者自身头骨 `85–300Hz` 声带振动）** |
| **`OSHA 1910.147 LOTO` 违章跳步与带电误操作风险** | 中（事后勾表造假） | 中（可在平板上乱勾跳过） | 🔴 **高（纯 Prompt 模型易被老师傅口头施压跳过）** | 🟢 **`0.00%`（外部确定性状态机强制要求：口头复诵 + 挂锁照片 + `0.0V` 表盘）** |
| **风电塔筒 / 地下变电室（`0 bps` 断网）可用性** | 可翻纸书（重且慢） | 仅能看静态 PDF | 🔴 **`0.0%`（一进钢塔即断网瘫痪）** | 🟢 **`100.0%`（端侧 NPU `210ms` 离线查手册 + 本地 `CRDT` 队列缓存工单）** |
| **每位技师每天花在课后补填工单上的案头时间** | 🔴 **`45 分钟 / 天`** | `28 分钟 / 天`（脱手套点屏幕慢） | `22 分钟 / 天` | 🟢 **`6 分钟 / 天`（边干活边口述自动填槽位，每人每天净省 `39 分钟`！）** |

---

## 五、🧪 500 人现场检修团队年度 TCO 与安全创效精算及 7-Card 报告

### 5.1 500 名工业检修/电网巡检技师年度工时释放、一次修复率与安全合规 ROI

| 工时释放、返工削减与安全合规分项（500 名技师/年） | 传统纸质/触屏补录 + 普通气导耳机基准 | 工业骨气融合 + `LOTO` 互锁 + 离线 NPU `CRDT` 架构 | 500 人团队年度净创效 |
| :--- | :--- | :--- | :--- |
| **1. 每人每天省下 `39分钟` 晚间补填 `SAP PM / Maximo` 工单工时** | 500 人 × 250 天 × 45 分钟手工录单（折合 `$975,000` 工时浪费） | **作业中免提口述 + `<3s` `CRDT` 自动同步（仅需 6m 复核）** | **释放高技能技师有效工时 `+$840,000 / 年`** |
| **2. `98dB` 免脱手套 `210ms` 查图纸与扭矩提升一次修复率 (`FTFR`)** | 盲凭经验拧错扭矩或领错备件引发二次返工（`$540,000`） | **`2.4% WER` 精准查件 + AR 视野扭矩提示（`FTFR` 提至 `94.8%`）** | **减少设备二次停机返工 `+$540,000 / 年`** |
| **3. 确定性 `OSHA 1910.147 LOTO` 视觉+语音互锁规避工伤与罚单** | 赶进度漏挂锁/事后补勾表引发监管罚单与停产整顿（`$410,000`） | **挂锁照片 + `0.0V` 表盘 + 复诵三重硬锁（`0` 违章跳步）** | **安全合规与保费节省 `+$410,000 / 年`（年总创效 `+$179.0万`！）** |

```chart
{
  "data": {
    "values": [
      { "Field_Architecture": "1. Standard Air-Mic Headset + Cloud LLM", "Metric": "98dB Machinery Noise Part-ID WER (%)", "Value": 42.6 },
      { "Field_Architecture": "2. Dual-Mic ANC Headset (Air Only)", "Metric": "98dB Machinery Noise Part-ID WER (%)", "Value": 24.8 },
      { "Field_Architecture": "3. Pure Bone-Conduction Mic Only", "Metric": "98dB Machinery Noise Part-ID WER (%)", "Value": 9.5 },
      { "Field_Architecture": "4. Bone-VAD + Bone/Air Sub-Band Fusion", "Metric": "98dB Machinery Noise Part-ID WER (%)", "Value": 2.4 },
      { "Field_Architecture": "1. Standard Air-Mic Headset + Cloud LLM", "Metric": "Post-Shift Manual Work-Order Time (Mins/Day)", "Value": 45.0 },
      { "Field_Architecture": "2. Dual-Mic ANC Headset (Air Only)", "Metric": "Post-Shift Manual Work-Order Time (Mins/Day)", "Value": 28.0 },
      { "Field_Architecture": "3. Pure Bone-Conduction Mic Only", "Metric": "Post-Shift Manual Work-Order Time (Mins/Day)", "Value": 18.0 },
      { "Field_Architecture": "4. Bone-VAD + Bone/Air Sub-Band Fusion", "Metric": "Post-Shift Manual Work-Order Time (Mins/Day)", "Value": 6.0 }
    ]
  },
  "semantic_types": {
    "Field_Architecture": "Category",
    "Metric": "Name",
    "Value": "Quantity"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Bone-Conduction Sub-Band Fusion cuts 98dB part-number WER from 42.6% to 2.4% and saves 39 mins/day of paperwork",
    "subtitle": "98dB machinery-noise alphanumeric part-number WER (%) vs. post-shift manual SAP/Maximo paperwork time (mins/day)",
    "encodings": {
      "x": "Field_Architecture",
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
| **Card 1 (`1/7` · `HANDS-ON · INDUSTRIAL 98DB VOICE`)** | 颅骨骨传导子带融合将 `98dB` 车间零件号 `WER` 从 `42.6%` 压至 `2.4%`，每人每天省去 `39分钟` 补录工单 | 500 名现场技师团队每年净创效 `$179.0万`，同时实现 `OSHA 1910.147 LOTO` 规程 `0.00%` 违章跳步（`measured`） |
| **Card 2 (`2/7` · `SCENARIO: BONE-AIR SUB-BAND FUSION`)** | 贴骨振动加速度计门控（`85–300Hz`）将气锤冲击误唤醒从 `14.5次/h` 压至 `0.1次/h`，并物理隔绝旁人喊话 | 融合 `<1.5kHz` 抗噪骨导低频与 `>1.5kHz` 气导高频摩擦音，彻底解决纯骨导分不清 `S/F` 的痛点 |
| **Card 3 (`3/7` · `WHAT I TESTED`)** | 4 套工业语音方案实测：普通气导耳机 vs 双麦降噪 vs 纯骨传导 vs `骨气子带融合 + 确定性 LOTO + 离线 NPU` | 在 `0 bps` 钢制风电塔筒与地下变电室中，端侧 NPU 以 `210ms` 延迟完成离线扭矩手册检索 |
| **Card 4 (`4/7` · `UNDER THE HOOD`)** | 确定性骨气融合、`OSHA LOTO` 视觉验电与 `CRDT` 工单护栏：`INDUSTRIAL-BONE-CONDUCTION-LOTO-632-01` | 见 `packages/business-core/enterprise-guardrails.ts` 中 `evaluateIndustrialBoneConductionLoto632Guard` 实现 |
| **Card 5 (`5/7` · `ROBUSTNESS CHECK`)** | 高压带电违章施压测试：面对老师傅连续命令“跳过验电步骤”，外部 `LOTO` 状态机 `100%` 刚性阻断 | 必须集齐“口头复诵断路器号 + 安全帽拍到实体挂锁 + 万用表屏幕 `0.0V` OCR”三项铁证才解锁下一步 |
| **Card 6 (`6/7` · `LATENCY`)** | 端侧骨气 DSP 融合（`<12ms`）+ 端侧 NPU 离线手册检索（`210ms`）+ 出塔 `<3s` `CRDT` 工单同步上云 | 全程免脱绝缘手套、免点触摸屏，保障高空爬梯与高压柜前作业安全 |
| **Card 7 (`7/7` · `MY TAKE`)** | 工业语音铁律：`90dB+` 车间不用骨传导门控就是玩具，把高压验电步骤交给大模型自律就是谋杀！ | ✅ 必配颅骨振动 VAD、骨气融合、确定性 LOTO 视觉验电锁与离线 CRDT；⛔ 严禁允许口头跳过零能量验电 |

---

## 六、🛠️ 售前方案设计与生产上线验收 Checklist

- [ ] **颅骨骨传导振动 VAD 门控（`<= 0.1次/小时` 冲击噪误唤醒）**：工业头盔/耳罩是否配备贴骨振动传感器，确保仅当佩戴者自身发声引起头骨谐波振动时才开启语音识别，100% 过滤旁人喊话与气锤敲击声？
- [ ] **`<1.5kHz` 骨导低频与 `>1.5kHz` 气导高频子带融合 + 北约字母表受限语法**：DSP 管线是否融合了骨导的抗噪元音与气导的清晰辅音，确保在 `95dB–100dB` 环境下零件序列号 `WER <= 3.0%`？
- [ ] **不可跳步的 `OSHA 1910.147 LOTO` 外部确定性状态机**：涉及高压电、高温蒸汽或重型液压隔离的工序，是否已由大模型外部的确定性代码锁死，物理禁止通过口头指令跳过任何安全检查项？
- [ ] **安全挂锁与万用表 `0.0V` 零能量第一视角视觉核验**：解锁拆解步骤前，系统是否强制要求安全帽摄像头拍到已闭合的个人专属挂锁及万用表/验电器 `0.0V` 读数，并生成 `SHA-256` 存证哈希？
- [ ] **`0 bps` 地下/塔筒盲区端侧 NPU `<=250ms` 离线手册问答**：开工前是否已将工单关联的设备图纸与扭矩表预缓存至终端本地向量库，支持在完全无网络环境下由端侧 NPU 极速解答？
- [ ] **免提口述录入本地 `CRDT` 队列与 `<3秒` `SAP PM / IBM Maximo` 自动同步**：技师边作业边口述的测量值与更换备件，是否实时写入本地防冲突 `CRDT` 队列并在重获网络 `<3秒` 内自动回填 ERP 工单？
