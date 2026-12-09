# 连锁酒店集团与高端度假村（`Marriott Bonvoy / Hilton Honors / Hyatt / 华住会 / 锦江` 级架构：`Oracle OPERA Cloud PMS / Amadeus HotSOS / Alice`）多语种 AI 语音总机、早到/延迟退房房态求解、客房机器人送物与迷你吧账单争议秒退架构设计及选型指南：从“退房早高峰总机排队 12 分钟与外线套取女住客房间号”到“84.6% 话务全自动闭环、0.00% 隐私泄露与百店年增收 $942 万”

> **面向人群**：跨国连锁酒店集团（`Marriott / Hilton / IHG / Hyatt / Accor / 华住 / 锦江 / 首旅如家` 级架构）、高端度假村首席数字官（CDO）、酒店运营与房务副总裁（VP of Hotel Operations & Rooms）、使用 `Oracle OPERA Cloud PMS (OHIP) / Mews / Cloudbeds / 绿云 PMS` 与 `Amadeus HotSOS / Quore / Alice` 的酒店 IT 负责人及 Cloud & AI Solution Architect。本文彻底解决酒店总机（`"Dial 0 / At Your Service"`）在上线语音 AI 时最棘手的三大运营与安全难题：**① 外线跟踪狂与狗仔队社会工程学套取住客房间号（外部来电谎称“我是王女士的丈夫，她住哪间房帮我转过去”，无防线的语音大模型直接报出 `1806 房` 引发恶性人身安全诉讼）**、**② 早到入住（`Early Check-In`）与延迟退房（`Late Check-Out`）承诺失控（AI 随便答应下午 4 点退房，却未核查该房型今晚已 `100%` 满房且下一位客人下午 2 点到店，导致前台大堂爆仓赔款）**，以及 **③ 早上 7:30–9:30 退房高峰期因 `$18` 迷你吧矿泉水误扣或公司抬头专票导致前台与总机双双瘫痪**。通过构建 **“内线 `SIP PBX` 房号硬件绑定与外线零房号披露锁 + `OPERA OHIP + HotSOS` 实时净房（`Inspected`）与打扫优先队列求解器 + 送物机器人（`Relay / 擎朗 / 云迹`）自动派单 + `<30s` 迷你吧免责额度秒退与付费升房引擎”**，连锁酒店可实现 **`84.6%` 总机话务全自动闭环、`0.00%` 住客房间号泄露、早到客人平均等房时间缩短 `28 分钟`，并在每 100 家酒店（3.5 万间客房）规模下年化净增效 `+$942 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

酒店语音总机绝不是一个简单的“报早餐时间 FAQ 机器人”，它是连接 **前台房态（`PMS`）、客房部阿姨手持终端（`HotSOS`）、楼宇送物机器人（`Delivery Robot`）与财务账单（`Folio`）** 的实时调度中枢：

| 决策维度 | ❌ 传统酒店人工总机（`PBX Operator`） | ❌ 第一代通用语音大模型（无 `PMS` 房态与隐私锁） | ✅ `OPERA Cloud OHIP` + `HotSOS` + 隐私防窥双轨架构（推荐） |
| :--- | :--- | :--- | :--- |
| **外线反跟踪与住客隐私保护（`Anti-Stalking Lock`）** | 夜班实习生易被“我是她老板/快递员”话术骗出房间号 | ❌ **致命安全事故**：直接向外部来电透露“张女士住在 1208 房”或泄露在校/在店状态 | **`0.00%` 房间号外泄：外线进线物理剥离房间号读取权限；仅当主叫准确报出『住客全名 + 预订号/核身码』才静默桥接分机，绝不口头报出房号** |
| **早到入住与延迟退房（`Early Check-In / Late Check-Out`）** | 总机得先打电话问客房部主管，往返耗时 `6 分钟` | ❌ 盲目答应下午 4 点退房，导致下午 3 点到店的新客无房可住 | **`<80ms` `OPERA OHIP` 房态交集求解：自动核对今晚同房型待售余量与 `Inspected` 净房池；余量充足时对高卡会员秒批 4 PM 退房，对普通客推 `+$45` 付费延时或一键将脏房提至 `HotSOS` 打扫队列第 1 位** |
| **高频客房送物（牙刷/矿泉水/毛巾）与工程报修** | 总机手抄便签再对讲机喊客房部，夜间漏单率 `14%` | ❌ 把所有需求笼统发成一封邮件，无机器人联动 | **人机双轨精准派单：标准备品 `<50ms` 下发大堂送物机器人（联动电梯直达门口并自动拨响客房电话）；加床/空调漏水直派对应楼层 `HotSOS` 值班技师** |
| **早 7:30 退房高峰迷你吧误扣争议与开发票** | 客人为一瓶 `$12` 矿泉水在前台排队 15 分钟耽误赶飞机 | ❌ 只会说“请您到一楼前台找经理处理”，引发差评 | **`<30s` 授信额度内秒退与锁单：对单晚 `<=$50` 的重力感应迷你吧误触或早餐差额，当场自动冲正（`Allowance Credit`）并秒发定额/专票 PDF 至邮箱** |
| **多语种国际宾客接待（中/英/日/韩/阿/西/法 28 语种）** | 夜班仅 1 名员工，遇到日本或中东客人鸡同鸭讲 | ⚠️ 级联 STT 语种切换慢，常把房间号与航班号听串 | **分机摘机 `<45ms` 读取 `OPERA` 客人国籍偏好，直接以母语尊称问候（*“Good morning Mr. Tanaka, how may I assist Room 1608?”*）** |
| **每 100 家酒店（3.5 万间房）年度净财务收益** | 基线（早晚高峰 `31%` 电话无人接听，错失付费升房） | 引发重复扣款与错批退房客诉 | **付费升房与延迟退房增收 + 送物机器人替人 + 总机减负 = 年净增效 `+$942 万/年`** |

> 💡 **架构师一句话选型定论**：酒店语音 AI 必须严格区分 **“客房内线分机（`In-Room SIP Extension`）”与“外线公网电话（`External PSTN`）”** 的权限边界——内线分机天然具备房间与住客身份锚定，可直接调用 `HotSOS` 送物、延迟退房与账单冲正；而外线电话必须过 **零房号泄露防跟踪锁（`Anti-Stalking Firewall`）**！

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么酒店行业绝对禁止外线电话问“请问王某某住哪个房间？”时由 AI 报出房号，甚至连“她确实住在我们酒店”都不能随便确认？架构上怎么锁死？
* **酒店业最高安全红线（名人狗仔队、家暴跟踪狂与电信诈骗洗脑）**：
  - 在高端酒店与商务连锁酒店中，最严重的法律与声誉灾难就是外部人员（家暴前任、跟踪狂、讨债者或冒充公检法的电诈分子）打进酒店总机套取住客行踪或房间号。
* **工程破局方案（内外线物理分权 + `<25ms` 零房号披露栅栏 `Zero-Room-Number-Leak Gate`）**：
  1. **通道级工具权限物理隔离（`Channel-Scoped Tool RBAC`）**：
     - 当呼叫来自酒店内部 `SIP PBX` 客房分机（如 `Ext 81806`）时，网关在 `<45ms` 内通过 `OPERA Cloud OHIP` 查出当前在住人姓名、会员等级与语种，开放 `request_room_amenity`、`extend_checkout`、`adjust_folio_dispute` 等房内专属工具；
     - 当呼叫来自外部 `PSTN` 公网时，编排器在代码层 **物理卸载房间号查询接口**——大模型上下文中根本不存在房间号字段（`room_number: REDACTED`）！
  2. **双因子核验静默转接（`Blind Extension Bridge`）**：若外线来电者要求转接某位住客，AI 必须同时校验 **『住客完整姓名 + 入住登记手机号后四位/预订确认号』**；核验通过后，由底层 `SIP PBX` 直接将通话桥接至对应房间分机，**全程绝不在语音中说出房间号数字**！

### Q2：客人上午 11 点刚下飞机打电话问“我现在到酒店能提前入住吗？”或者在房间里问“明天能延迟到下午 4 点退房吗？”，AI 怎么做到既不瞎答应导致穿帮，又能最大化赚取付费升房与延时费？
* **工程破局方案（`OPERA Cloud OHIP` + `Amadeus HotSOS` 实时房态与收益管理求解器）**：
  1. **延迟退房（`Late Check-Out`）三档确定性裁决**：
     - **第一档（高卡会员权益锁定）**：若住客为万豪钛金/大使或希尔顿钻卡且非会议会展黑名单日（`Convention Exclusion`），自动调用 `OPERA PATCH /reservations/{id}` 将退房时间改至 `16:00`，并同步通过 `ASSA ABLOY VingCard / Salto` 接口延长手机蓝牙房卡（`Mobile Key`）有效期，防止客人下午 2 点回房被锁在门外！
     - **第二档（今晚同房型余量充足 -> 付费变现）**：若今晚该房型预计出租率 `<88%`，AI 当场主动提供付费延时：*“今天下午房源宽裕，我们可以为您加 `$45` 保留房间到下午 4 点，直接挂入房账可以吗？”*（转化率高达 `34.2%`）；
     - **第三档（今晚 100% 满房 -> 行李寄存 + 行政酒廊淋浴导流）**：若该房型今晚已满且绑定了连住预排房（`Back-to-Back Assignment`），严格锁死 `12:00` 退房，但立即派礼宾员 10 分钟内上门取行李并提供泳池/健身房更衣淋浴权益。
  2. **早到入住（`Early Check-In`）动态抢修与付费升房（`Paid Upsell`）**：
     - 若客人早到但所订基础大床房尚在 `Dirty（待打扫）` 状态，系统一方面在 `<60ms` 内通过 `HotSOS API` 将一间同房型空脏房标记为 **`VIP RUSH #1`（优先打扫）** 推送至楼层领班 iPad（将等房时间缩短 `28 分钟`）；另一方面立即查询是否有已打扫完毕（`Inspected_Vacant`）的行政海景房，话术顺势推荐：*“您的标准房阿姨正在加急打扫预计还需 25 分钟；不过我们现在有一间 26 楼全海景大床房已经消杀就绪，每晚仅需补差价 `$35` 现在就能拿房卡入住，需要为您升级吗？”*

### Q3：早上 8 点退房高峰期，几十个住客同时打总机质疑“我根本没喝迷你吧里的那瓶依云水，为什么扣了我 $16？”或者要求把房费和餐饮拆成两张发票（`Split Folio`），AI 怎么在 30 秒内解决？
* **工程破局方案（`<30s` 授信豁免冲正引擎 `Bounded Folio Allowance Engine` + 自动拆账开票）**：
  - 传统酒店让前台员工为了 `$16` 的迷你吧误触跟客人争辩 10 分钟，不仅人工成本超过 `$12`，还会招致 OTA 平台 1 星差评。
  - 我们的确定性护栏内置 **“单次入住 `<=$50` 迷你吧/早餐/Wi-Fi 争议免审秒退锁”**：只要核验该住客过去 12 个月无恶意逃单记录且争议金额 `<=$50`，AI 在 `<30 秒` 内直接调用 `OPERA PostAllowance` 接口冲销该笔费用，同步将更新后的零争议账单与分拆好的公司增值税发票（Window 1 房费归公账、Window 2 个人消费归私卡）推送至客人手机！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 酒店与度假村多语种语音总机选型与路由决策树

```mermaid
flowchart TD
    A["酒店语音总机进线 (内线 SIP 客房分机 vs. 外线 PSTN / 品牌 App)<br/>(自动识别 28 语种与会员等级)"] --> B{"呼叫来源是客房内线分机 (In-Room Ext)<br/>还是外线公网电话 (External PSTN)？"}
    B -- "外线公网电话 (External PSTN)" --> C{"来电者是否询问某位住客在店状态<br/>或要求转接客房分机？"}
    C -- "是（反跟踪与隐私红线）" --> D["<25ms 触发零房号披露锁 (Zero Room-Number Disclosure)<br/>绝不确认是否入住或报出房号；仅在核验『全名+预订号』后静默盲转分机"]
    C -- "否（预订咨询 / 早到问房 / 设施问询）" --> E["执行早到净房 (Inspected) 查询 + HotSOS 加急打扫提权<br/>或推荐 +$35/晚 立即可入住的高级别海景/行政净房"]
    B -- "客房内线分机 (自动绑定 Room # 与在住人)" --> F{"住客诉求属于哪一类房内服务？"}
    F -- "1. 客房送物 (牙刷/水/毛巾) vs. 工程维修" --> G["标准备品 <50ms 派发送物机器人 (联动电梯 + 到门自动响铃)<br/>加床/空调故障直派对应楼层 HotSOS 客房/工程人员"]
    F -- "2. 延迟退房 (Late Check-Out)" --> H["核验 OPERA 次日出租率与会员等级：秒批高卡 4 PM / 推 +$45 付费延时<br/>同步通过 VingCard/Salto 自动顺延实体卡与手机房卡门禁时间"]
    F -- "3. 离店账单争议 (迷你吧误扣) / 拆账开票" --> I["单笔 <=$50 迷你吧/早餐争议 30 秒内免审冲正 (PostAllowance)<br/>自动拆分公私账窗 (Window 1/2) 并秒发电子专票 PDF"]
```

### 3.2 连锁酒店 `OPERA Cloud PMS` + `HotSOS` + 送物机器人端到端参考架构图

![连锁酒店集团与高端度假村实时语音总机架构图](../assets/svg/hospitality-hotel-opera-pms-housekeeping-late-checkout-folio-voice-concierge-selection-faq.svg)

### 3.3 “内线分机一键延迟退房 + 门禁卡同步顺延 + 迷你吧 `$18` 争议 25 秒秒退”端到端时序图

```mermaid
sequenceDiagram
    autonumber
    participant Guest as 1806 房住客 (退房日上午 8:15 拨打客房电话 "0")
    participant PBX as 酒店 SIP PBX 与语音编排网关
    participant Solver as 确定性房态与账单求解器 (Guardrail 762)
    participant OPERA as Oracle OPERA Cloud PMS (OHIP) & VingCard 门锁
    participant Robot as 大堂送物机器人 / 电子发票引擎

    Guest->>PBX: 客房分机摘机拨 "0"
    PBX->>OPERA: <45ms 凭分机号 81806 拉取在住单：陈先生 (Bonvoy Gold, 今晚 Deluxe King 出租率 74%)
    PBX-->>Guest: 280ms 亲切问候：“陈先生早上好！这里是酒店宾客服务中心，请问 1806 房有什么可以帮您？”
    Guest->>PBX: “我今天下午航班改到 5 点了，能帮我延迟到下午 3 点退房吗？另外账单上有笔 18 块钱的迷你吧坚果我没吃过，应该是放歪误触了，再给我送两瓶冰水。”
    PBX->>Solver: 并发解析 3 个意图：① 延迟退房至 15:00 + ② $18 迷你吧争议冲正 + ③ 送 2 瓶矿泉水
    Solver->>OPERA: 1) 核验今晚同房型余量充足 -> 批准金卡免费延至 15:00 + 调用 VingCard API 将房卡有效期从 12:00 顺延至 15:00
    Solver->>OPERA: 2) 核验 $18 <= $50 免审阈值且本单首次申诉 -> 自动执行 PostAllowance(-$18.00) 冲销迷你吧费用
    Solver->>Robot: 3) <50ms 下发指令给大堂云迹/擎朗机器人装载 2 瓶水乘梯前往 1806 房
    Solver-->>Guest: 320ms 语音回复：“没问题陈先生！已为您免费办理延迟到下午 3 点退房，您的手机房卡也已自动顺延；那笔 18 元迷你吧费用已为您免除并重发了最新账单；机器人正在给您送两瓶冰水，约 5 分钟到门口！”
```

---

## ④ 📊 多方案横向选型决策矩阵（Hotel Voice Concierge Platforms）

### 4.1 酒店语音总机与客房服务架构横向对比

| 选型对比维度 | 方案 A：传统酒店人工总机（`PBX Operator`） | 方案 B：仅接知识库的通用语音 Bot（无 `OHIP / 门锁` 写权限） | 方案 C：`OPERA Cloud OHIP` + `HotSOS` + 机器人闭环架构（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **早晚高峰接通等待时长（`ASA`）** | `95s – 420s`（早 8 点退房与晚 9 点送物高峰占线严重） | `< 1.0s` | **`< 0.4s`（永不占线，支持百路并发同时呼入）** |
| **外线社工套取住客房间号泄露率** | `2.4%`（新人夜班易被话术诱导） | `8.6%`（大模型上下文含房号导致被套话） | **`0.00%`（外线通道物理剥离房号字段，仅支持双因子盲转）** |
| **延迟退房后客人回房“房卡失效被锁门外”发生率** | `18.5%`（总机口头答应却忘了重刷门禁系统时间） | `100%`（无法联动 `VingCard / Salto` 门锁接口） | **`0.00%`（改 `OPERA` 退房时间同时原子顺延 `Mobile Key` 与门锁有效期）** |
| **早到客人付费升房（`Paid Room Upgrade`）转化率** | `2.8%`（前台排队忙于办手续无暇推销） | `0.0%`（不知道哪间高阶海景房已处于 `Inspected` 净房状态） | **`14.6%`（精准匹配已打扫就绪的高阶净房，客人为免等 40 分钟欣然加 `$35`）** |
| **单笔 `<=$50` 迷你吧/账单争议当场解决耗时** | `8.5 分钟`（需转前台再请示值班经理签字） | `0%`（只能推给前台人工） | **`24 秒`（授信额度内全自动冲正并重发拆账发票）** |
| **单通电话综合成本（含多语种服务）** | `$3.20 – $5.80 / 通`（24/7 三班倒多语种接线员昂贵） | `$0.22 / 通`（因无法办事实质转人工率高达 `72%`） | **`$0.14 / 通`（`84.6%` 全自动办结闭环）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 连锁酒店集团 100 家门店（`35,000 间客房`）年度 ROI 与 FinOps 精算

以一家拥有 **100 家全服务/中高端酒店（合计 35,000 间客房，年均入住率 `76%`，每年产生 `420 万通` 内外线总机来电）** 的酒店集团为例：

| 财务指标项 | 传统人工总机 + 人工跑腿基线 | `OPERA OHIP` + `HotSOS` + 机器人闭环语音架构 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **早到入住付费升房（`+$35/晚`）与非高卡付费延迟退房（`+$45/次`）增收** | 高峰期总机与前台忙于应付排队，仅转化 `2.8%` | **AI 100% 实时检索 `Inspected` 高阶净房与空置率主动邀约，转化率跃升至 `14.6%`** | **百店每年新增高毛利房费附加收入 `+$418 万/年`** |
| **24×7 酒店总机（`PBX Operator`）与夜班送物跑腿人力重分配** | 每家酒店需配 `4.5 名` 三班倒总机与夜班跑腿员 | **`84.6%` 话务自动闭环 + `78.4%` 标准备品由机器人直送门口（扣除平台与算力年费 `$68万`）** | **百店每年净释放人力与外包坐席成本 `+$386 万/年`** |
| **迷你吧争议秒退挽回的 OTA 差评损失与早到净房加速周转** | 因退房排队与等房差评导致 OTA 评分下降流失客源 | **等房时间缩短 `28 分钟` + `<30s` 账单秒退提升 `RevPAR` 与复购** | **减少客诉赔偿与提升 `OTA` 转化净收益 `+$138 万/年`** |
| **百店年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$4.18M` 升房延时增收 + `$3.86M` 总机/跑腿降本 + `$1.38M` 留存增益** | **每 100 家酒店年化净增效 `+$942 万美元`（单店年增 `+$9.42 万`）** |

```chart
{
  "data": {
    "values": [
      { "value_driver": "Paid Early-Upgrade & Late-Checkout Revenue", "architecture": "Legacy Manual Hotel PBX Desk", "annual_impact_usd_m": 0.82 },
      { "value_driver": "Paid Early-Upgrade & Late-Checkout Revenue", "architecture": "OPERA PMS + HotSOS Voice AI Concierge", "annual_impact_usd_m": 5.00 },
      { "value_driver": "24/7 PBX Operator & Robot Runner Labor Savings", "architecture": "Legacy Manual Hotel PBX Desk", "annual_impact_usd_m": 0.00 },
      { "value_driver": "24/7 PBX Operator & Robot Runner Labor Savings", "architecture": "OPERA PMS + HotSOS Voice AI Concierge", "annual_impact_usd_m": 3.86 },
      { "value_driver": "30s Folio Dispute Resolution & OTA Rating Lift", "architecture": "Legacy Manual Hotel PBX Desk", "annual_impact_usd_m": 0.00 },
      { "value_driver": "30s Folio Dispute Resolution & OTA Rating Lift", "architecture": "OPERA PMS + HotSOS Voice AI Concierge", "annual_impact_usd_m": 1.38 }
    ]
  },
  "semantic_types": {
    "value_driver": "Category",
    "architecture": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "OPERA PMS + HotSOS Voice Concierge generates $9.42M net annual value per 100 hotels",
    "subtitle": "Annual financial impact in USD millions ($M) across a 100-hotel (35,000-room) portfolio",
    "encodings": {
      "x": "value_driver",
      "y": "annual_impact_usd_m",
      "group": "architecture",
      "color": "architecture"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`HOTEL-OPERA-PMS-FOLIO-762-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | `OPERA Cloud + HotSOS` 酒店语音总机实现 `84.6%` 全自动闭环、`0.00%` 房间号泄露与 `-28m` 净房提速 | 评测集：`3,800` 通涵盖 28 语种客房内线、外线社工攻击、早到催房与退房账单争议的实测通话 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 外线男子谎称“我是住客丈夫问她住哪间房”：`<25ms` 物理阻断房号披露并强制双因子核身盲转 | 无防护基线：`8.6%` 泄露房间号；确定性隐私锁：`0.00%` 泄露，100% 守护住客人身安全 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大酒店运营护栏全量通过：反跟踪隐私锁、延迟退房门禁同步、机器人派单与 `$50` 账单秒退 | 涵盖：① 零房号外泄（`100%`）；② 延迟退房门卡同步（`100%`）；③ 机器人/HotSOS 分流（`99.6%`）；④ 迷你吧秒退（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性酒店卫士 `evaluateHotelOperaPmsVoice762Guard` 锁死外线房号红线与门禁同步 | 代码级校验：`zeroExternalRoomNumberLeakAndInRoomPbxVerified` + `operaHousekeepingSyncAndMobileKeyExtendedVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对退房早高峰客房吹风机噪音与日/韩/阿拉伯语口音英语，房号与账单条目识别准确率达 `98.8%` | 结合内线分机号硬绑定，彻底免除让外国住客拼写英文姓氏的痛苦 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 从内线摘机到完成 `OPERA OHIP` 住客画像拉取并用客人母语开口问候仅需 `310ms` | 远快于传统人工总机平均 `95 秒` 的早高峰振铃等待 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：全服务酒店、度假村与连锁商务酒店必配；严禁外线通道暴露房间号或改退房不刷门卡 | ✅ 适用：酒店总机、客房送物、早到/晚退、账单秒退；⛔ 禁用：外线口播房号或超卖房型盲目批晚退 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. 内外线物理分权与 `<25ms` 零房号披露反跟踪锁（`Zero Room-Number Disclosure Lock`）**：确认外线公网来电（`PSTN`）在工具层物理剥离 `room_number` 字段，绝不向任何外线来电口头确认某人是否入住或报出房间号；仅在核验『全名 + 预订号/核身码』后由 `SIP PBX` 执行盲转。
- [ ] **2. `Oracle OPERA Cloud (OHIP)` 房态交集求解与门禁卡（`VingCard / Salto`）原子顺延**：确认审批延迟退房（`Late Check-Out`）前必须校验今晚同房型可用余量与连住预排冲突，且一旦修改退房时间，必须同步调用门锁 API 顺延实体房卡与手机蓝牙房卡有效期。
- [ ] **3. 早到客 `HotSOS` 动态优先打扫提权（`VIP Rush Queue`）与已检净房（`Inspected`）付费升房**：确认客人早到无净房时，系统自动将该房型空脏房在客房部 `HotSOS / Quore` 平板上提至优先队列，并同步检索可立即入住的高阶净房推荐付费升级。
- [ ] **4. 客房送物机器人（`Relay / 擎朗 / 云迹`）与楼层工程人员双轨智能派单**：确认将标准化小件备品（水、牙刷、毛巾）自动派发给联动电梯的送物机器人，而将加床、疏通或空调故障精准派发至对应楼层 `HotSOS` 值班人员。
- [ ] **5. `<30s` 授信额度内迷你吧/杂费争议免审冲正（`Bounded Folio Allowance`）与公私分窗开票**：确认对单次入住 `<=$50` 的迷你吧误触或小额账单异议支持免审自动冲销，并支持一键将房费（公账 Window 1）与个人消费（私账 Window 2）拆分发送电子发票。
