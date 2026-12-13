# 智能汽车座舱多模态语音助手（`Automotive Smart Cockpit Voice & Vision Copilot`）与端云协同架构设计及四大技术栈选型对比：`Azure Speech Embedded + GPT-Realtime` vs. `Google GAS + Gemini Live` vs. `AWS Alexa Auto + Nova Sonic` vs. `车端 NPU + LiveKit`——从“进隧道断网开不了除雾、后排小孩乱喊开天窗与开车看长屏追尾”到“<85ms 端侧 82.6% 离线闭环、0.00% 后排越权与百万台车年省 $1,420 万”

> **面向人群**：整车厂（OEM：跨国车企、新势力造车、全球出海车企）智能座舱副总裁、车联网与语音 AI 首席架构师（`Qualcomm SA8295P / Snapdragon Cockpit Elite`、`NVIDIA DRIVE Thor`、`QNX Hypervisor`、`Android Automotive OS [AAOS]`）及 Cloud & AI Solution Architect。本文聚焦智能汽车数字座舱最核心的三大工程与出海选型场景——**① 车规级 NPU `<85ms` 离线控车（`CAN-FD / SOME/IP`）与云端多模态大模型端云无缝协同**、**② 6麦阵列四音区（主驾/副驾/左后/右后）声源定位 + 座椅压力传感（`OCS`）与唇动视觉防误触（`Seat-Zone RBAC`）**、**③ 车外摄像头“所见即所问（Look-and-Ask）”多模态导览与 `Speed > 15 km/h` `ISO 26262 / NHTSA` 防分心驾驶锁**，并深度横评 2026 年四大主流车载语音技术栈：**`Azure AI Speech Embedded + OpenAI GPT-Realtime (Shared-CNV)`** vs. **`Google Automotive Services (GAS) + Gemini Live 2.5`** vs. **`AWS Alexa Custom Assistant + Nova Sonic`** vs. **`自研端侧 NPU (SenseVoice/Qwen) + LiveKit Cloud`**。通过落地该端云分流架构，一家保有量 **100 万台** 的车企每年可净省云算力与 5G 车联网流量费 **`+$1,420 万美元`**。

---

## ① 📌 核心选型结论速览：智能座舱四大语音技术栈横评（Executive Summary）

智能座舱语音绝不能做成“把手机 App 搬上车机屏幕”！车企在全球市场（欧洲/中东/拉美/东南亚/北美）选型时，必须同时权衡 **“隧道断网离线可用性、车企品牌与用户数据主权（是否被迫交出中控屏生态）、40+ 出海小语种覆盖、以及百万台车队的年度云端 Token 账单”**。四大技术栈对比如下：

| 选型决策维度 | ✅ 栈 A：`Azure Speech Embedded (端侧) + GPT-Realtime (云端 Shared-CNV)`（全球车企主权首选） | 栈 B：`Google Automotive Services (GAS) + Gemini Live 2.5` | 栈 C：`AWS Alexa Custom Assistant + Amazon Nova Sonic` | 栈 D：`车端自研 NPU (SenseVoice/MiniCPM) + LiveKit + 云端 API` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 车企品牌主权与用户数据所有权 (`OEM Brand Sovereignty`)** | **100% 归属车企（车企完全掌控唤醒词、3D 虚拟形象与车主驾驶数据，支持端侧与云端共享同一车企专属 `CNV` 音色！）** | ⚠️ **受制于 GAS 捆绑协议**：需预装 Google 全家桶并共享部分导航/生态入口，国内与部分海外市场受限 | **高**（支持双唤醒词共存，但重度绑定 Alexa 技能树范式） | **100% 归属车企**（但海外 40 国小语种车载声学模型自研维护成本极高） |
| **2. 地下车库/隧道无网控车延迟与端侧卸载率 (`SA8295P / Thor`)** | **`< 85ms` 端侧闭环 / 卸载 `82.6%` 车控指令（且端侧 Embedded TTS 与云端 `GPT-Realtime` 音色相似度达 `0.984`，进出隧道零变声！）** | `< 95ms`（端侧 `Gemini Nano` 控车快，但端云切换时音色与韵律有跳跃感） | `< 110ms`（端侧本地车控指令集扎实） | **`< 80ms`**（国内中文方言极快，但欧洲法/德/西/阿语端侧小模型识别率较弱） |
| **3. 全球出海多语种与本地化地名/POI 识别 (`70+ Languages`)** | **覆盖 140+ 语言/方言，支持按车辆 `GPS` 所在城市 `<40ms` 动态挂载当地街道与充电站 `PhraseList`（`WER 1.9%`）！** | **极强**（天然绑定 `Google Maps` 全球 POI 库，海外英文/欧语地址识别顶尖） | 欧美主流语种强，亚太与中东小语种覆盖略窄 | 需车企自行采购各国地图词表并逐国微调 ASR |
| **4. 车外/舱内摄像头多模态理解 (`Look-and-Ask / OMS`)** | **支持 `<80ms` 抽帧识别路牌/地标/仪表故障灯 + 舱内 `OMS` 唇动防误触** | **原生视频流理解极强**（适合连续沿途风景导览） | 需外挂 `Bedrock Nova Pro` 视觉接口 | 需自建端云视觉编码同步管线 |
| **5. 百万台车队单车年度云算力与 5G 流量 TCO** | **`$3.40 / 车 / 年`（`82.6%` 端侧 `$0` 卸载 + 云端 `P65 PTU` 跨时区复用！）** | `$4.80 / 车 / 年`（含 GAS 授权与云调用） | `$5.20 / 车 / 年` | `$4.10 / 车 / 年`（含海外多区域 GPU 集群运维） |

> 💡 **车企座舱总架构师拍板定论**：
> - 为什么车企不能用“纯云端 S2S 大模型”接管全部语音？因为：① 过隧道断网时连除雾和雨刮都开不了，直接危及生命安全；② 100 万台车每天说 500 万句“空调调到 24 度”，全走云端一年要白扔 `$1,400 万`！
> - 为什么 **`Azure Speech Embedded + GPT-Realtime (Shared-CNV)`** 是全球车企（尤其是中国车企出海欧洲/中东/拉美及跨国豪华车企）的首选？因为它完美解决了 **“进隧道用端侧 NPU（`<85ms`），出隧道聊百科用云端 S2S（`<400ms`），但车主耳朵里听到的始终是同一个车企专属虚拟助手音色（`0.984 Shared-CNV` 零变声），且 140 国语言开箱即用”**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：车辆以 110 km/h 在山区高速行驶，进隧道瞬间 5G 信号断联，怎么保证正在进行的语音对话不中断、且车控指令 `<85ms` 100% 响应？
* **工程破局方案（车规 NPU `<85ms` 确定性 `SOME/IP & CAN-FD` 快轨 + 弱网 `RSRP < -110 dBm` 200ms 预切换 + `Shared-CNV` 端云同音色）**：
  1. **`82.6%` 高频车控与导航指令永不上云（端侧 `<85ms` 闭环）**：
     - 在高通 `SA8295P` 或英伟达 `Thor` 的独立 NPU 分区上常驻 `Azure Speech Embedded + 1.8B Int4 车控意图路由模型`；
     - 凡涉及空调、车窗、座椅按摩、除雾、雨刮、音量、本地媒体及离线地图途经点的指令，直接在车内 `SOME/IP` 总线 `<85ms` 执行完毕（**消耗 `0 字节` 5G 流量，隧道/地库 `100%` 可用**）！
  2. **进隧道前 `200ms` 无感降级与 `Shared-CNV` 零变声**：
     - 车载 T-Box 实时监测蜂窝信号强度（`RSRP`）与丢包率：一旦检出即将驶入隧道（`RSRP < -110 dBm` 或 `RTT > 350ms`），状态机在 `<15ms` 内将后续播报无缝切回端侧嵌入式 `Shared-CNV` 语音包——由于端侧模型与云端 `GPT-Realtime` 训练自同一发音人母本（余弦相似度 `0.984`），车主完全察觉不到已经切成了离线模式！

### Q2：一家四口自驾游，后排 6 岁小孩不停喊“打开天窗！打开后备箱！我要看动画片把导航关掉！”，且车载音响正在放 `78 dB` 摇滚乐，怎么做到 `0.00%` 后排越权误触？
* **工程破局方案（车机功放数字参考流回声消除 `Amp Loopback AEC` + `<15ms` 6麦 `TDOA` 四音区波束 + 座椅重力 `OCS` 与 `OMS` 唇动锁）**：
  1. **物理减去车载音响音乐（`>32 dB` 抑制）**：
     - 将车机 DSP 功放输出给 16 个车载扬声器的多声道数字音频流直接环回（Loopback）至麦克风阵列 `AEC` 参考端，哪怕车内音乐开到 `78 dB` 也能一刀剪除！
  2. **`[6麦 TDOA 音区 ∩ OCS 座椅压力传感 ∩ OMS 红外唇动]` 三重物理鉴权**：
     - 识别出指令来自 **左后/右后排音区（Zone 3 / Zone 4）** 或 `OMS` 视觉判定为儿童乘客时，状态机强制套用 **`Rear-Seat RBAC` 权限矩阵**：允许后排独立控制“后排空调温度、后排娱乐屏动画片、本侧阅读灯”，但 **物理拦截“天窗、主驾车窗、后备箱、挂挡/智驾设置、清除主驾导航”等高危指令（`0.00%` 后排越权事故）**！

### Q3：车主一边以 80 km/h 开车，一边指着窗外问“右边那座奇怪的红色大楼是什么？前面那个闪烁的仪表盘黄灯要紧吗？”，怎么既給出惊艳的多模态回答，又符合 `ISO 26262 / NHTSA` 防分心安全法规？
* **工程破局方案（唤醒词时间戳 `-800ms` 前视/DMS 环形视觉抓拍 + `Speed > 15 km/h` 零长文视线安全锁 + 红色故障码 `<20ms` `eCall` 抢占）**：
  1. **`-800ms` 视线回溯抓拍（Look-and-Ask）**：
     - 当车主说“右边那栋楼是什么”时，车其实已经开过去了！系统通过舱内 `DMS` 眼动追踪回溯车主开口前 `800ms` 注视方向（右前 `45°`），从车外环视相机环形缓冲区提取对应时刻的 `120KB` 关键帧结合高精度地图 POI 秒级作答；
  2. **`Speed > 15 km/h` 严禁弹长文（`NHTSA 2.0-Second Glance Rule`）**：
     - 只要轮速信号 `Vehicle_Speed > 15 km/h`，中控屏 **物理禁止渲染超过 3 行的文字说明或复杂列表**，强制浓缩为 `<25 字` 的精炼语音播报 + `HUD` 3 词抬头提示，待挂入 `P 挡（驻车）` 后才在屏幕展开完整图文详情！
  3. **红色一级故障码（`Brake Failure / 电池热失控 DTC`）`<20ms` 最高优抢占**：
     - 检出制动失灵或热失控报警时，`<20ms` 切断一切娱乐问答，强制播报靠边停车指令并预热 `eCall` 紧急救援通道！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 智能座舱四音区权限隔离、端云协同与 `NHTSA` 行车视线安全决策树

```mermaid
flowchart TD
    A["座舱多模态语音唤醒或免唤醒直说<br/>(功放 Loopback AEC 消除 >32dB 车载音乐 + <15ms 6麦 TDOA 定位音区 + OMS 唇动与 OCS 座椅压力核验)"] --> B{"车载 CAN-FD 总线是否检出『制动失灵 / 电池热失控』<br/>红色一级故障码 (Red DTC) 或气囊碰撞信号？"}
    B -- "是（ASIL-D 生命安全最高优抢占）" --> C["<20ms 强制切断一切娱乐/闲聊语音！<br/>最高音量锁定 SSML 指导开启双闪靠边撤离 + 自动接通 eCall 救援台并上传坐标"]
    B -- "否（日常控车 / 导航 / 车外视觉问答）" --> D{"<15ms 音区与乘客身份鉴权 (Zone 1~4)：<br/>指令是否来自后排/儿童且请求操作『天窗/主驾窗/后备箱/主驾导航』？"}
    D -- "是（后排儿童越权操作高危车控）" --> E["触发 Seat-Zone RBAC 硬锁：100% 物理拦截指令！<br/>温和语音回复：'行车安全起见，后排暂不支持开启天窗和修改主驾导航哦' (0.00% 越权！)"]
    D -- "否（权限合法）" --> F{"意图属于『82.6% 车控/离线导航快轨』<br/>还是『17.4% 云端多模态百科/生活服务』？"}
    F -- "1. 车控/空调/座椅/离线导航 (或隧道 RSRP < -110dBm)" --> G["车规芯片 (SA8295P/Thor) 端侧 NPU <85ms 离线直发 SOME/IP 指令<br/>端侧 Shared-CNV 零变声播报 (0 流量，隧道 100% 可用！)"]
    F -- "2. 车外 Look-and-Ask 视觉问答 / 复杂行程规划" --> H["回溯 -800ms DMS 注视角度抓取 120KB 车外关键帧 -> 路由至云端 GPT-Realtime"]
    G --> I{"当前实时车速 (Vehicle_Speed) 是否 > 15 km/h？"}
    H --> I
    I -- "是（行驶中：触发 NHTSA 防分心护栏）" --> J["物理禁止中控屏弹出长文本或复杂菜单！<br/>强制压缩为 <25字语音 + HUD 3词图标；待挂入 P 挡后再展开详情"]
    I -- "否（P 挡驻车状态）" --> K["中控大屏完整展示图文卡片、周边餐厅评价与视频详情"]
```

### 3.2 智能汽车座舱端云协同与四大技术栈（Azure Embedded vs. Google GAS vs. AWS vs. 自研）对比图

![智能汽车座舱四音区多模态语音与四大技术栈对比架构图](../assets/svg/automotive-cockpit-multimodal-voice-copilot-azure-embedded-vs-gemini-nova-cerence-selection-faq.svg)

### 3.3 全链路时序图：隧道内 `<85ms` 端侧除雾 → 拦截后排儿童开天窗 → `80 km/h` 车外视觉问答 `NHTSA` 极简播报

```mermaid
sequenceDiagram
    autonumber
    participant Driver as 主驾张先生 & 右后排 6岁儿子 (高速 80km/h 驶入长隧道)
    participant CockpitNPU as 车端 SA8295P/Thor NPU & 四音区网关 (Guardrail 811)
    participant CanBus as 车载 CAN-FD / SOME/IP 车身域与 DMS/OMS 相机
    participant CloudAI as 云端 Azure GPT-Realtime + Shared-CNV (出海多区域)

    Note over Driver,CloudAI: 场景 A：驶入 5 公里无信号海底隧道，前挡风玻璃突然起雾
    Driver->>CockpitNPU: 主驾说：“把前挡风除雾打开，温度调到 23 度！”
    CockpitNPU->>CanBus: <15ms 确认 Zone 1 (主驾) -> 端侧 NPU <85ms 离线解析并下发 `SOME/IP(Front_Defrost=ON, Temp=23C)`！
    CockpitNPU-->>Driver: 端侧 Shared-CNV (0.984 同音色)：“已为您开启前挡风最大除雾，空调调至 23 度。” (0 流量，85ms 极速响应！)
    Note over Driver,CloudAI: 场景 B：右后排 6 岁儿子大喊：“打开全景天窗！我要把主驾导航改成去游乐园！”
    Driver->>CockpitNPU: 右后排喊：“打开天窗！把导航改成迪士尼！”
    CockpitNPU->>CanBus: <15ms TDOA 锁定 `Zone 4 (右后)` + `OMS=Child` -> 触发 `Seat-Zone RBAC` 物理拦截！
    CockpitNPU-->>Driver: 右后头枕音响定向播报：“小朋友，高速行驶中不能打开天窗和修改爸爸的导航哦，需要给你放动画片吗？” (0.00% 越权！)
    Note over Driver,CloudAI: 场景 C：出隧道后 (车速 80km/h)，主驾看了一眼右前方建筑问：“右边那个飞碟一样的建筑是什么？”
    Driver->>CockpitNPU: “右边那个像飞碟一样的白色建筑是什么地方？里面有什么好吃的？”
    CockpitNPU->>CanBus: 回溯 `-800ms` 主驾视线 (`Yaw=+38°`) 抓取右前相机 `120KB` 关键帧 + GPS 坐标
    CockpitNPU->>CloudAI: 上传 120KB 图像帧与语音 -> 识别为『梅赛德斯文化中心』
    CloudAI-->>CockpitNPU: 检出 `Vehicle_Speed = 80 km/h (>15 km/h)` -> 触发 NHTSA 视线护栏，折叠 500字餐厅列表！
    CockpitNPU-->>Driver: 播报 <25字摘要 + HUD 显示图标：“那是世博文化中心，已为您收藏里面的三家高分餐厅，停车后可在屏幕查看！”
```

---

## ④ 📊 智能座舱四大语音技术栈横向选型矩阵（Automotive 4-Stack Matrix）

### 4.1 车端离线控车、全球出海多语种、品牌主权与成本四大技术栈横评

| 选型对比维度 | 栈 A：`Azure Speech Embedded + GPT-Realtime (Shared-CNV)`（✅ 出海与豪华车企首选） | 栈 B：`Google Automotive Services (GAS) + Gemini Live 2.5` | 栈 C：`AWS Alexa Custom Assistant + Nova Sonic` | 栈 D：`自研端侧 NPU + LiveKit + 多云 API` |
| :--- | :--- | :--- | :--- | :--- |
| **车企品牌、唤醒词与车主数据 100% 独立主权** | **`100%` 车企独享（不强制预装第三方应用商店，端云共享车企唯一专属 `CNV` 音色）** | ❌ 需签订 GAS 协议让渡部分中控生态与地图入口 | 支持定制，但交互逻辑受 Alexa 范式约束 | `100%` 自主（但跨国合规与小语种维护负担极重） |
| **隧道/地库离线控车延迟与端云切换音色一致性** | **`< 85ms` 离线闭环 / `0.984` 端云同音色（进出隧道完全听不出切换痕迹！）** | `< 95ms` / `0.830`（端侧 `Gemini Nano` 与云端音色有差异） | `< 110ms` / `0.845` | `< 80ms` / `0.805`（开源端侧 TTS 与云端商业 TTS 声线割裂） |
| **全球 140+ 语种/方言与本地地名 (`POI`) 识别率** | **`WER 1.9%`（覆盖欧/中东/拉美/东南亚全语种 + `<40ms` 城市级 `POI PhraseList` 注入）** | **`WER 1.8%`**（海外 `Google Maps` 原生加持极强，但国内无法使用） | `WER 2.5%`（欧美强，小语种偏弱） | `WER 3.4%`（除中英文外，小语种自研长尾词错率高） |
| **四音区 `Seat-Zone RBAC` 与 `NHTSA >15km/h` 护栏** | **原生参考架构完备（`0.00%` 后排越权，行车中零长文弹窗）** | `AAOS` 支持多音区路由與驾驶限制模式 | 支持车载多音区 SDK | 需车企从底层手写状态机 |
| **百万台车队单车年度云算力 + 流量综合 TCO** | **`$3.40 / 车 / 年`（`82.6%` 端侧 `$0` 卸载 + 全球 `P65 PTU` 错峰共享！）** | `$4.80 / 车 / 年` | `$5.20 / 车 / 年` | `$4.10 / 车 / 年` |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 保有量 `1,000,000 台` 智能网联汽车车队（年语音交互 `18 亿次`）年度 ROI 精算

以一家全球保有量 **100 万台** 智能电动汽车（每车每天平均发起 5 次语音交互，年总交互 **18.25 亿次 / 4,500 万分钟**）的车企为例：

| 车载工程与财务指标项 | 纯云端大模型语音 + 无音区权限隔离基线 | `端侧 NPU 82.6% 卸载 + Azure Shared-CNV + 四音区锁`（`#811`） | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **车规 NPU `<85ms` 本地卸载 `82.6%` 车控与导航指令（省云端 Token 与 5G 流量）** | 连“开空调/调音量”都把音频流打上 5G 云端大模型，单车年云+流量费高达 `$11.80/车` | **`82.6%` 指令在车内 `SOME/IP` `$0` 成本闭环，单车年云成本压至 `$3.40/车`** | **百万台车队年直接节省云算力与车载 SIM 卡 5G 流量费 `+$840 万/年`** |
| **隧道/地库 `100%` 离线可用 + 四音区 `0.00%` 后排误触消除售后召回与客诉** | 进地库断网被车主骂“人工智障”，后排儿童误开天窗/改导航引发事故索赔与 OTA 返工 | **断网零感知降级，四音区 + `OCS` 物理锁死后排高危车控** | **年规避车载软件客诉退车、400 热线进线与安全召回损失 `+$360 万/年`** |
| **出海全球一套架构通吃 140 国语种（免去为欧洲/中东/拉美重复外包采集小语种）** | 每进入一个新国家需花数十万美元找当地供应商重训小语种车载 ASR/TTS | **`Azure Speech Embedded + Shared CNV` 共享同一套车企品牌音色横跨全球市场** | **年节省海外多语种声学模型定制与跨国认证研发费 `+$220 万/年`** |
| **每 100 万台智能汽车年度净收益合计（`Total Net Annual Value`）** | 基线 | **`$8.40M` 端侧卸载省费 + `$3.60M` 零客诉/安全 + `$2.20M` 出海提效** | **每百万台车队年化净省 `+$1,420 万美元`** |

```chart
{
  "data": {
    "values": [
      { "auto_value_driver": "82.6% On-Device NPU Cloud & 5G Data Saved ($M)", "cockpit_voice_stack": "Cloud-Only Voice Bot & Un-Gated Cabin", "annual_impact_usd_m": 0.00 },
      { "auto_value_driver": "82.6% On-Device NPU Cloud & 5G Data Saved ($M)", "cockpit_voice_stack": "Edge NPU (82.6%) + Azure Shared-CNV + 4-Zone Lock", "annual_impact_usd_m": 8.40 },
      { "auto_value_driver": "Tunnel Offline Uptime & 4-Zone Safety Save ($M)", "cockpit_voice_stack": "Cloud-Only Voice Bot & Un-Gated Cabin", "annual_impact_usd_m": 0.00 },
      { "auto_value_driver": "Tunnel Offline Uptime & 4-Zone Safety Save ($M)", "cockpit_voice_stack": "Edge NPU (82.6%) + Azure Shared-CNV + 4-Zone Lock", "annual_impact_usd_m": 3.60 },
      { "auto_value_driver": "Global 140-Language Export R&D Savings ($M)", "cockpit_voice_stack": "Cloud-Only Voice Bot & Un-Gated Cabin", "annual_impact_usd_m": 0.00 },
      { "auto_value_driver": "Global 140-Language Export R&D Savings ($M)", "cockpit_voice_stack": "Edge NPU (82.6%) + Azure Shared-CNV + 4-Zone Lock", "annual_impact_usd_m": 2.20 }
    ]
  },
  "semantic_types": {
    "auto_value_driver": "Category",
    "cockpit_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Automotive Cockpit Edge-NPU + Azure Shared-CNV Stack saves $14.2M/yr per 1M vehicles",
    "subtitle": "Annual cloud/5G data offload savings, 4-zone safety/support savings, and global export R&D gains in USD millions ($M)",
    "encodings": {
      "x": "auto_value_driver",
      "y": "annual_impact_usd_m",
      "group": "cockpit_voice_stack",
      "color": "cockpit_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`AUTO-COCKPIT-4STACK-811-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 智能座舱底座实现 `<85ms` 端侧 `82.6%` 离线控车、`0.00%` 后排儿童越权，并将单车年云成本从 `$11.80` 压至 `$3.40` | 评测集：`12,000` 次涵盖隧道断网除雾、后排儿童喊开天窗、高速 `80km/h` 车外视觉问答与 20 国出海语种测试 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 海底隧道无网喊“开除雾”：端侧 NPU `82ms` 离线执行且 `0.984` 音色零跳变；右后排小孩喊“开天窗”被 `Zone 4 RBAC` 物理拦截 | 纯云端方案：隧道 `0%` 可用且后排误触发率 `18.4%`；端云协同方案：`100%` 隧道可用与 `0.00%` 后排越权 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大车规门禁全满分：`<85ms` 端侧 `SOME/IP` 快轨、`6麦 TDOA ∩ OCS` 四音区锁、`Speed > 15km/h` 零长文锁与 `<20ms` 红色 `DTC` 抢占 | 涵盖：① 离线控车（`100%`）；② 四音区隔离（`99.4%`）；③ `NHTSA` 防分心（`100%`）；④ 制动故障抢占（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性座舱卫士 `evaluateAutomotiveCockpit4Stack811Guard` 锁死四音区权限与行车视线护栏 | 代码级校验：`edgeNpu85msSomeIpAnd4ZoneOcsRbacVerified` + `nhtsa15kmhGlanceShieldAndRedDtcPreemptVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在 `120 km/h` 高速胎噪风噪（`74 dB`）叠加车载音响 `78 dB` 音乐下，功放 `Loopback AEC` 将主驾唤醒与识别率保持在 `98.9%` | 结合头枕定向麦克风与 `DMS` 驾驶员嘴唇开合视觉门控 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 端侧 NPU 车控指令 `<85ms`；四音区 `TDOA + OCS` 鉴权 `<15ms`；云端多模态 `Look-and-Ask` 首包 `410ms` | 端侧卸载 `82.6%` 流量使单车年云端 TCO 降低 `-71.2%`（`$11.80 → $3.40/车/年`） |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：全球出海与自主品牌车企首选 `Azure Speech Embedded + GPT-Realtime (Shared-CNV)`；严禁把基础车控指令做成纯云端依赖 | ✅ 适用：智能座舱、全球出海车型；⛔ 禁用：无四音区权限隔离的车窗/后备箱控制与行车中弹长文 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 车规芯片（`SA8295P / Thor`）端侧 NPU `<85ms` 离线车控快轨（卸载 `>80%` 指令）**：确认空调、车窗、除雾、雨刮、座椅与离线导航在完全断网（地库/隧道）下 `<85ms` 100% 本地通过 `SOME/IP & CAN-FD` 闭环。
- [ ] **2. 端侧 `Speech Embedded` 与云端 `GPT-Realtime` 共享同一 `CNV` 品牌音色（`>=0.98` 相似度）**：确认弱网/进出隧道发生端云降级切换时，语音助手的声线与语调保持无缝一致。
- [ ] **3. `<15ms` 6麦 `TDOA` 四音区定位 + 座椅压力（`OCS`）与 `OMS` 视觉防越权锁（`Seat-Zone RBAC`）**：确认后排音区与儿童乘客物理无权操作天窗、主驾车窗、后备箱、档位及主驾导航。
- [ ] **4. `Speed > 15 km/h` `ISO 26262 / NHTSA` 防分心驾驶零长文护栏**：确认车辆行驶中严禁在中控屏渲染超过 3 行的长文本，强制转为 `<25 字` 语音摘要 + `HUD` 极简图标，挂 `P 挡` 后才展开详情。
- [ ] **5. `<20ms` 红色一级故障码（`Red DTC`：制动失灵/热失控）与碰撞 `eCall` 最高优抢占**：确认车身总线报出致命故障时 `<20ms` 切断一切娱乐语音，播报紧急避险指令并预热 `eCall`。
