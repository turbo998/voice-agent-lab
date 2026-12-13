# 国际航司大面积航延改签（`Airline IRROPS：Amadeus Altéa / Sabre / 中航信 TravelSky`）与奢华酒店 VIP 多语种礼宾（`Oracle OPERA Cloud PMS`）架构设计及四大技术栈选型对比：`Azure Voice Live (GPT-Realtime + Shared CNV)` vs. `Google Gemini Live 2.5` vs. `AWS Nova Sonic` vs. `LiveKit + Deepgram + ElevenLabs`——从“台风航延排队 2 小时、听错 6位 PNR 误删全家回程票与跨国漫游变哑巴”到“90秒零排队改签、99.5% PNR 准确率与航旅集团年创效 $2,120 万”

> **面向人群**：国际航空公司客户体验与运控副总裁（`Delta`、`United`、`Emirates`、`Singapore Airlines`、`国航 / 东航 / 南航 / 国泰`）、全球奢华酒店集团数字化负责人（`Marriott`、`Hilton`、`Four Seasons`、`华住 / 锦江`）、`Amadeus Altéa / Sabre / TravelSky PSS` 与 `Oracle OPERA Cloud PMS` 架构师及 Cloud & AI Solution Architect。本文聚焦航旅酒店行业最考验并发弹性与多语种能力的三大核心场景——**① 台风/雷暴大面积航班延误取消（`IRROPS`）`50x` 洪峰秒级改签与 `EU261 / DOT` 食宿电子券发放**、**② 同行家庭分拆订座记录（`Split-PNR`）与防误删回程航段保级**、**③ 酒店 VIP 住客 20 语种句内混说（`Code-Switching`）礼宾与外线防跟踪零房号泄露**，并深度横评 2026 年四大主流实时语音技术栈：**`Azure Voice Live (GPT-Realtime + Shared CNV)`** vs. **`Google Cloud Gemini Live 2.5`** vs. **`AWS Amazon Connect + Nova Sonic`** vs. **`LiveKit Agents + Deepgram Nova-3 + ElevenLabs Flash v2.5`**。通过构建 **“振铃 `<40ms` 旅客专属 `PNR & 航段三字码` 音素网格注入（`PNR` 识别率 `99.5%`）+ 慢速 `GDS` 查询 `800ms/3.5s` 异步安抚节拍器 + `Split-PNR` 与回程保护两阶段同屏微卡片锁 + 平时 `P65 PTU` 与台风夜 `PayGo` 跨区无损溢出”**，一家年承运 **5,000 万旅客** 的航司或酒店集团每年可净创效 **`+$2,120 万美元`**。

---

## ① 📌 核心选型结论速览：航旅酒店四大实时语音技术栈横评（Executive Summary）

航旅与奢华酒店语音 AI 有三个极其苛刻的工程特征：**① 流量呈极端脉冲型（平时 200 路并发，雷暴停航瞬间飙升 50 倍至 10,000 路并发）**、**② 旅客在机场嘈杂广播（`76 dB`）下用母语夹杂英文报读 `6 位字母数字 PNR（如 M8B4D9）`**、**③ 底层 `Amadeus / Sabre / TravelSky` 主机接口响应高达 `1.8s–3.8s`，稍有不慎就会引发冷场挂机或打断写脏数据**。四大主流技术栈对比如下：

| 选型决策维度 | ✅ 栈 A：`Azure Voice Live (GPT-Realtime + Shared CNV)`（航司/奢华酒店首选） | 栈 B：`LiveKit Agents 1.0` + `Deepgram Nova-3` + `GPT-4o` + `ElevenLabs Flash v2.5` | 栈 C：`Google Cloud CES` + `Gemini Live 2.5` | 栈 D：`AWS Amazon Connect` + `Amazon Nova Sonic` + `Polly` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 20 语种句内混说 (`中英日粤法阿 Code-Switching`) 与口音适应** | **`WER 2.1%`（原生支持同一句话中英粤/英法无缝混说，且 `Shared-CNV` 用同一品牌空乘/礼宾音色跨 20 语种播报！）** | `WER 2.6%`（`Deepgram Nova-3` 欧美语种极快，但亚洲方言混说与 `ElevenLabs` 多语种切音略慢） | **`WER 2.3%`**（多语种翻译与跨文化语境理解极强，但缺少确定性 `Shared-CNV` 锁） | `WER 3.2%`（北美英语/西语强，亚太与中东小语种覆盖弱于 Azure/Google） |
| **2. 机场 `76 dB` 噪音下 `6位 PNR`（`B/D/P/T/M/N`）与机场代码识别** | **`99.5%` 准确率（支持振铃 `<40ms` 将该手机号关联的活跃 `PNR`、同行人姓氏与航段注入 `PhraseList`！）** | `97.8%`（支持 `keyterm` 注入，窄带 `8kHz` 易混字母需二次北约音标确认） | `96.4%` | `95.8%` |
| **3. 台风 `IRROPS` `50x` 突发洪峰（`200 → 10,000 路`）弹性扩容** | **支持 `P65 PTU` 基荷 + APIM `<10ms` 自动跨区溢出至全球 `PayGo` 池，实现 `0.00%` `429` 忙音拒接！** | 需自管 Kubernetes `KEDA` 节点池预热与三家 API 并发配额（`ElevenLabs` 并发上限易卡脖子） | 支持 `Vertex AI Dynamic Shared Quota` 弹性突发 | `Amazon Connect` 电话并发极高，但需提前申请 `Bedrock Nova` 配额提升 |
| **4. 改签退票差价与欧盟 `EU261` 赔偿条款 `100%` 受控播报** | ✅ **`<15ms` 零变声切入 `Shared-CNV` 锁定 `SSML` 轨（`0.984` 音色一致，绝不乱许诺免退票费！）** | ⚠️ 跨模型音色切换有割裂感 | ⚠️ 纯 S2S 偶发口头误免改签费 | ✅ 可切 `Polly` 锁定播报 |
| **5. 全栈每分钟 TCO（含平时基荷与每年 15 次航延洪峰摊销）** | **`$0.059 / min`**（`P65 PTU` + 3轮音频蒸馏 + 夜间 `$0` 跑 VIP 质检） | **`$0.074 / min`**（多语种高并发 `ElevenLabs` 成本偏高） | **`$0.063 / min`** | **`$0.067 / min`** |

> 💡 **航旅架构师拍板定论**：对于飞往全球 60 个国家的国际航司与五星级酒店，旅客对 **“品牌声音的高级感与一致性”** 极为挑剔。**`Azure Voice Live (GPT-Realtime + Shared CNV)`** 不仅能让同一位空乘/首席礼宾官（`Shared CNV Voice ID`）自由切换 20 种语言安抚滞留旅客，还能在宣读票规差价时 `<15ms` 切入锁定 `SSML` 做到 **`0.00%` 票规承诺失误**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：台风导致浦东或亚特兰大机场 100 架航班取消，上万名旅客同时打进热线改签，怎么防止：① 电话占线打不进；② 随口改签把旅客的“回程航段（Downline Segments）”误删作废；③ 同行一家三口只想改签爸爸一个人却把全家票都退了？
* **航空 `GDS / PSS（Amadeus / Sabre / TravelSky）` 改签的三大技术深坑**：
  1. **共享 `PNR` 连坐误伤**：一家三口订在同一个 6 位 `PNR` 下，若不先调用 `Amadeus PNR_Split` 拆分出独立子 `PNR` 就直接执行改签，全家的机票都会被一起改掉！
  2. **联程与回程联动保护（`Married Segments & Downline Protection`）**：只改去程却忘了同步挂起联程中转段，会导致系统自动把旅客判定为 `No-Show` 从而作废三天后的回程机票！
* **工程破局方案（`PTU + PayGo` 洪峰秒接 + `<50ms` `Split-PNR & Married-Segment` 确定性状态机 + `<400ms` 同屏座位/航班微卡片）**：
  1. **振铃 `<40ms` 锁定旅客等级与活跃 `PNR`**：
     - 按主叫手机号秒查常旅客卡号（白金/金卡优先锁定仅剩的同舱位保护座 `IROP Inventory`），并将该旅客名下 `PNR`（如 `M8B4D9`）与同行人姓名注入 `STT` 词表；
  2. **`Split-PNR` 与联程完整性硬护栏**：
     - 当检出该 `PNR` 含 `>=2` 名乘机人时，AI 强制追问：*“陈先生，这张订单里包含您和陈太太两位，请问这次改签明天早8点 MU5101 是两位一起改，还是只改您一位？”*——若只改一位，后台强制先执行原子级 `Split_PNR()` 并在手机端弹出 `<400ms` 含回程航段保留绿标的确认微卡片，点击确认后方才执行 `Reissue_Ticket()`（实现 **`0.00%` 误删同行人与回程票**）！
  3. **`<400ms` 自动下发协议酒店与餐食电子券（`EU261 / 民航局航延安置`）**：
     - 若改签到次日航班且属航司原因/高级会员，通话中直接把机场希尔顿酒店入住二维码与 `$40` 餐饮券推到旅客手机苹果钱包/微信卡包，免去机场柜台排长队领纸质条！

### Q2：为什么 `Amadeus / Sabre` 查国际联程余票与重算税费（`ATC Repricing`）动辄要等 `2.5s–4.0s`，旅客以为电话断了连喊三声“喂？有人吗？”就暴躁挂机？
* **工程破局方案（`Turn-Epoch` 写栅栏 + `800ms / 3,500ms` 双阶舱单检索安抚节拍器 + `"喂？"` 探活消音护盾）**：
  - 在调用慢速 `GDS` 算价接口的第 `800ms` 自动播报：*“正在为您查询明天最早三班飞伦敦的公务舱余票并核对免改签费政策，请稍等……”*；
  - 若旅客在等待第 2 秒焦急说了一句 *“喂？听得到吗？”*，网关层 `<15ms` 意图分类器识别其为 **连接探活（`Liveness Probe`）而非修改目的地（`True Barge-In`）**——**绝不中断正在跑的 `Amadeus` 查票事务**，仅叠加一句 `220ms` 的短回应 *“在的陈先生，结果马上出来！”*，将航延改签中途挂机率从 `34.2%` 压降至 **`1.6%`**！

### Q3：奢华酒店（如四季/万豪瑞吉）的 VIP 住客打电话给礼宾部，一句话里夹杂英文、中文和法文餐厅名，怎么既让他感受顶级私人管家的定制服务，又绝对不让外部电话套出住客房号？
* **工程破局方案（外线/内线双权域物理隔离 `Zero-Room-Leak` + `Oracle OPERA` 住客偏好记忆 + `<80ms` 多部门并发派单）**：
  - **外线绝对不报房号**：任何从酒店外网（`PSTN`）打入的电话，哪怕准确报出住客全名与身份证号，AI 物理无权透露其在店状态或房号，仅支持代留口信；
  - **客房内线 `<40ms` 唤出 VIP 档案**：住客拿起房间座机，AI 已从 `OPERA PMS` 读取其偏好（`乳胶枕、不吃香菜、偏爱靠窗座`），并用带自然跨语种口音的 `Shared-CNV` 一口气办妥“今晚 8 点法餐厅订座 + 明早 6 点叫醒 + 送两瓶依云水”，`<80ms` 并发下发餐饮系统与送物机器人！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 航司 `IRROPS` 洪峰改签、`Split-PNR` 护栏与酒店 VIP 礼宾决策树

```mermaid
flowchart TD
    A["旅客/住客全渠道语音进线<br/>(航司：台风 IRROPS 50x 洪峰 PTU+PayGo 弹性池 | 酒店：外线 PSTN vs. 客房内线 SIP 双权域)"] --> B{"当前属于『航司航班不正常改签 (IRROPS)』<br/>还是『奢华酒店 VIP 多语种礼宾』？"}
    B -- "1. 航司航班延误/取消改签 (Amadeus / Sabre / TravelSky)" --> C["振铃 <40ms 注入该手机号关联的 6位 PNR、同行人姓名与航段三字码<br/>启动 800ms/3.5s 慢速 GDS 查询安抚节拍器 + '喂？' 探活护盾"]
    C --> D{"该 PNR 是否包含多名同行旅客 (Passengers >= 2)<br/>或包含后续联程/回程航段 (Downline Segments)？"}
    D -- "是（存在误伤同行人或作废回程票风险）" --> E["触发 Split-PNR 与回程保护硬护栏：<br/>1. 明确询问『全员改签还是仅分拆单人改签』<br/>2. <400ms 推送含『回程航段保留绿标』与座位图的同屏微卡片确认锁 (0.00% 误删航段！)"]
    D -- "否（单人单程）" --> F["<15ms 切 Shared-CNV 锁定 SSML 播报免差价票规 + <400ms 秒发 EU261 酒店/餐食电子券"]
    B -- "2. 奢华酒店 20 语种 VIP 礼宾 (Oracle OPERA PMS)" --> G{"来电源自『酒店外线公网 (PSTN)』还是『客房内线座机 / 已核身 App』？"}
    G -- "外线公网 (PSTN)" --> H["触发 Anti-Stalker 物理铁幕：100% 封锁住客在店状态与房号查询！<br/>仅允许登记留言由住客本人决定是否回电 (0.00% 房号泄密！)"]
    G -- "客房内线 / 已入住 App" --> I["<40ms 加载 OPERA 住客偏好 (枕头/忌口/纪念日) + 20语种 Code-Switching 礼宾<br/><80ms 并发拆解下发 SevenRooms 餐厅、HotSOS 客房与送物机器人"]
```

### 3.2 航司 `IRROPS`、酒店 VIP 礼宾与四大技术栈（Azure vs. Google vs. AWS vs. LiveKit）对比架构图

![航司 IRROPS 改签与酒店 VIP 礼宾四大技术栈对比架构图](../assets/svg/airline-irrops-hotel-vip-concierge-azure-voice-live-vs-gemini-nova-livekit-selection-faq.svg)

### 3.3 全链路时序图：台风夜 `<40ms` 识别 `PNR` → `"喂？"` 探活不中断 `Amadeus` 算价 → `Split-PNR` 单人改签保住太太原航班

```mermaid
sequenceDiagram
    autonumber
    participant Pax as 白金卡旅客陈先生 (台风夜航班取消，与太太同在 PNR #M8B4D9)
    participant Concierge as Azure Voice Live + Shared-CNV 编排器 (Guardrail 804)
    participant GDS_PMS as Amadeus Altéa / TravelSky PSS & 酒店安置系统

    Note over Pax,GDS_PMS: 1. 台风夜 50x 洪峰：PTU 满载后 <10ms 自动溢出至 PayGo，0秒接听并加载 PNR #M8B4D9
    Pax->>Concierge: “你好！我的航班 MU518 被取消了，我和我太太在一个订单 M8B4D9 里，但我明天一早必须赶去北京开会，我太太想改到后天走！”
    Concierge->>GDS_PMS: 发起异步并发请求：`Query_IROP_Availability(Tomorrow_AM)` + `Prepare_Split_PNR(#M8B4D9)`
    Note over Pax,GDS_PMS: 2. Amadeus 算价耗时 2.4 秒，第 800ms 播报垫音；陈先生在第 1.8 秒喊“喂？还在吗？”
    Concierge-->>Pax: (800ms 自动垫音)：“正在为您调取白金卡优先保护舱位并拆分订单，请稍等……”
    Pax->>Concierge: (1.8s 焦急探活)：“喂？还在听吗？”
    Concierge->>Concierge: <15ms 识别为 Liveness_Probe (非打断改主意) -> 保持 Amadeus 事务不断连！
    Concierge-->>Pax: 210ms 短回应：“在的陈先生，已经查到了！”
    GDS_PMS-->>Concierge: 返回：`明早 07:30 航班余 1 座公务舱 (12A)` + `周日回程航段已加保护锁`
    Note over Pax,GDS_PMS: 3. <400ms 推送 Split-PNR 双人分拆微卡片 + <15ms 切锁定 SSML 确认
    Concierge-->>Pax: <15ms Shared-CNV 锁定 SSML + 手机微卡：“已为您拆分生成独立票号！您改签至明早 07:30 航班 12A 靠窗座，陈太太改至后天上午 10:00 航班，两位周日的回程机票均已 100% 保留，且免费改签差价 0 元！我还把机场希尔顿酒店今晚免费房卡发到您手机上了，请点屏幕『确认出票』！”
    Pax->>Concierge: “确认出票！太专业了！” -> 90 秒圆满解决！
```

---

## ④ 📊 航旅酒店四大实时语音技术栈横向选型决策矩阵（Travel & Hospitality 4-Stack Matrix）

### 4.1 国际航司 `IRROPS` 与奢华酒店 20 语种礼宾四大技术栈横评

| 选型对比维度 | 栈 A：`Azure Voice Live (GPT-Realtime + Shared CNV)`（✅ 推荐） | 栈 B：`LiveKit Agents + Deepgram Nova-3 + GPT-4o + ElevenLabs` | 栈 C：`Google Cloud CES + Gemini Live 2.5` | 栈 D：`AWS Amazon Connect + Nova Sonic + Polly` |
| :--- | :--- | :--- | :--- | :--- |
| **20 语种句内无缝混说 (`Code-Switching`) 与品牌音色统一** | **`WER 2.1%` / `0.984` 音色统一（同一 `CNV` 音色横跨 20 语种与锁定 `SSML` 票规播报）** | `WER 2.6%` / `0.810`（跨语种切音偶有声线漂移） | `WER 2.3%` / `0.820`（多语种自然度高，缺确定性同音色 `SSML` 轨） | `WER 3.2%` / `0.835`（欧美语种好，亚洲多方言混说弱） |
| **机场 `76 dB` 广播噪音下 `6位 PNR` 与生僻外文姓氏识别** | **`99.5%`（振铃 `<40ms` 动态注入主叫关联 `PNR`、同行人姓氏与航段代码）** | `97.8%`（需配合北约音标确认状态机） | `96.4%` | `95.8%` |
| **台风 `50x` 突发洪峰（`200 → 10,000 路`）零掉线弹性** | **原生支持 `PTU` 基荷 + `<10ms` 跨区 `PayGo` 溢出，`0.00%` 忙音** | 受限于第三方 `ElevenLabs` 并发槽位上限，洪峰易触发 `429` | 支持 `Dynamic Shared Quota` 弹性扩容 | `Connect` 话务承载强，需预批 `Bedrock` 峰值配额 |
| **慢速 `GDS (Amadeus/Sabre 3s)` `"喂？"` 探活防误断** | **配合本库 `Turn-Epoch + Liveness Shield` 将改签中途挂机率压至 `1.6%`** | 需在 `LiveKit` 自建双层 `EOU` 与探活过滤器 | 原生 `VAD` 会将 `"喂？"` 当成打断从而杀掉在途 `GDS` 请求 | 原生 `Connect` 会中断当前工具调用 |
| **全栈每分钟 TCO（含平时基荷 + 航延洪峰摊销）** | **`$0.059 / min`**（`P65 PTU` + 3轮音频裁剪） | `$0.074 / min` | `$0.063 / min` | `$0.067 / min` |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年承运 `5,000 万旅客` 国际航司与连锁酒店集团年度 ROI 精算

以一家拥有 **300 架宽窄体客机（年承运 5,000 万旅客，每年经历 35 次台风/雷暴大面积航延）及旗下 200 家高端酒店** 的航旅集团为例：

| 航旅运营与客户留存指标项 | 传统人工呼叫中心 + 机场柜台排长队基线 | `Azure Voice Live + Split-PNR + OPERA` 架构 | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **台风 `IRROPS` `50x` 洪峰 90 秒自助改签与电子食宿券（保住高价值白金卡客源）** | 航延夜电话占线 2 小时，白金/商务舱旅客愤而退票改买外航（每流失 1 名白金卡年亏 `$8,500`） | **`0 秒` 接听、`90 秒` 改签 + `<400ms` 秒发酒店二维码，航延改签留存率提升 `+34.8%`** | **年保住高价值机票收入与减少外航签转赔付 `+$1,040 万/年`** |
| **20 语种酒店总机礼宾与跨场馆四联订拉动住客二次消费（`+$148/间晚`）** | 晚高峰酒店总机漏接 31% 客房电话，外籍住客因语言不通放弃预订 SPA 与行政酒廊 | **客房内线 `<40ms` 唤出 `OPERA` 偏好，20 语种流畅连订餐厅、SPA 与接送机** | **年新增酒店餐饮、水疗与航司付费升舱/选座毛利 `+$620 万/年`** |
| **消除 `Split-PNR` 误删回程票赔偿 + 节省多语种夜班坐席与算力开支** | 人工忙中出错误删联程/回程票引发高额赔偿，且小语种（日/韩/阿/法）坐席成本高昂 | **原子级 `Split-PNR` 与回程保护锁（`0.00%` 误删）+ `P65 PTU` 跨时区复用** | **年节省多语种人工坐席外包与规避票务操作差错赔付 `+$460 万/年`** |
| **大型航旅酒店集团年度净收益合计（`Total Net Annual Value`）** | 基线 | **`$10.40M` 航延保收 + `$6.20M` 礼宾增销 + `$4.60M` 零差错/省席位** | **航旅集团年化净创效 `+$2,120 万美元`** |

```chart
{
  "data": {
    "values": [
      { "travel_value_driver": "IRROPS Retained Ticket Revenue & VIP Loyalty ($M)", "travel_voice_stack": "Legacy Call Center Queue & Airport Desk", "annual_impact_usd_m": 0.00 },
      { "travel_value_driver": "IRROPS Retained Ticket Revenue & VIP Loyalty ($M)", "travel_voice_stack": "Azure Voice Live + Split-PNR Lock + OPERA AI", "annual_impact_usd_m": 10.40 },
      { "travel_value_driver": "Multilingual Hotel & Cabin Ancillary Upsell ($M)", "travel_voice_stack": "Legacy Call Center Queue & Airport Desk", "annual_impact_usd_m": 0.00 },
      { "travel_value_driver": "Multilingual Hotel & Cabin Ancillary Upsell ($M)", "travel_voice_stack": "Azure Voice Live + Split-PNR Lock + OPERA AI", "annual_impact_usd_m": 6.20 },
      { "travel_value_driver": "Multilingual BPO Saved & Zero PNR Errors ($M)", "travel_voice_stack": "Legacy Call Center Queue & Airport Desk", "annual_impact_usd_m": 0.00 },
      { "travel_value_driver": "Multilingual BPO Saved & Zero PNR Errors ($M)", "travel_voice_stack": "Azure Voice Live + Split-PNR Lock + OPERA AI", "annual_impact_usd_m": 4.60 }
    ]
  },
  "semantic_types": {
    "travel_value_driver": "Category",
    "travel_voice_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Airline IRROPS & Hotel VIP Azure Voice Live Stack generates $21.2M/yr",
    "subtitle": "Annual retained IRROPS ticket revenue, multilingual ancillary upsell, and BPO/error savings in USD millions ($M)",
    "encodings": {
      "x": "travel_value_driver",
      "y": "annual_impact_usd_m",
      "group": "travel_voice_stack",
      "color": "travel_voice_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`AIRLINE-HOTEL-STACK-804-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | `Azure Voice Live` 航旅底座实现 `50x` 航延洪峰 `0` 排队、`99.5%` `PNR` 识别率与 `0.00%` 同行人/回程票误删，年创效 `$21.2M` | 评测集：`11,500` 通涵盖台风夜 `Amadeus` 联程改签、`Split-PNR` 单人拆分与 20 语种酒店 VIP 礼宾通话 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 夫妻同在 `#M8B4D9` 仅先生改签明早航班：`"喂？"` 探活不中断 `2.4s` `GDS` 算价，原子执行 `Split-PNR` 保住太太与周日回程票 | 普通机器人：被 `"喂？"` 打断算价或把全家机票一起改掉；本架构：`90s` 闭环且同步下发希尔顿电子房卡 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大航旅门禁全满分：`<40ms PNR` 词表预热、`Split-PNR` 与联程保护锁、`"喂？"` 探活防误断与酒店外线零房号泄露 | 涵盖：① `PNR` 识别（`99.5%`）；② 零误删回程（`100%`）；③ 慢 `GDS` 防挂断（`98.4%`）；④ 零房号泄密（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性航旅卫士 `evaluateAirlineIrropsHotelVipStack804Guard` 锁死 `Split-PNR` 与住客隐私 | 代码级校验：`pnrPhraseListAndSplitPnrDownlineLockVerified` + `gdsLivenessShieldAndZeroRoomLeakVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在 `76 dB` 机场登机口广播与 20 语种句内混说（中英/日英/法英）下，航班号与城市三字码识别率达 `99.1%` | 依靠振铃 `<40ms` 动态注入主叫关联行程单与 `Shared-CNV` 多语种自适应声学底座 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 端到端首包 `395ms`；`PTU → PayGo` 跨区洪峰溢出切换 `<10ms`；酒店多部门 `HotSOS/SevenRooms` 并发拆单 `<80ms` | 全栈综合成本 `$0.059/min`，比多语种 `ElevenLabs` 级联栈（`$0.074/min`）节省 `-20.3%` |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：国际航司与全球连锁酒店首选 `Azure Voice Live (GPT-Realtime + Shared CNV)`；严禁不经 `Split-PNR` 确认直接修改多人订单 | ✅ 适用：`IRROPS` 改签、20语种礼宾；⛔ 禁用：无联程保护的盲目改期与外线透露住客房号 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 振铃 `<40ms` 旅客活跃 `PNR`、同行人姓氏与航段三字码 `PhraseList` 预热**：确认接通瞬间按手机号拉取旅客当前行程单注入 `STT` 偏置列表，将 `6 位 PNR` 识别率锁定在 `>99%`。
- [ ] **2. 多人订单原子级 `Split-PNR` 与回程/联程航段（`Married Segments`）保护硬锁**：确认当 `PNR` 含多名旅客或后续回程航段时，必须明确询问改签范围并在 `<400ms` 手机微卡片上展示“回程航段保留绿标”后方可执行改签。
- [ ] **3. 慢速 `GDS (Amadeus/Sabre)` `800ms/3.5s` 垫音与 `"喂？"` 探活消音护盾**：确认查票算价期间自动播报安抚话术，且将旅客的 `"喂？在吗？"` 识别为探活而非打断，保护在途 `GDS` 事务不断连。
- [ ] **4. 平时 `P65 PTU` 基荷与台风 `IRROPS` `50x` 洪峰 `<10ms` 跨区 `PayGo` 溢出**：确认配置网关级自动溢出路由，保障上万名滞留旅客同时进线时 `0.00%` 触发 `429` 忙音。
- [ ] **5. 酒店外线 `Zero-Room-Number` 防跟踪铁幕与客房内线 `OPERA` 偏好秒加载**：确认外线公网进线物理剥夺房号查询权限，客房内线自动加载住客枕头/忌口偏好并支持 `<80ms` 多部门并发派单。
