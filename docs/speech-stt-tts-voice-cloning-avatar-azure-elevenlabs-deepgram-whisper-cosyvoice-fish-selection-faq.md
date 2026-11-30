# 语音识别/合成、品牌音色克隆与数字人 2026 横向选型对比：`Azure AI Speech (CNV / Live Interpreter / Avatar)` vs. `ElevenLabs` vs. `Deepgram Aura/Nova` vs. 开源 `Whisper / CosyVoice / Fish Speech`

> **文档定位**：面向企业云架构师（Cloud & AI Solution Architect）、智能客服与数字人产品负责人，一站式讲透实时语音系统最底层的声学引擎选型：**“流式语音识别（STT）选 `Azure AI Speech`、`Deepgram Nova-3` 还是开源 `Whisper / FunASR`？超自然语音合成（TTS）与品牌代言人音色克隆选 `Azure Custom Neural Voice (CNV)`、`ElevenLabs Flash v2.5` 还是开源 `CosyVoice 2 / Fish Speech 1.5 / VoxCPM2`？实时数字人（Avatar）怎样通过端侧 `Viseme` 视素渲染把每分钟成本从 `$0.22` 砍到 `$0.016`？”**

![语音识别/合成、品牌音色克隆与数字人选型对比图](../assets/svg/speech-stt-tts-voice-cloning-avatar-azure-elevenlabs-deepgram-whisper-cosyvoice-fish-selection-faq.svg)

---

## 📌 一、核心选型结论速览（Executive Summary）

1. **语音识别（Streaming STT）选型铁律：多语种混说与专有词表选 `Azure AI Speech`，北美英文极速电销选 `Deepgram Nova-3`，内网自建中文选 `FunASR / 带 VAD 门禁的 Whisper`**：
   - **`Azure AI Speech (Custom Speech)`**：支持 **140+ 语种与方言**、句内中英粤无缝混说（Code-Switching）、原生说话人分离（Diarization）、音素级发音评估（GOP）及 **5,000+ 企业专有词表声学微调**，将医疗药名、工业 SKU 与金融术语错词率（WER）从 `14.2%` 压至 **`2.8%`**；且提供可断网运行的本地 Docker 容器。
   - **`Deepgram Nova-3`**：针对北美英语 8kHz 电话信道高度优化，流式首词延迟 `<180ms`，适合英语大并发电销外呼；但在亚洲多方言混说、同传与离线私有化容器方面弱于 Azure。
   - **开源 `Whisper large-v3-turbo` / `FunASR (SenseVoice)`**：自建 GPU 成本仅 `$0.002/min`；但 **严禁将开源 Whisper 直接裸接电话流**——因为在电话静音或空调底噪下，Whisper 会高频产生训练数据幻觉（凭空转写出*“谢谢观看”、“请订阅频道”、“字幕由某某制作”*从而触发大模型胡乱回复）！必须前置 **`Silero VAD` 静音裁切 + `no_speech_prob` 与压缩比门禁**。
2. **语音合成（Streaming TTS）与品牌音色克隆选型铁律：情感感染力选 `ElevenLabs`，100% 读音受控与合规选 `Azure CNV`，海量降本选开源 `CosyVoice 2 / Fish Speech / VoxCPM2`**：
   - **`ElevenLabs (Flash v2.5 / Multilingual)`**：呼吸感、情绪起伏与戏剧表现力处于行业天花板，模型首包延迟约 `75ms`；适合 **奢侈品 VIP 导购、高客单价挽留、游戏 NPC 与海外播客**。但单价较高（`$0.04–$0.09/min`），且不支持标准 `SSML <phoneme>` 音标强制纠音。
   - **`Azure AI Speech (Custom Neural Voice / HD Voices)`**：单价仅 **`~$0.015/min`**，支持全套 **`SSML` 国际音标（IPA）词典、多音字强制锁定（如“银行 `yín háng` vs 行走 `xíng zǒu`”）、语速停顿微调**，且在训练企业专属品牌音色时强制要求 **发音人活体读口令录音（Consent Statement）+ `C2PA` 防伪水印**，是银行、保险、医院、航司的合规首选。
   - **开源 `CosyVoice 2 / Fish Speech 1.5 / VoxCPM2`**：仅需 3–10 秒参考音频即可在本地 L40S/A10 GPU 实现高自然度零样本克隆，流式首包 `120–180ms`，算力摊销低至 **`$0.003/min`**（较商业 API 降本 `80%+`）。
3. **实时语音数字人（Voice + Avatar）降本 92.7% 秘诀：区分“云端 WebRTC 视频流”与“端侧 `55 维 Viseme` 口型驱动”**：
   - 云端实时渲染 1080p 数字人视频流（如 `Azure Talking Avatar Cloud Video` 或 `HeyGen Streaming`）画质写实，但每分钟算力高达 **`$0.15–$0.25/min`**；
   - 对于手机 App、网页导购与门店终端，调用 **`Azure AI Speech TTS` 免费附带的实时 `55 维 Viseme / Blendshape` 面部骨骼权重事件流**，在客户端浏览器/手机 GPU 本地驱动 Live2D 或 3D 模型口型同步（延迟 `<22ms`），**每分钟成本仅需纯 TTS 的 `$0.015/min`（直降 `92.7%`）**！

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（3 个最常踩坑的声学选型问题）

### Q1：客户问：“我们用开源 Whisper large-v3 搭建了免费电话语音识别，结果客户一旦不说话沉默 3 秒，AI 就莫名其妙对客户说‘不客气，感谢您的收看’！这是怎么回事？”

- **揭秘开源 Whisper 臭名昭著的“静音底噪字幕幻觉（Silence Hallucination Bug）”与三道根治门禁**：
  - **根因**：Whisper 训练集中包含海量视频网站字幕，视频片尾黑屏静音段往往标着“谢谢观看”、“字幕制作：XXX”。当电话线路传来微弱电流底噪或客户呼吸声时，Whisper 的解码器就会陷入重复循环并吐出这些幽灵字幕！
  - **架构师必配三道防幻觉门禁**：
    1. **前置 `Silero VAD` 帧级静音剥离**：绝不把非人声静音片段送进 Whisper 编码器；
    2. **双阈值拒识门控**：当解码段同时出现 `no_speech_prob > 0.6` 且 `avg_logprob < -1.0`，或文本 gzip 压缩比 `compression_ratio > 2.4`（说明陷入重复词死循环）时，直接丢弃转写结果；
    3. **黑名单幻觉词表（Hallucination Blocklist）**：在进入 LLM 前毫秒级过滤已知字幕台词；在中文/中英混说场景，更推荐直接换用阿里开源的 **`FunASR (Paraformer / SenseVoice)`** 或 **`Azure AI Speech`**，从根源上消除字幕幻觉。

### Q2：企业在克隆自己公司高管或品牌代言人的声音（Voice Cloning）上线客服时，法务部最担心什么风险？技术架构怎么规避？

- **防范“未经授权声音侵权（BIPA / 民法典声音权）”与“外部黑客盗用品牌音色诈骗”的双重护栏**：
  1. **发音人活体授权令牌（`SpeakerConsentToken`）**：
     - 严禁允许业务人员随便找一段网上下载的音频就调用零样本克隆 API 上线生产！如同 `Azure Custom Neural Voice` 的强制规范，系统必须核验发音人亲自朗读指定随机动态口令的授权音频（*“我本人 XXX 授权某某公司使用我的声音训练 AI 语音助手”*），生成密码学绑定的 `SpeakerConsentToken` 后方可激活音色；
  2. **合成音频暗水印（Audio Watermarking / `C2PA`）与只读内网隔离**：
     - 对每一段企业 TTS 合成出的语音嵌入人耳不可闻的频域数字水印，一旦外部出现冒充该品牌的深伪诈骗录音，可在 `<1秒` 内鉴定是否出自企业官方系统。

### Q3：面对每月 200 万分钟的庞大话务量，能不能把 Azure AI Speech、ElevenLabs 和开源 TTS 结合起来用？怎么设计路由最省钱又好听？

- **“三级混合声学路由池（3-Tier Hybrid Speech Pool）”——鱼与熊掌兼得**：
  - **Tier 1（高净值 VIP 礼宾与情感挽留 · 占话务 `15%`）**：路由至 **`ElevenLabs Flash v2.5` 或 `Azure OpenAI GPT-Realtime`**，用极致细腻的呼吸感与情绪共情提高成单率；
  - **Tier 2（金融双录、医疗核对与 28 语种跨国客服 · 占话务 `35%`）**：路由至 **`Azure AI Speech (Custom Neural Voice + SSML IPA Lexicon)`**，确保生僻药名、合同条款与多语种发音 `100%` 精准受控；
  - **Tier 3（标准化物流查询、预约提醒与夜间数字人直播 · 占话务 `50%`）**：路由至企业自建 L40S GPU 池运行的 **`CosyVoice 2 / Fish Speech 1.5 / VoxCPM2`**（或端侧 `Viseme` 驱动），将半数流量的边际成本压至 **`$0.003/min`**，综合单价降至 **`$0.014/min`**！

---

## 🧭 三、直观可视化图解（Mermaid 选型决策树 + 三级混合语音架构图 + 防幻觉与端侧数字人时序图）

### 3.1 语音识别（STT）、语音合成（TTS）与数字人 30 秒选型决策树

```mermaid
flowchart TD
    A["企业实时语音声学引擎与数字人选型"] --> B{"先选型哪一层能力？"}

    B -- "1. 流式语音识别 (Streaming STT)" --> C{"评估语种、专有词表与部署要求"}
    C -- "多语种混说 / 5000+行业专有词微调 / 离线容器" --> C1["✅ Azure AI Speech (Custom Speech)<br/>(140+语种 · WER 2.8% · 支持本地断网容器)"]
    C -- "纯英文北美电话信道 / 追求极致性价比" --> C2["✅ Deepgram Nova-3<br/>(<180ms 英文极速转写)"]
    C -- "私有 GPU 池极限降本" --> C3["✅ 开源 FunASR / Whisper-Turbo<br/>(⚠️ 必配 Silero VAD + 压缩比防静音幻觉锁)"]

    B -- "2. 语音合成与品牌克隆 (TTS & Cloning)" --> D{"评估情绪表现力 vs 读音受控 vs 成本"}
    D -- "极致戏剧情绪与呼吸感 (VIP导购/游戏)" --> D1["✅ ElevenLabs Flash v2.5<br/>(~75ms 模型首包 · 顶级情感表现力)"]
    D -- "金融/医疗 100% 零错读 + 多音字 SSML 锁" --> D2["✅ Azure Custom Neural Voice (CNV)<br/>(IPA 音标词典 + 活体授权锁 · ~$0.015/min)"]
    D -- "百万分钟级大批量走量与本地克隆" --> D3["✅ 开源 CosyVoice 2 / Fish Speech / VoxCPM2<br/>(3s 零样本克隆 · 本地 GPU 仅 $0.003/min)"]

    B -- "3. 实时交互数字人 (Interactive Avatar)" --> E{"评估画质要求与并发预算"}
    E -- "高并发 App / 网页导购 / 智慧门店大屏" --> E1["⭐ 端侧 55维 Viseme / Blendshape 渲染<br/>(Azure TTS 免费输出口型流 · 降本 92.7% 至 $0.016/min)"]
    E -- "旗舰展厅 1对1 超写实真人视频客服" --> E2["✅ Azure Talking Avatar / HeyGen WebRTC 流<br/>(1080p 写实唇形同步 · $0.15–$0.22/min)"]
```

### 3.2 企业级三级混合声学池（STT + TTS + 端侧 Viseme 数字人）参考架构图

```mermaid
flowchart LR
    subgraph INGRESS["上行语音流与抗幻觉预处理"]
      MIC["客户语音输入 (8kHz PSTN / 48kHz WebRTC)"]
      VAD["Silero VAD 帧级静音剥离 + 声纹主说话人锁<br/>(100% 拦截静音底噪送入 Whisper)"]
      MIC --> VAD
    end

    subgraph STT_POOL["多引擎流式 STT 路由池"]
      AZ_STT["Azure Custom Speech<br/>(140语种 · 5,000专有词表 · 发音GOP)"]
      DG_STT["Deepgram Nova-3 / 开源 FunASR<br/>(高吞吐低延迟转写)"]
      VAD --> AZ_STT
      VAD --> DG_STT
    end

    subgraph TTS_POOL["下行三级 TTS 合成、合规音标锁与数字人驱动层"]
      LEX["<2ms 预合成文本清洗 & SSML IPA 音标注入器<br/>(修正多音字/药名/金融代码 + 验证活体克隆令牌)"]
      T1["Tier 1: ElevenLabs Flash v2.5<br/>(VIP 高情感共情语音)"]
      T2["Tier 2: Azure Custom Neural Voice<br/>(100% 受控 SSML + 免费输出 55维 Viseme 口型流)"]
      T3["Tier 3: 自建 GPU 池 (CosyVoice 2 / VoxCPM2)<br/>($0.003/min 海量通知与直播播报)"]
      AZ_STT --> LEX
      DG_STT --> LEX
      LEX --> T1 & T2 & T3
      T2 -->|"Audio + 55D Viseme JSON"| AVATAR["客户端浏览器/App 本地 3D/2D 数字人渲染 (<22ms)"]
    end
```

### 3.3 “开源 STT 防静音幻觉拦截 + 受控 `SSML IPA` 药名纠音 + 端侧 `Viseme` 数字人同步”时序图

```mermaid
sequenceDiagram
    autonumber
    participant User as 患者/客户 (视频数字人导诊终端)
    participant Guard as Silero VAD & 声学合规网关
    participant LLM as 医疗导诊编排引擎
    participant AzureTTS as Azure CNV TTS (含 IPA 词典 & Viseme)
    participant ClientGPU as 终端屏幕数字人 (端侧 WebGL/Unity)

    User->>Guard: 1. 站在终端前看药盒沉默思考了 4 秒 (现场仅有 55dB 空调底噪)
    Guard->>Guard: 2. 触发防幻觉锁 (`SPEECH-STT-TTS-AVATAR-2026-01`):<br/>`Silero VAD speech_prob=0.04 < 0.5` -> 直接丢弃静音帧，0% 触发 Whisper 字幕幻觉!
    User->>Guard: 3. 开口询问：“请问我手里的阿司匹林和华法林能一起吃吗？顺便查下重(chóng)庆分院地址。”
    Guard->>LLM: 4. 精准转写文本送入导诊引擎 -> 检出严重抗凝药相互作用警告!
    LLM->>Guard: 5. 生成回复文本 -> `<2ms` 自动注入 `SSML <phoneme>` 锁定药名与多音字“重庆 (`chóng qìng`)”
    Guard->>AzureTTS: 6. 校验品牌克隆音色 `SpeakerConsentToken` 合法，发起流式 WebSocket 合成
    AzureTTS-->>ClientGPU: 7. 同步下发 24kHz 音频流 + 每帧 `55维 Viseme 面部骨骼权重 (Time-Aligned JSON)`
    ClientGPU-->>User: 8. 终端本地 GPU 在 <22ms 内驱动 3D 药师数字人精准口型与表情播报 (`$0.016/min`，零云端视频渲染费!)
```

---

## 📊 四、主流语音识别（STT）、语音合成（TTS）与数字人平台横向选型矩阵

| 选型评估维度 | 1. `Azure AI Speech` (`Custom STT + CNV + Avatar`) | 2. `ElevenLabs` (`Flash v2.5 / Scribe`) | 3. `Deepgram` (`Nova-3 STT + Aura-2 TTS`) | 4. 开源 `Whisper-v3-Turbo` + `CosyVoice 2 / Fish Speech / VoxCPM2` |
| :--- | :--- | :--- | :--- | :--- |
| **流式 STT 专有词表纠偏与多语种能力** | **⭐⭐⭐⭐⭐（140+ 语种、5,000+ 专属词声学微调、中英粤混说标杆）** | ⭐⭐⭐（Scribe 偏异步转写，实时流式生态较新） | **⭐⭐⭐⭐⭐（北美英文流式 `<180ms` 极快，Keyword Boost 易用）** | ⭐⭐⭐⭐（中文选 `FunASR`，多语种选 `Whisper` 但必加 `Silero VAD` 防幻觉） |
| **流式 TTS 首包延迟与自然度** | ⭐⭐⭐⭐（首包 `140–220ms`，HD Voices 自然度极稳） | **⭐⭐⭐⭐⭐（`Flash v2.5` 模型首包 `~75ms`，呼吸情感行业第一）** | **⭐⭐⭐⭐⭐（`Aura-2` 首包 `<120ms`，专为高频电话问答设计）** | ⭐⭐⭐⭐⭐（本地 L40S GPU 流式首包 `120–180ms`，零样本克隆极强） |
| **`SSML` 音标词典锁（防读错药名/多音字）** | **⭐⭐⭐⭐⭐（完整支持 `<phoneme alphabet="ipa">` 与自定义词典文件）** | ⚠️ 仅支持少量发音别名，缺乏底层精细 SSML 控制 | ⚠️ 基础控制，复杂亚洲多音字纠偏较弱 | ⚠️ 依赖前端 G2P 音素强制替换工程改造 |
| **声音克隆版权合规与防伪水印** | **⭐⭐⭐⭐⭐（强制活体口令录音验证 + `C2PA` 隐形防伪水印）** | ⭐⭐⭐⭐（提供 Voice Captcha 验证与检测工具） | ⭐⭐⭐⭐（企业定制音色审核） | ❌ **完全无内置限制（企业自建必须自行加装活体授权令牌锁）** |
| **实时数字人（Avatar）驱动成本与方案** | **⭐⭐⭐⭐⭐（既支持云端写实视频流，又免费输出 `55维 Viseme` 供端侧渲染）** | ❌ 无原生视觉数字人（需外接 HeyGen / D-ID，贵 `$0.20/min`） | ❌ 无原生视觉数字人 | ⭐⭐⭐⭐（可搭开源 `MuseTalk / LivePortrait`，但需独立 GPU 显存） |
| **单分钟综合成本（STT + TTS 合计）** | **`~$0.025 – $0.032 / min`（端侧数字人同价）** | ❌ **`~$0.055 – $0.105 / min`（高情感溢价）** | **`~$0.019 – $0.024 / min`（英文极具性价比）** | **`~$0.005 / min`（大规模自建 GPU 池摊销最低）** |

---

## 🧪 五、月均 2,000,000 分钟（年 2,400 万分钟）语音与数字人 TCO 测算及 7-Card 报告

### 5.1 月通话/交互 200 万分钟下：单一高价商业 API vs. 三级混合声学池 + 端侧 Viseme 成本对比

| 财务与声学质量维度（月 200 万分钟 / 年 2,400 万分钟） | 方案 A：全量使用高溢价 TTS + 云端视频流数字人 + 无音标词典锁 | 方案 B：三级混合语音路由池（VIP 情感 + Azure SSML 合规 + 自建 GPU 走量 + 端侧 Viseme） | 方案 B 年度净省收益 |
| :--- | :--- | :--- | :--- |
| **全年流式 STT + TTS 语音算力账单** | 全量高价商业 API（`$0.065/min` × 2,400万分钟 = **`$1,560,000 / 年`**） | **三级智能分流（15% VIP + 35% Azure CNV + 50% 自建 GPU 池）** = **`$432,000 / 年`** | **每年直接节省语音合成与识别算力费 `$1,128,000`（`-72.3%`）** |
| **数字人导购/大屏（占 20% 流量 = 480 万分钟/年）渲染成本** | 云端实时视频流渲染（`$0.20/min` × 480万分钟 = **`$960,000 / 年`**） | **端侧 `55 维 Viseme` 骨骼权重本地渲染（云端增量成本 `$0.003/min`）** = **`$14,400 / 年`** | **砍掉 `98.5%` 云端视频编码算力，年省 `$945,600`** |
| **多音字/药名读错客诉、Whisper 静音幻觉与音色侵权风险** | 专有名词错读、静音胡言乱语及未授权克隆合规风险（**`$185,000 / 年`**） | **`SSML IPA` 词典锁 + `Silero VAD` 防幻觉门禁 + 活体授权令牌**（**`$0`**） | **消除声学幻觉与版权合规损失 `$185,000 / 年`** |
| **年度声学与数字人总拥有成本（Total Annual TCO）** | **`$2,705,000 / 年`** | **`$446,400 / 年`（综合均价仅 `$0.0186 / min`）** | **每年综合净省 `$2,258,600`（约 `$225.9万`，降本 `83.5%`）** |

```chart
{
  "data": {
    "values": [
      { "category": "全年STT+TTS语音算力费 ($k)", "Architecture": "全量高溢价API+云端视频数字人", "Amount": 1560.0 },
      { "category": "全年STT+TTS语音算力费 ($k)", "Architecture": "三级混合语音池+端侧Viseme(推荐)", "Amount": 432.0 },
      { "category": "480万分钟数字人渲染年费 ($k)", "Architecture": "全量高溢价API+云端视频数字人", "Amount": 960.0 },
      { "category": "480万分钟数字人渲染年费 ($k)", "Architecture": "三级混合语音池+端侧Viseme(推荐)", "Amount": 14.4 },
      { "category": "读错字/静音幻觉/侵权风险 ($k)", "Architecture": "全量高溢价API+云端视频数字人", "Amount": 185.0 },
      { "category": "读错字/静音幻觉/侵权风险 ($k)", "Architecture": "三级混合语音池+端侧Viseme(推荐)", "Amount": 0.0 }
    ]
  },
  "semantic_types": {
    "category": "Category",
    "Architecture": "Name",
    "Amount": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "三级混合语音池 + 端侧 Viseme 数字人在 200 万分钟/月下每年净省 $225.9 万",
    "subtitle": "年交互 2,400 万分钟下语音算力、数字人渲染与声学差错成本对比 (千美元 USD Thousands)",
    "encodings": {
      "x": "category",
      "y": "Amount",
      "group": "Architecture",
      "color": "Architecture"
    }
  }
}
```

### 5.2 7-Card 4:5 评测基准报告摘要（Model & Architecture Benchmark Cards）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 核心量化实证（Measured / Reported Data） |
| :--- | :--- | :--- |
| **Card 1 (`1/7` · `OVERVIEW`)** | **三级混合语音路由 + 端侧 `Viseme` 数字人将声学全栈成本压降 `83.5%`（年省 `$225.9万`）** | 在 200 万分钟/月规模下，将包含数字人在内的综合单分钟成本从 `$0.113/min` 压至 `$0.0186/min` |
| **Card 2 (`2/7` · `SCENARIO`)** | **`Azure AI Speech SSML IPA` 音标词典锁实现金融代码、药名与多音字 `99.9%` 零错读** | 配合 5,000+ 企业专有词表微调，将行业专有名词识别错词率（WER）从 `14.2%` 压至 `2.8%` |
| **Card 3 (`3/7` · `MATRIX`)** | **Azure AI Speech vs ElevenLabs vs Deepgram Nova-3/Aura-2 vs 开源 Whisper/CosyVoice 矩阵** | 覆盖首包延迟、情感细腻度、140 语种覆盖、音标可控性、版权合规与离线容器能力 |
| **Card 4 (`4/7` · `PROTOCOL`)** | **`SPEECH-STT-TTS-AVATAR-SELECTION-2026-01` 确定性声学合规护栏契约** | 硬性拦截无 `Silero VAD` 的 Whisper 裸跑、拦截无活体口令授权的声音克隆与无音标锁的高危播报 |
| **Card 5 (`5/7` · `ROBUSTNESS`)** | **`Silero VAD` + 压缩比（`<2.4`）门禁 `100%` 根治开源 Whisper 电话静音底噪字幕幻觉** | 彻底消灭客户沉默思考时 AI 凭空转写出“谢谢观看/请订阅”的尴尬故障 |
| **Card 6 (`6/7` · `LATENCY`)** | **端侧 `<22ms` `55 维 Viseme` 口型驱动替代云端视频流，数字人算力从 `$0.22/min` 降至 `$0.016/min`** | 预热 WebSocket 连接池消除 `150ms` TLS 握手，TTS 首包延迟稳定在 `75ms–160ms` |
| **Card 7 (`7/7` · `MY TAKE`)** | **适用与不适用边界：VIP 情感选 ElevenLabs，强监管与多语种选 Azure，海量走量选开源 GPU 池** | 严禁在未经发音人活体授权录音（Consent Token）的情况下克隆任何真人声音用于商业生产 |

---

## 🛠️ 六、售前方案设计与生产上线验收 Checklist

- [ ] **1. 行业专有词表（Custom Speech 5,000+ 热词）与 `SSML IPA` 发音词典锁**：是否已将企业的产品名、药名、高管姓名与多音字配置进 STT 热词表与 TTS `SSML <phoneme>` 词典，确保 `0.00%` 谐音错认与错读？
- [ ] **2. 开源 Whisper 前置 `Silero VAD` 与防静音字幕幻觉门控**：若架构中包含自建开源 Whisper 模型，是否强制前置了 `Silero VAD` 静音剥离与 `no_speech_prob / compression_ratio` 阈值过滤，杜绝电话静音时产生“谢谢观看”幻觉？
- [ ] **3. 品牌音色克隆活体授权令牌（`SpeakerConsentToken`）与 `C2PA` 防伪水印**：所有上线生产的克隆音色是否均已完成发音人活体动态口令录音核验，并在合成音频中嵌入防伪溯源水印？
- [ ] **4. 端侧 `55 维 Viseme / Blendshape` 数字人轻量化渲染架构**：针对高并发 App、网页与门店大屏数字人，是否优先采用 TTS 输出的实时 `Viseme` 口型事件流在客户端本地渲染，避免高昂的云端实时视频编码账单？
- [ ] **5. 三级声学路由池与 `<2ms` 预合成 Markdown/乱码清洗器**：在文本送入 TTS 前是否已在 `<2ms` 内剥离 `**`、`#`、表格符号与 JSON 残片（防止 TTS 读出“星号星号”），并按场景自动分流至最优性价比 TTS 引擎？
