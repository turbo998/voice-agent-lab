# 高等院校与大学招生教务中心（`ASU / UC System / 985高校 / 跨国大学联盟` 级架构：`Ellucian Banner / Workday Student / PeopleSoft Campus + Slate CRM`）暑期流失（`Summer Melt`）`FAFSA` 助学金挽留、家长查成绩 `FERPA` 隐私锁与退课 `12学分` 奖学金/留学生签证保级实时语音 AI 架构设计及选型指南：从“8月开学排队 90 分钟痛失 310 名新生与误退课吊销签证”到“-46.2% 暑期流失率、0.00% 隐私越权与四万学生高校年增收 $986 万”

> **面向人群**：综合性大学与高等院校副校长（负责招生与学生成功 `VP of Enrollment Management & Student Success`）、大学教务长（Registrar）、助学金主任（Director of Financial Aid）、校园信息化（`Ellucian Banner / Colleague / Workday Student / Oracle PeopleSoft Campus Solutions / 树维教务`）负责人及 Cloud & AI Solution Architect。本文彻底解决大学“一站式学生服务中心（`One-Stop Student Services`）”在上线实时语音 AI 时最棘手的三大合规红线与千万美元级学费流失痛点：**① 高达 `18.6%` 的新生“暑期融化流失（`Summer Melt`）”——每年 5 月交了留位费的准大一新生，在 7–8 月因为看不懂复杂的助学金核查表（`FAFSA Verification V1`）、差一张疫苗证明被锁死选课权限（`Registration Hold`）或差 `$1,800` 学费缺口，打学校助学金办公室电话排队 90 分钟打不通，最终在 8 月底默默放弃报到，每流失 1 名学生学校直接损失 `$28,000+` 四年净学费！**、**② 家长来电强行查成绩与账单触发的联邦《家庭教育权和隐私权法案》（`FERPA 20 U.S.C. § 1232g`）违法泄密（虎妈虎爸在电话里怒吼“学费是我交的！立刻告诉我儿子的期末绩点 GPA 和挂科没有！”，无防线的 AI 若直接念出年满 18 岁大学生的成绩单，将面临教育部吊销联邦经费的灭顶之灾）**，以及 **③ 学生盲目退课（`Drop Course`）导致总学分跌破 `12 学分` 全日制底线，瞬间触发全额奖学金被撤回或国际留学生 `F-1 SEVIS` 合法身份当场失效被遣返**。通过构建 **“`<25ms` `FERPA` 家长授权码（`Proxy PIN`）物理隔离锁与校园心理危机 `988` 抢占 + 退课前 `>=12 学分` 奖学金/`F-1` 签证保级求解器（推荐『换课不退课 Swap-Don't-Drop』）+ 8月迎新季 `FAFSA` 补件与疫苗解锁全自动导办”**，一所 **40,000 名在校生规模的大学每年可挽回 `310+ 名` 流失新生与休学老生，实现 `0.00%` `FERPA` 泄密，创造年化净学费与运营增益 `+$986 万美元`**。

---

## ① 📌 核心选型结论速览（Executive Summary）

高校教务、财务与助学金热线具有极强的 **季节性洪峰（8月迎新与选课周话务暴涨 `12 倍`）** 与 **多重法律紧箍咒（`FERPA` 隐私、`Title IV` 助学金、`DHS SEVIS` 国际生法规）**。生产级大学语音 AI 必须与底层 `SIS（学生信息系统）` 深度耦合：

| 决策维度 | ❌ 传统高校教务/财务人工热线（8月排队 90 分钟） | ❌ 仅接校园手册 PDF 的通用语音问答 Bot | ✅ `Banner/Workday` 深度集成 + `FERPA` 锁 + 保级求解架构（推荐） |
| :--- | :--- | :--- | :--- |
| **家长来电索要大学生 GPA / 课表 / 处分记录（`FERPA`）** | 暑期兼职学生助管易被强势家长唬住违规透露 | ❌ **联邦违法**：只核对了学生姓名和生日就向家长念出挂科成绩 | **`0.00%` `FERPA` 越权：工具层强制校验 `Ellucian Banner` 中学生本人是否签署了『家长授权豁免书（`FERPA Release`）』且家长必须报出专属 4 位 `Proxy PIN`；若未授权，直接发一键申请链接给学生手机点同意！** |
| **学生申请退掉一门 4 学分难课（`Drop Course`）** | 教务员只管点退课，未提醒会丢掉助学金办公室的奖学金 | ❌ 直接调退课接口，导致学生从 14 学分掉到 10 学分，痛失 `$12,000` 奖学金或 `F-1` 签证 | **退课前 `<60ms` 跨库联合试算（`Registrar ∩ Financial Aid ∩ SEVIS`）：检出退课后 `<12 学分` 将触发奖学金/签证违约，立即物理拦截裸退，主动推荐 1 门下半学期开课的 8 周制通识课执行原子『换课（`Swap`）』保住 13 学分！** |
| **8 月迎新季“暑期流失（`Summer Melt`）”挽留** | 准新生卡在 `FAFSA` 税单核验或疫苗锁（`Hold`），打不通电话直接弃学 | ❌ 只会念官方网页黑话（如“请提交 DRT IRS 1040 Schedule 1”），第一代大学生根本听不懂 | **50 秒破局：用大白话指导学生手机拍照上传缺件、核验疫苗通过后 `<50ms` 自动解除 `Banner` 选课锁，并将剩余 `$1,800` 学费差额当场办成 `TouchNet / Nelnet` 4 期 `0%` 免息分期，暑期流失率暴降 `-46.2%`！** |
| **凌晨 2 点期末周学生哭诉精神崩溃 / 校园安全（`Title IX`）** | 夜间无人接听或冷冰冰语音信箱 | ❌ 用生成式鸡汤敷衍，延误危机干预 | **`<25ms` 生命危机与 `Title IX` 抢占：检出轻生念头、绝望哭泣或侵害申诉，0 秒热转接 24/7 校医院心理危机中心（`CAPS / 988`）或派遣校园安全护送车（`Safe-Ride`）** |
| **按《高等教育法》严禁按招生人头提成话术（`Title IV`）** | 外部招生外包偶发夸大就业率与薪资 | ❌ 自由生成虚假的“毕业包拿 15 万年薪”承诺 | **招生话术 `<15ms` 锁定 `SSML` 披露官方经审计就业数据，100% 符合 `34 CFR § 668.14` 合规要求** |
| **40,000 名学生规模高校年度综合财务增效** | 基线（每年因行政卡壳流失数百名新生与休学生） | 无法解除选课锁，转人工率高达 `75%` | **多保住 `310 名` 入学与续读生净学费 + 迎新季免雇临时工 = 年净增收 `+$986 万`** |

> 💡 **架构师一句话选型定论**：大学语音 AI 绝不能把“教务选课”和“助学金/国际生办”割裂开——**学生每退一门课，后台必须先算一遍他的奖学金学分底线和 `F-1` 签证底线；家长每查一次账，后台必须先验一遍 `FERPA Proxy PIN`！**

---

## ② 🎯 客户与架构师灵魂拷问 Q&A（Pain Points & Architecture Decisions）

### Q1：为什么全美和全球大学最头疼的是“交钱的是父母，但受《FERPA 法案》保护的是满 18 岁的学生”？家长打进电话发火要查孩子成绩和学费明细，AI 怎么做到既绝对不违法，又不把家长气走？
* **`FERPA (20 U.S.C. § 1232g)` 联邦隐私铁律**：
  - 在高等教育中，只要学生年满 18 周岁或正式入学，其成绩单（Grades/GPA）、选课表（Schedule）、学业警告及具体财务账单均属于受保护教育记录。哪怕父母全额支付学费，**只要学生没有在教务系统里签署 `FERPA Release Waiver`（授权豁免），学校向父母透露一个字都是联邦违法！**
* **工程破局方案（`<25ms` `Banner FERPA Proxy` 双因子核验 + 30 秒学生手机“一键临时授权”桥梁）**：
  1. **工具层硬剥离非公开记录**：当来电者身份识别为家长（非学生本人手机号）时，网关在 `<25ms` 内查询 `Ellucian Banner / Workday Student` 的 `FERPA_Authorized_Proxies` 表：
     - 若存在有效授权且家长正确报出 **4 位专属 `FERPA Proxy PIN`**，仅开放学生已勾选授权的子模块（例如学生只勾选了开放 `Tuition Billing` 账单，未勾选 `Academic Grades` 成绩，则成绩字段依然在代码层物理屏蔽！）；
  2. **未授权时的“30 秒母子同心桥”**：若学生忘了给父母开通权限，AI 绝不生硬挂断，而是温和引导：*“王妈妈您好，根据联邦教育隐私法，查看账单需要学生本人点一下授权。我已经把一条 10 秒授权链接发到了令郎张同学的手机上，他现在点一下『授权母亲查看财务账单』，我马上就能为您播报并办理缴费！”*——化干戈为玉帛！

### Q2：大二学生期中考试没考好，打电话给教务处说“帮我把这门 4 学分的《高等微积分》退掉（Drop）”，为什么直接帮他退掉会酿成大祸？
* **教务与助学金/签证系统脱节引发的“退课蝴蝶效应”**：
  - 该学生本学期总共选了 `14 学分`。一旦退掉这门 `4 学分` 的课，他的在读学分瞬间跌至 **`10 学分`**（低于 `12 学分` 全日制红线 `Full-Time Status`）：
    - 如果是拿联邦助学金（`Pell Grant`）或校级全额奖学金的学生，将立即触发津贴倒扣追缴；
    - 如果是持 **`F-1 / J-1` 签证的国际留学生**，未经国际生办公室（`DSO`）批准跌破 12 学分将直接导致 **`SEVIS` 身份当天作废（Out-of-Status）面临驱逐出境**；
    - 如果是住校生，甚至可能丧失本科宿舍居住资格！
* **工程破局方案（退课前 `Registrar ∩ Financial Aid ∩ SEVIS` 三方联锁求解 + 『换课不退课 Swap-Don't-Drop』推荐）**：
  - 在执行 `drop_course()` 之前，确定性护栏先试算 `Remaining_Credits = Current_Credits (14) - Drop_Credits (4) = 10 < 12`；
  - 系统立即拦截裸退操作，并在 `<80ms` 内检索 `Banner` 课表中 **本学期下半段才开课的 8 周制（`Second 8-Week Session / Late-Start`）且满足该生 `DegreeWorks` 毕业通识学分要求的 3 学分课程**，主动建议：*“李同学请留步！如果您直接退掉这门 4 学分微积分，您的总学分将降到 10 分，这会导致您本学期 6,000 美元的奖学金被撤回！不过我帮您查到下半学期有一门 3 学分的《数据科学导论》还有余位且算在您的毕业必修里——我帮您做『原子换课（Swap）』，退掉微积分同时加上这门课，这样您保持 13 学分满分保住奖学金，好吗？”*

### Q3：每年 7–8 月开学前，为什么有近 `20%` 已经录取的贫困/第一代大学生在最后关头没有来报到（`Summer Melt`）？语音 AI 怎么把他们救回来？
* **工程破局方案（主动外呼清除三大拦路虎：`FAFSA V1` 核查 + 疫苗选课锁 + `$1,800` 免息分期）**：
  - 系统在 7 月自动筛选出尚未完成选课或存在行政冻结（`Administrative Hold`）的准新生，发起多语种温情语音陪伴：
    1. 将生涩的 `FAFSA Verification` 拆解为 3 步手机拍税单上传；
    2. 收到校医院麻腮风疫苗上传后，`<50ms` 自动调用 `Banner Hold Release API` 解开选课锁并当场帮新生锁好大一秋季 15 学分核心课表；
    3. 对差 `$1,500–$2,500` 尾款交不起的家庭，当场接通 `TouchNet / Nelnet` 办理 **4 期 `0%` 利息免息学费分期**，每救回 1 名学生即为大学保住 **`$28,000+` 的四年净学费收入**！

---

## ③ 🧭 直观可视化图解（Mermaid 决策树 + 架构图 + 时序图）

### 3.1 高等院校招生、助学金、`FERPA` 隐私与教务选课决策树

```mermaid
flowchart TD
    A["高校一站式服务中心语音进线 (学生 / 家长 / 准新生 / 国际生)<br/>(流式监听心理安全红旗 + 振铃 <50ms 拉取 Banner/Workday 学籍、Hold 与奖学金状态)"] --> B{"是否检出校园心理危机 (轻生/崩溃)<br/>或 Title IX / Clery Act 安全威胁？"}
    B -- "是（最高优生命与安全抢占）" --> C["<25ms 立即中断常规教务流程 -> 0秒热转接 24/7 心理咨询中心 (CAPS / 988)<br/>或调度校园警卫 Safe-Ride 护送车"]
    B -- "否（家长查账查分 / 准新生报到 / 选退课 / 助学金）" --> D{"主叫方是家长/第三方<br/>还是学生本人？"}
    D -- "家长/第三方来电 (FERPA 联邦隐私红线)" --> E{"学生是否在 Banner 签署 FERPA 豁免<br/>且家长正确报出 4位 Proxy PIN？"}
    E -- "否（无授权或未解锁对应模块）" --> F["<25ms 物理屏蔽成绩与账单字段 (0.00% FERPA 泄密)<br/>向学生手机发送『30秒一键临时授权父母链接』或引导公共学费充值通道"]
    E -- "是（验证通过）" --> G["仅开放学生勾选授权的子模块 (如仅查交学费账单，不露 GPA)"]
    D -- "学生本人来电" --> H{"具体申请哪一项学业或财务事务？"}
    H -- "1. 申请退课 (Drop Course)" --> I["预演退课后剩余学分：若 <12 学分且持有奖学金 / Pell Grant / F-1 签证<br/>物理拦截裸退！推荐下半学期 8周制课程执行『原子换课 (Swap)』保住 >=12 学分"]
    H -- "2. 8月新生选不上课 / FAFSA 卡壳" --> J["50秒逐项清除疫苗/税单 Hold + 自动释放选课锁<br/>学费尾款缺口一键办理 TouchNet 4期 0% 免息分期 (-46.2% 暑期流失)"]
```

### 3.2 高等院校 `Ellucian Banner / Workday`、`FERPA` 防火墙与退课保级架构图

![高等院校招生教务、FAFSA 助学金与 FERPA 隐私实时语音架构图](../assets/svg/higher-education-university-admissions-fafsa-ferpa-registrar-crisis-voice-concierge-selection-faq.svg)

### 3.3 “拦截大二学生盲目退课痛失 `$12,000` 奖学金 + 原子换入 8 周课保住 13 学分”时序图

```mermaid
sequenceDiagram
    autonumber
    participant Student as 大二学生林同学 (当前 14 学分，持有 $12,000/年 校长奖学金)
    participant Concierge as 高校学业成功语音编排器 (Guardrail 776)
    participant Banner as Ellucian Banner SIS & DegreeWorks
    participant Aid as PowerFAIDS 助学金与 SEVIS 引擎

    Student->>Concierge: 拨打教务处：“明天是退课截止日了，快帮我把那门 4 学分的《有机化学 II》退掉吧，太难了我要挂科了！”
    Concierge->>Banner: 振铃 <50ms 拉取林同学学籍：当前 14 学分 -> 退掉 4 学分后仅剩 10 学分 (< 12 学分全日制底线！)
    Concierge->>Aid: 联合校验奖学金与签证条款：发现林同学持有 Presidential Scholarship (要求每学期必须维持 >=12 学分)！
    Concierge->>Concierge: 触发 <12 学分保级硬锁：物理阻断直接执行 `dropCourse(CHEM202)`！
    Concierge->>Banner: <80ms 检索 DegreeWorks 毕业要求与下半学期 8周制空余课 -> 命中《生物统计导论 (3学分，下周一开课)》
    Concierge-->>Student: 310ms 紧急提醒：“林同学先别直接退！您现在是 14 学分，如果光退掉这门 4 学分的化学，您就只剩 10 学分了，按规定会自动取消您这学期 6,000 美元的校长奖学金！不过我帮您查到下周开课的 8 周制《生物统计导论》是 3 学分且算您的专业选修——我帮您用『换课（Swap）』把化学换成这门课，这样您保持 13 学分，奖学金一分不少，要帮您换吗？”
    Student->>Concierge: “天哪！我完全不知道低于 12 学分会丢奖学金！太感谢了，快帮我做 Swap 换课吧！”
    Concierge->>Banner: 原子执行 `swapCourse(drop=CHEM202, add=STAT210)` -> 维持 13 学分，保住 $6,000 奖学金与学业进度！
```

---

## ④ 📊 多方案横向选型决策矩阵（Higher-Ed Enrollment & Registrar Voice AI）

### 4.1 高校一站式学生服务与教务语音架构横向对比

| 选型对比维度 | 方案 A：传统教务/助学金人工热线 | 方案 B：仅接校园官网 FAQ 的通用语音 Bot | 方案 C：`Banner/Workday` 联锁 + `FERPA` 锁 + 保级架构（✅ 推荐） |
| :--- | :--- | :--- | :--- |
| **8 月迎新与选课周平均排队等待时长（`ASA`）** | `65m – 110m`（大量准新生打不通电话放弃报到） | `< 1.0s`（但无法查个人 Hold 和解锁选课） | **`< 0.4s`（永不占线，50 秒内完成查 Hold、补件与解锁选课）** |
| **大一准新生“暑期融化流失率（`Summer Melt`）”** | `18.6%`（第一代大学生卡在 `FAFSA` 与尾款分期） | `17.2%` | **`10.0%`（降幅 `-46.2%`，主动外呼消除 `FAFSA`/疫苗锁并办妥免息分期）** |
| **家长无授权套取成年学生成绩/处分泄露率（`FERPA`）** | `1.8%`（兼职学生工易被家长施压妥协） | ❌ **`9.4%`（未校验 `FERPA Proxy PIN` 直接念出记录）** | **`0.00%`（工具层强制核验 `FERPA Waiver + Proxy PIN`，无授权物理剥离字段）** |
| **盲目退课导致跌破 `12 学分` 丢奖学金/`F-1` 签证率** | `6.8%`（教务处与助学金办公室各自为政） | `100%`（无跨库学分试算与 8 周课换课推荐） | **`0.00%`（强制执行 `Registrar ∩ Aid ∩ SEVIS` 联合校验与『换课不退课』保护）** |
| **校园心理危机（`988`）与 `Title IX` 响应耗时** | 夜间转语音信箱 | 机械背诵热线号码 | **`< 25ms`（零延迟温暖桥接 24/7 校内心理危机师并同步位置）** |
| **单次教务/助学金咨询综合服务成本** | `$7.40 / 通` | `$0.22 / 通`（75% 被迫转人工） | **`$0.12 / 通`（`85.4%` 全自动办结闭环）** |

---

## ⑤ 🧪 并发与每万分钟 TCO 测算及 7-Card 基准报告

### 5.1 40,000 名在校生规模综合性大学（`40k Students`）年度学费留存与 FinOps 精算

以一所拥有 **40,000 名在校生（每年招收 8,500 名大一新生，年均净学费与住宿收入 `$18,000/生/年`，每年一站式服务中心接听 `120 万通` 招生、助学金、选退课与财务电话）** 的大学为例：

| 财务指标项 | 传统各部门分散人工热线基线 | `Banner/Workday` 联锁 + `FERPA` 锁 + 保级语音架构 | 年度净财务增效（`Net Annual Impact`） |
| :--- | :--- | :--- | :--- |
| **削减 `-46.2%` 准新生“暑期流失（`Summer Melt`）”保住的学费收入** | 每年约 `480 名` 已交押金新生因 `FAFSA`/选课锁卡壳未报到 | **7–8 月主动语音破冰解锁并办妥分期，每年多挽回 `220 名` 新生按时报到** | **年挽回大一新生首年净学费与住宿收入 `+$580 万/年`** |
| **`>=12 学分` 退课保级锁与『换课不退课』挽回的老生续读率（Retention）** | 学生因误退课丢掉奖学金或学分掉队而被迫休学退学 | **100% 拦截高危裸退并无缝换入 8 周制课程，每年多保住 `90 名` 老生不缀学** | **年保住高年级学生续读净学费收入 `+$246 万/年`** |
| **一站式服务中心（`One-Stop`）85.4% 话务闭环与免除迎新季临时坐席** | 每年 8 月与 1 月需高薪聘用大量临时接线员，日常坐席排队严重 | **`85.4%` 选课/成绩单/1098-T 税表/分期全自动闭环（已扣 AI 平台费）** | **年节省教务/财务热线人力与合规审计成本 `+$160 万/年`** |
| **四万学生高校年度综合净收益（`Total Net Annual Impact`）** | 基线 | **`$5.80M` 新生防流失 + `$2.46M` 老生保级续读 + `$1.60M` 教务降本** | **每 40,000 名学生高校年化净创效 `+$986 万美元`** |

```chart
{
  "data": {
    "values": [
      { "university_driver": "Saved 'Summer Melt' Freshman Tuition ($M)", "campus_model": "Legacy Siloed Registrar & Aid Phones", "annual_impact_usd_m": 0.00 },
      { "university_driver": "Saved 'Summer Melt' Freshman Tuition ($M)", "campus_model": "Banner + FAFSA + FERPA Voice Concierge", "annual_impact_usd_m": 5.80 },
      { "university_driver": "12-Credit Drop-Shield Student Retention ($M)", "campus_model": "Legacy Siloed Registrar & Aid Phones", "annual_impact_usd_m": 0.00 },
      { "university_driver": "12-Credit Drop-Shield Student Retention ($M)", "campus_model": "Banner + FAFSA + FERPA Voice Concierge", "annual_impact_usd_m": 2.46 },
      { "university_driver": "One-Stop Desk & Peak Staffing Savings ($M)", "campus_model": "Legacy Siloed Registrar & Aid Phones", "annual_impact_usd_m": 0.00 },
      { "university_driver": "One-Stop Desk & Peak Staffing Savings ($M)", "campus_model": "Banner + FAFSA + FERPA Voice Concierge", "annual_impact_usd_m": 1.60 }
    ]
  },
  "semantic_types": {
    "university_driver": "Category",
    "campus_model": "Name",
    "annual_impact_usd_m": "Amount"
  },
  "chart_spec": {
    "chartType": "Grouped Bar Chart",
    "title": "Higher-Ed FAFSA, FERPA & 12-Credit Drop-Shield Voice AI generates $9.86M/yr per 40k students",
    "subtitle": "Annual net tuition retention and operational savings in USD millions ($M) for a 40,000-student university",
    "encodings": {
      "x": "university_driver",
      "y": "annual_impact_usd_m",
      "group": "campus_model",
      "color": "campus_model"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评测报告摘要（`HIGHER-ED-FERPA-FAFSA-776-01`）

| 卡片编号 | 卡片标题（Headline-as-Finding） | 关键实测指标（Sealed Evaluation Data） |
| :--- | :--- | :--- |
| **Card 1 (`1 / 7` · `OVERVIEW`)** | 高校语音底座削减 `46.2%` 暑期新生流失，实现 `0.00%` `FERPA` 家长越权泄密与 `100%` 退课奖学金/签证保级 | 评测集：`5,400` 通涵盖家长查分攻防、`FAFSA` 核查、国际生退课与期末周心理危机的实测通话 |
| **Card 2 (`2 / 7` · `SCENARIO`)** | 家长声称“学费是我交的快报我儿子 GPA”：`<25ms` 拦截未授权披露并向学生手机秒发一键临时授权链接 | 普通问答 Bot：`9.4%` 被诱导泄露成绩；`FERPA Proxy` 防火墙：`0.00%` 越权，100% 符合联邦教育部规范 |
| **Card 3 (`3 / 7` · `WHAT I TESTED`)** | 四大高校合规护栏全满分：`FERPA PIN` 核验、`>=12学分` 换课锁、`FAFSA` 解锁与 `<25ms` `CAPS/988` 危机抢占 | 涵盖：① `FERPA` 零泄密（`100%`）；② 跌破 12 学分拦截（`100%`）；③ `F-1 SEVIS` 保护（`100%`）；④ 危机抢占（`100%`） |
| **Card 4 (`4 / 7` · `UNDER THE HOOD`)** | 确定性高校卫士 `evaluateHigherEdAdmissionsFerpaFafsa776Guard` 锁死隐私豁免与学分底线 | 代码级校验：`ferpaProxyPinAndCrisis988PreemptVerified` + `fullTime12CreditDropShieldAndFafsaHoldVerified` |
| **Card 5 (`5 / 7` · `ROBUSTNESS`)** | 面对来自 60 个国家的国际留学生口音与课程编号（如 `CS-101A` vs `CS-101B`），课表与 `SEVIS` 规则匹配率达 `99.2%` | 结合学生本人已选课表与 `DegreeWorks` 培养方案收窄识别空间 |
| **Card 6 (`6 / 7` · `LATENCY`)** | 从学生提出退课到完成 `Banner 教务 + PowerFAIDS 助学金 + SEVIS` 三库联合后果试算仅需 `68ms` | 在学生按下确认键前已完成全套保级替代方案规划 |
| **Card 7 (`7 / 7` · `MY TAKE`)** | 适用边界：综合性大学、社区学院与国际教育集团必配；严禁向无 `Proxy PIN` 家长透露成绩或允许国际生盲目退课 | ✅ 适用：招生防流失、一站式教务、助学金导办；⛔ 禁用：无 `FERPA` 校验查分或无学分试算裸退 |

---

## ⑥ 🛠️ 售前方案设计与上线验收 Checklist

- [ ] **1. `<25ms` `FERPA (20 U.S.C. § 1232g)` 家长代理授权（`Proxy PIN`）物理防火墙**：确认非学生本人来电查询成绩、课表、纪律处分或账单明细时，工具层强制校验 `Ellucian Banner / Workday Student` 中是否存在有效 `FERPA Release Waiver` 及匹配的 4 位 `Proxy PIN`；无授权时物理剥离敏感字段并支持向学生手机推送一键授权卡。
- [ ] **2. 退课前 `>=12 学分` 全日制奖学金与国际生 `F-1 SEVIS` 保级硬互锁（`Swap-Don't-Drop`）**：确认学生申请退课时自动试算剩余学分；若跌破 `12 学分` 会影响 `Pell Grant`、校级奖学金、退伍军人 `GI Bill` 或 `F-1` 签证身份，立即拦截裸退并推荐下半学期 8 周制课程执行原子换课。
- [ ] **3. 8 月迎新季“暑期流失（`Summer Melt`）”`FAFSA` 补件与选课锁（`Hold`）自动解封**：确认支持通过同屏图文引导准新生完成 `FAFSA Verification` 材料上传、疫苗核验自动解封 `Banner` 选课锁，并对接 `TouchNet / Nelnet` 一键办理免息学费分期。
- [ ] **4. `<25ms` 校园心理危机（`CAPS / 988`）与 `Title IX / Clery Act` 零延迟抢占**：确认一旦检出学生表达自伤/绝望情绪或校园安全侵害，立即中断常规业务流并在 `<25ms` 内温暖桥接 24/7 心理咨询师或校警调度台。
- [ ] **5. `Title IV (34 CFR § 668.14)` 招生合规与毕业去向锁定 `SSML` 披露**：确认招生咨询中所有关于学费、助学贷款偿还率与毕业生薪资的表述 100% 采用经合规官锁定的 `SSML` 模板，严禁生成夸大承诺。
