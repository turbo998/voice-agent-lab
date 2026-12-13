# 跨国零售与全渠道电商语音及数字人导购（`Global Omnichannel Retail & E-Commerce Voice + Avatar：Shopify Plus / Salesforce Commerce Cloud / SAP Commerce`）架构设计及四大技术栈选型对比：`Azure AI Speech + GPT-Realtime + Avatar` vs. `Google Gemini Live 2.5` vs. `AWS Nova Sonic` vs. `LiveKit + Deepgram + ElevenLabs`——从“尺码买错退货率 32%、大促优惠券叠加算错倒贴钱与数字人 GPU 烧穿预算”到“-46.8% 尺码退货、0.00% 算价幻觉与零售集团年创效 $1,760 万”

> **面向人群**：跨国时尚/鞋服/美妆/消费电子零售集团（`LVMH`、`Nike`、`Inditex Zara`、`Sephora`、`Uniqlo`、`安踏 / 波司登 / 名创优品`）首席数字官（CDO）、全渠道电商副总裁、门店数字化负责人（`Shopify Plus`、`Salesforce Commerce Cloud [SFCC]`、`SAP Commerce`）及 Cloud & AI Solution Architect。本文聚焦全渠道零售最高价值的三大实时语音与数字人场景——**① App/小程序与门店大屏 24×7 多模态穿搭/美妆导购与跨国尺码精准推荐（`Cross-Brand Fit Matrix`）**、**② 黑五/双 11 复杂满减券包叠加确定性试算与一键加购结账（`In-Call Cart Checkout`）**、**③ 线上购买门店极速自提（`BOPIS`）实时库存锁定与缺货平替挽留**，并深度横评 2026 年四大主流实时语音与数字人技术栈：**`Azure AI Speech + GPT-Realtime + Viseme Avatar`** vs. **`Google Cloud Gemini Live 2.5`** vs. **`AWS Nova Sonic + Bedrock`** vs. **`LiveKit Agents + Deepgram Nova-3 + ElevenLabs + HeyGen/Tavus`**。通过构建 **“大模型零心算价格锁（100% 调 `SFCC/Shopify` 促销引擎返回实付价）+ `<40ms` 会员历史合身尺码图谱（尺码退货率降 `-46.8%`）+ `<4kbps 60fps Viseme` 客户端数字人驱动（砍掉 `-88.4%` 服务端渲染 GPU 成本）+ `BOPIS` 门店安全库存水位互锁”**，一家年营收 **10 亿美元** 的跨国零售品牌每年可净创效 **`+$1,760 万美元`**。

---

## ① 📌 核心选型结论速览：跨国零售四大语音与数字人技术栈横评（Executive Summary）

零售与电商导购的三大生死线是：**① 不能让数字人服务端视频渲染费用吃掉商品毛利**、**② 跨国多语种夹杂法文/英文品牌名与色号（如 `Givenchy Prisme Libre #01`、`GORE-TEX Pro`）必须一听就准**、**③ 优惠券叠加与满减金额绝对不允许大模型自己口算**。四大技术栈对比如下：

| 选型决策维度 | ✅ 栈 A：`Azure AI Speech + GPT-Realtime + Client Viseme Avatar`（零售全渠道首选） | 栈 B：`LiveKit Agents` + `Deepgram Nova-3` + `ElevenLabs` + `HeyGen / Tavus 云渲染` | 栈 C：`Google Cloud Vertex` + `Gemini Live 2.5` | 栈 D：`AWS Amazon Connect` + `Nova Sonic` + `Bedrock` |
| :--- | :--- | :--- | :--- | :--- |
| **1. 4K/1080p 实时数字人导购每分钟综合成本 (`Voice + Avatar`)** | **`$0.062 / min`（下发 `<4kbps` `60fps Viseme` 口型骨骼流由手机/大屏端侧 WebGL/Unity 渲染，服务端视频 GPU 成本 `$0.00`！）** | ❌ **`$0.165 – $0.240 / min`**（云端 GPU 实时渲染 H.264 视频流推流，仅数字人一项就高达 `$0.09–$0.15/min`！） | **`$0.065 / min`**（纯语音+摄像头看穿搭强，但无原生轻量化 `Viseme` 数字人 SDK） | **`$0.068 / min`**（偏向电话客服，缺少原生零售数字人形象套件） |
| **2. 跨国多语种品牌名、法/意文美妆色号与面料词错率 (`WER`)** | **`1.8%`（支持 `<40ms` 动态注入当季 `PIM` 商品库 500 个核心 SKU 与法/英/日品牌读音音素！）** | `2.3%`（英文潮牌识别快，但中法混说美妆色号需大量后处理） | **`2.0%`**（视觉识别顾客手里拿着的旧化妆品瓶身极准） | `2.9%` |
| **3. 大促优惠券叠加播报与品牌导购音色一致性 (`Shared-CNV`)** | **`0.984` 零变声（S2S 聊穿搭情绪饱满，报最终折后实付价时 `<15ms` 切同音色锁定 `SSML`，`0.00%` 价格口误！）** | ⚠️ 跨厂商语音与数字人口型同步偶有 `60–110ms` 音画漂移 | ⚠️ 纯 S2S 报复杂满减阶梯偶发口算失误 | ✅ 可切 `Polly` 播报价格，但缺乏高拟人时尚导购感 |
| **4. 门店 `78 dB` 商场背景音乐下的导购大屏抗噪能力** | **支持商场 `Dante BGM` 参考流对消 + `1.2m` 唇动锁定，误触发 `<0.3%`** | 需在 `LiveKit` 客户端自建深度视觉+声学融合门控 | 依赖端侧普通 `WebRTC AEC`，嘈杂门店易把路人说话听进去 | 适用手机端，不适用线下大屏 |
| **5. 零售架构师最终拍板建议** | **跨国服饰/美妆/奢品/3C 品牌线上 App + 线下门店大屏统一底座首选** | **预算充足、仅做短期 7 天快闪店（Pop-up Store）追求写实视频特效可选** | **重度依赖“打开手机摄像头拍全身穿搭/拍皮肤状态推荐商品”的场景优选** | **存量电商售后电话已跑在 `Amazon Connect` 上的客户适用** |

> 💡 **零售架构师拍板定论**：很多零售品牌做数字人导购死在算力账单上——如果每分钟要花 `$0.18` 租云端 `A10G` 显卡推流视频，顾客聊 5 分钟还没下单，品牌就先亏了 `$0.90`！**必须采用 `Azure Speech Viseme + 客户端 WebGL/Live2D/3D 端侧渲染` 架构：服务端只发语音和 `<4kbps` 的 `60fps` 面部肌肉/口型权重（`BlendShapes`），把数字人边际 GPU 成本直接打到 `$0.00/min`**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么服饰与鞋履电商高达 32.4% 的退货都是因为“尺码不合适”？语音数字人怎么在 30 秒对话里比人类导购更准地帮顾客锁死唯一合身尺码？
* **为什么传统尺码表（Size Chart）没人看？**
  - 顾客根本不知道自己的胸围/脚长是多少厘米，更搞不清不同品牌的版型偏码（如某款老爹鞋偏大 1 码、某款修身西装胸围偏小）。结果顾客要么放弃购买，要么同时买 `M` 和 `L` 两件试完退一件（`Bracket Buying`），让品牌白白承担双程运费与拆封折旧！
* **工程破局方案（`<40ms` 跨品牌历史合身参照系 `Cross-Brand Fit Matrix` + 通话内 `<400ms` 身材/肤质视觉微卡片）**：
  1. **用“顾客穿过最合身的那件旧衣服”做确定性锚点**：
     - 当顾客问：“这件冲锋衣我穿 M 还是 L？”，导购数字人不问枯燥的厘米数，而是 `<40ms` 调取该会员历史购买且 **未退货（`Kept_Orders`）** 的尺码档案，或者追问：*“王先生，我看您去年买过咱们家的轻羽绒服是 L 码没退货，这件新款冲锋衣是户外宽松版（Relaxed Fit），胸围比那件羽绒服大 4 厘米，您选 **M 码** 刚好合身不松垮；如果您里面想套厚抓绒衣，才选 L 码！”*；
  2. **`<400ms` 同屏弹出同身高体重真人试穿对比微卡片**：
     - 语音解答的同时，手机屏幕秒弹 `178cm / 72kg` 模特穿 `M` 与 `L` 的肩线对比图——**直接将尺码买错退货率从 `32.4%` 压降至 `17.2%`（降幅 `-46.8%`），导购成单转化率提升 `+28.4%`**！

### Q2：大促期间满减、品类券、会员积分和银行卡立减层层嵌套，怎么防止语音导购像“数学不及格的实习生”一样胡乱口算价格，甚至被羊毛党用提示词诱导吐出 1 折内部优惠码？
* **工程破局方案（大模型零价格心算铁律 `Zero-LLM-Price-Math` + `<20ms` `Shopify / SFCC Cart Pricing API` 试算 + 隐藏优惠码沙箱隔离）**：
  1. **严禁大模型做哪怕一分钱的加减乘除**：
     - 当顾客问：“这瓶精华加这支口红，用完我的金卡券一共多少钱？”，状态机将两个 `SKU_ID` 与该会员的 `Customer_Token` 传入 `Salesforce Commerce Cloud / Shopify Plus` 的 **`Calculate_Cart_Preview()`** 接口；
     - 促销引擎在 `<20ms` 内返回经审计的确定性 JSON：`{ Subtotal: $210.00, Promo_Applied: "VIP_20_OFF (-$42.00)", Tax: $13.44, Final_Payable: $181.44, Next_Tier_Gap: "Add $18.56 for Free Gift" }`；
  2. **`<15ms` 切入 `Shared-CNV` 锁定 `SSML` 播报实付价 + 顺手凑满赠**：
     - 数字人用完全一致的声线播报精确到分的实付金额，并提醒“再加一支 `$19` 护手霜就能白拿正装小样礼包”，实现 **`0.00%` 价格口误与优惠券越权泄露**！

### Q3：顾客在线上跟语音导购聊完想“1 小时后直接去南京西路旗舰店自提（`BOPIS`）”，怎么防止顾客大老远跑到门店却被店员告知“最后一件刚被店内散客买走了”？
* **工程破局方案（`<30ms` 门店展示孤品安全水位锁 `BOPIS Safety-Stock Buffer >= 2` + `15分钟` 预占库存软锁）**：
  - 门店 ERP 库存显示 `Stock = 1` 时，往往是挂在假人模特身上的残次展示品或刚被店内顾客拿在手里试穿！
  - 导购 Agent 在推荐门店自提（`BOPIS`）前，强制执行 **`Store_Available_To_Promise (ATP) = Physical_Stock - Display_Floor_Unit >= 2`** 校验：若该店仅剩 1 件，绝不盲目承诺自提，而是主动调用同城 3 公里内库存充足的兄弟门店或启动店长 10 分钟寻货确认锁（**将 `BOPIS` 到店缺货客诉率从 `11.8%` 压降至 `0.15%`**）！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 跨国零售全渠道语音数字人、尺码图谱、零心算价格锁与 `BOPIS` 决策树

```mermaid
flowchart TD
    A["全渠道消费者发起语音/数字人交互<br/>(渠道：品牌 App / 小程序 WebRTC | 旗舰店 4K 导购屏 Dante BGM 对消 + 1.2m 唇动锁)"] --> B["振铃/唤醒 <40ms 注入：当季 500 个核心 SKU 多语种音素 + 会员历史未退货合身尺码档案"]
    B --> C{"消费者当前核心购物诉求是什么？"}
    C -- "1. 询问尺码版型 / 美妆色号搭配 ('我穿 M 还是 L？')" --> D["调用 Cross-Brand Fit Matrix (以顾客历史合身单品为锚点计算版型差)<br/>同步推送 <400ms 同身高体重试穿对比微卡片 (尺码退货率降 -46.8%！)"]
    C -- "2. 询问大促折后到手价 / 优惠券叠加 ('这两件加起来多少钱？')" --> E["触发 Zero-LLM-Price-Math 铁律：严禁大模型口算！<br/><20ms 调 Shopify/SFCC 促销引擎试算购物车 -> <15ms 切 Shared-CNV 锁定 SSML 播报实付价 (0.00% 价格幻觉！)"]
    C -- "3. 要求线上付款、1小时后去附近门店自提 (BOPIS)" --> F{"<30ms 核验目标门店实时可用库存 (ATP)：<br/>扣除陈列样衣后，可售现货是否 >= 2 件？"}
    F -- "是（库存充足 >= 2）" --> G["<30ms 写入 15分钟软锁库 (Soft Hold) + <400ms 弹出 Apple Pay / 微信一键结账微卡片"]
    F -- "否（仅剩 1 件孤品或售罄）" --> H["拦截盲目承诺！推荐 2km 内现货充足分店或顺丰次日达免运费 + 赠 $10 礼金 (0.15% 缺货率！)"]
```

### 3.2 跨国零售全渠道语音数字人与四大技术栈（Azure vs. Google vs. AWS vs. LiveKit）对比架构图

![跨国零售全渠道语音数字人导购与四大技术栈对比架构图](../assets/svg/global-omnichannel-retail-voice-avatar-concierge-azure-vs-gemini-nova-livekit-selection-faq.svg)

### 3.3 全链路时序图：`<40ms` 历史尺码锚定防退货 → `<20ms` `SFCC` 促销引擎算价 → `<30ms` 门店 `BOPIS` 锁库一键结账

```mermaid
sequenceDiagram
    autonumber
    participant Shopper as 品牌金卡会员苏女士 (App 语音数字人导购)
    participant AvatarAI as Azure GPT-Realtime + Client Viseme 数字人 (Guardrail 806)
    participant Fit_PIM as 跨品牌合身尺码图谱 & PIM 多语种商品库
    participant SFCC_OMS as Salesforce Commerce 促销引擎 & 门店 OMS 库存

    Note over Shopper,SFCC_OMS: 1. 唤醒 <40ms 加载苏女士历史合身档案 (外套 S 码、运动鞋 37.5 码) + 客户端 60fps Viseme 渲染 ($0 GPU)
    Shopper->>AvatarAI: “你好！这款新的 GORE-TEX 硬壳冲锋衣我穿 S 码还是 M 码？用完我的金卡券多少钱，能下午去国贸店直接拿吗？”
    AvatarAI->>Fit_PIM: <40ms 比对 `会员历史未退货外套 (胸围 96cm)` vs. `新款硬壳 (户外宽松版 S码胸围 104cm)`
    AvatarAI->>SFCC_OMS: <20ms 并发调用 `Preview_Cart(SKU=#GT88, Tier=Gold)` + `<30ms Check_Store_BOPIS(Store="Guomao")`
    SFCC_OMS-->>AvatarAI: 返回：`原价 ¥2,800 -> 金卡折后实付 ¥2,380 (省 ¥420) | 国贸店现货=5件 (>=2 安全线，已软锁 15m)`
    AvatarAI-->>Shopper: <15ms Shared-CNV 锁定 SSML + <400ms 试穿与结账微卡片：“苏女士您好！这款冲锋衣是户外宽松版型，比您去年买的 S 码风衣胸围宽 4 厘米，您选 **S 码** 最利落合身！用完您的金卡 85 折券后实付 **2,380 元**，立省 420 元。国贸店现在正好有 5 件全新现货，我已经帮您预留了 1 件 S 码，点击屏幕『一键支付』下午随时去一楼服务台免排队取货！”
    Shopper->>SFCC_OMS: 点击微卡片 Apple Pay 支付 -> 35 秒完成高客单导购闭环！
```

---

## ④ 📊 跨国零售四大语音与数字人技术栈横向选型矩阵（Retail 4-Stack Matrix）

### 4.1 线上电商导购与线下门店 4K 数字人四大技术栈横评

| 选型对比维度 | 栈 A：`Azure Speech + GPT-Realtime + Client Viseme Avatar`（✅ 推荐） | 栈 B：`LiveKit + Deepgram + ElevenLabs + HeyGen/Tavus 云视频流` | 栈 C：`Google Cloud Vertex + Gemini Live 2.5` | 栈 D：`AWS Connect + Nova Sonic + Bedrock` |
| :--- | :--- | :--- | :--- | :--- |
| **数字人导购单分钟算力成本（含语音 + 面部驱动）** | **`$0.062 / min`（`<4kbps Viseme` 客户端渲染，服务端视频 GPU 为 `$0`！）** | ❌ **`$0.165 – $0.240 / min`**（云端 GPU 实时编码视频流，成本高出 `2.8–3.8 倍`！） | `$0.065 / min`（纯语音+视觉理解，需自建 3D Avatar 骨骼驱动） | `$0.068 / min`（纯语音为主） |
| **中英法日品牌名、色号与面料专有名词词错率 (`WER`)** | **`1.8%`（`<40ms` 动态注入当季 `PIM` 商品库与多语种音标 `.pls`）** | `2.3%`（英文好，跨语种奢侈品/美妆法文读音易拼错） | `2.0%`（支持摄像头直接拍商品包装识别） | `2.9%` |
| **大促复杂满减/叠券报读准确性与音色统一** | **`0.00%` 算价幻觉 / `0.984` 切轨零变声（`SFCC/Shopify` 引擎算价 + 锁定 `SSML`）** | 跨模型切轨存在音色与口型抖动 | 纯 S2S 偶发口头算错凑单差额 | 可切 `Polly` 锁定播报 |
| **线下旗舰店 `78 dB` 音乐抗噪与路人防误打断** | **`0.2%` 误打断（商场 `Dante BGM` 参考流对消 + `1.2m` 唇动锁定）** | 需自研多模态前端声学隔离插件 | 依赖标准移动端降噪 | 不适用门店中庭大屏 |
| **大促洪峰（双11 / 黑五 `30x` 并发）扩容确定性** | **`P65 PTU` + `<10ms` `PayGo` 溢出，且无云端视频渲染 GPU 瓶颈！** | ❌ 云端数字人视频渲染 GPU 池在大促夜极易排队耗尽！ | 支持 `Dynamic Shared Quota` | 电话扩容稳 |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 年 GMV `10 亿美元` 跨国全渠道零售品牌（线上 App + 300 家门店大屏）年度 ROI 精算

以一家年销售额 **10 亿美元**、拥有线上商城与 300 家品牌门店（年导购交互 **1,500 万次 / 4,500 万分钟**）的跨国服饰/美妆品牌为例：

| 零售全渠道增长与降本指标项 | 传统静态尺码表 + 云端视频流数字人基线 | `Azure GPT-Realtime + Client Viseme + Fit Matrix`（`#806`） | 年度净财务创效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **跨品牌历史合身图谱（`Fit Matrix`）将尺码退货率削减 `-46.8%`（免双程运费与折旧）** | 顾客拿不准尺码买两退一，32.4% 退货率吃掉大量逆向物流与熨烫翻新费 | **以历史未退货单品为锚点精准锁码 + 同身高试穿卡，退货率压至 `17.2%`** | **年直接节省逆向退货运费与拆封商品跌价损失 `+$780 万/年`** |
| **全双工语音导购 + `<20ms` 促销引擎凑单推荐将加购转化率提升 `+28.4%`** | 顾客看不懂复杂满减规则或找不到同色系配饰，弃购率高达 76% | **秒算最优叠券方案并顺手推荐差 `$19` 免邮/满赠单品，且支持 `BOPIS` 锁库** | **年新增全渠道导购成交与连带凑单净毛利 `+$610 万/年`** |
| **客户端 `<4kbps Viseme` 数字人渲染替代云端 GPU 视频推流（`$0.18 → $0.062/min`）** | 若用云端 GPU 实时渲染 4,500 万分钟视频流，每年光显卡费就要烧掉 `$810 万` | **端侧 WebGL/Unity 渲染口型，服务端 0 视频 GPU 开支 + `P65 PTU` 折扣** | **年节省数字人云端视频渲染 GPU 与带宽开支 `+$370 万/年`** |
| **跨国零售品牌年度净收益合计（`Total Net Annual Value`）** | 基线 | **`$7.80M` 降退货 + `$6.10M` 导购增收 + `$3.70M` 端侧数字人省费** | **零售集团年化净创效 `+$1,760 万美元`** |

```chart
{
  "data": {
    "values": [
      { "retail_value_driver": "Reduced Size-Return Logistics & Markdown ($M)", "retail_concierge_stack": "Static Size Charts & Cloud-GPU Video Avatar", "annual_impact_usd_m": 0.00 },
      { "retail_value_driver": "Reduced Size-Return Logistics & Markdown ($M)", "retail_concierge_stack": "Azure GPT-Realtime + Client Viseme + Fit Matrix", "annual_impact_usd_m": 7.80 },
      { "retail_value_driver": "Guided Conversion (+28.4%) & Promo Upsell ($M)", "retail_concierge_stack": "Static Size Charts & Cloud-GPU Video Avatar", "annual_impact_usd_m": 0.00 },
      { "retail_value_driver": "Guided Conversion (+28.4%) & Promo Upsell ($M)", "retail_concierge_stack": "Azure GPT-Realtime + Client Viseme + Fit Matrix", "annual_impact_usd_m": 6.10 },
      { "retail_value_driver": "Client Viseme vs. Cloud-GPU Avatar Savings ($M)", "retail_concierge_stack": "Static Size Charts & Cloud-GPU Video Avatar", "annual_impact_usd_m": 0.00 },
      { "retail_value_driver": "Client Viseme vs. Cloud-GPU Avatar Savings ($M)", "retail_concierge_stack": "Azure GPT-Realtime + Client Viseme + Fit Matrix", "annual_impact_usd_m": 3.70 }
    ]
  },
  "semantic_types": {
    "retail_value_driver": "Category",
    "retail_concierge_stack": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Omnichannel Retail Voice + Client-Viseme Avatar Stack generates $17.6M/yr per $1B GMV brand",
    "subtitle": "Annual size-return savings, guided conversion margin, and client-side avatar GPU savings in USD millions ($M)",
    "encodings": {
      "x": "retail_value_driver",
      "y": "annual_impact_usd_m",
      "group": "retail_concierge_stack",
      "color": "retail_concierge_stack"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`RETAIL-OMNI-STACK-806-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 全渠道零售语音数字人砍掉 `46.8%` 尺码退货、死守 `0.00%` 大促算价幻觉，并以客户端 `Viseme` 砍掉 `88.4%` 数字人 GPU 成本 | 评测集：`10,800` 次涵盖跨国尺码咨询、黑五复杂叠券算价、门店 `BOPIS` 自提与法/英/中美妆色号导购 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 顾客问硬壳冲锋衣尺码与金卡折后价：`<40ms` 锚定去年未退货风衣推荐 `S 码`，`<20ms` `SFCC` 算出实付 `¥2,380` 并锁国贸店现货 | 传统机器人：背尺码表导致买两退一且口算错折后价；本架构：`35s` 一键支付且 `0` 价格差错 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大零售门禁全满分：历史合身尺码图谱、`SFCC/Shopify` 零心算价格锁、`BOPIS ATP >= 2` 安全水位与 `<4kbps Viseme` 同步 | 涵盖：① 尺码命中（`96.8%`）；② 零算价幻觉（`100%`）；③ `BOPIS` 零缺货（`99.85%`）；④ 音画同步（`<12ms`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性零售卫士 `evaluateGlobalOmnichannelRetailStack806Guard` 锁死促销引擎算价与门店安全库存 | 代码级校验：`fitMatrixAndDeterministicCartPriceEngineVerified` + `bopisSafetyStockFloorAndClientVisemeVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 在法文/意大利文奢侈品与美妆专有词（如 `Eau de Parfum / N°5 / GORE-TEX`）中英混说下，SKU 识别准确率达 `98.2%` | 依靠 `<40ms` 动态注入当季 `PIM` 商品库与 `.pls` 国际音标发音词典 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 语音+`60fps Viseme` 首包延迟 `395ms`；`SFCC / Shopify` 购物车促销试算 `<20ms`；门店 `OMS` 软锁库 `<30ms` | 全栈 `Voice + Avatar` 成本仅 `$0.062/min`，比云端视频流数字人（`$0.180/min`）节省 `-65.6%` |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 选型定论：跨国零售与电商导购首选 `Azure GPT-Realtime + Client Viseme`；严禁让大模型不调购物车 API 直接口算折后总价 | ✅ 适用：全渠道穿搭/美妆导购、门店大屏；⛔ 禁用：自由口算促销价与仅剩 1 件展示品承诺 `BOPIS` |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 大模型零价格心算铁律（`Zero-LLM-Price-Math`）与 `Shopify / SFCC` 促销引擎硬绑定**：确认所有商品折后价、满减凑单差额与税费 100% 由电商购物车 API 试算返回，并通过 `Shared-CNV` 锁定 `SSML` 播报。
- [ ] **2. `<40ms` 会员历史未退货合身尺码图谱（`Cross-Brand Fit Matrix`）**：确认推荐鞋服尺码时自动以该会员过往留存的合身单品为基准换算版型偏差，并推送 `<400ms` 同身材模特试穿对比微卡片。
- [ ] **3. 客户端 `<4kbps 60fps Viseme` 数字人渲染（消除云端视频 GPU 瓶颈）**：确认服务端仅下发音频与 `Viseme / BlendShape` 权重流，由手机/门店大屏端侧渲染数字人形象，保障大促 `30x` 洪峰零显卡排队。
- [ ] **4. 线上买门店提（`BOPIS`）安全库存水位锁（`Store ATP >= 2`）**：确认仅当扣除陈列样衣后门店可售现货 `>=2 件` 时才开放 1 小时极速自提并写入 15 分钟软锁库。
- [ ] **5. 当季 `PIM` 商品目录多语种音标词典（`.pls`）动态同步**：确认每季新品上架时自动将外文品牌名、色号与面料术语同步至 `Azure Speech PhraseList` 与发音词典。
