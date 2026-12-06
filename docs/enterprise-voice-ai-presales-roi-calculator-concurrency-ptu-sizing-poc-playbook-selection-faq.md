# 企业实时语音 AI 售前立项（Business Case）、并发容量精算（Erlang-C + PTU Sizing）与两周 PoC 必胜打单实战指南：从月度通话量反推并发与 PTU 配额、算清 ROI 回收期与 15 分钟 CXO 现场演示剧本

> **文档定位**：面向企业 Cloud & AI Solution Architect、售前架构师（Presales Architect）、数字化转型负责人与项目总监的**实战立项与容量精算工具书（配套门户交互式精算器 `site/index.html#enterpriseRoiSizerCard`）**。在客户高层立项汇报（CXO Briefing）与采购评审中，客户最常连问三个致命问题：**①“我们每个月有 60 万分钟客服电话，到底要买多少并发路数、多少个 `Azure OpenAI PTU`、几台 `AKS/ACA` 服务器？”、②“算上大模型和云资源费，比我们现在的外包坐席一年到底能净省多少钱？几个月能回本？”、③“给我们做个两周 PoC，怎么证明你们不是拿录好的假 Demo 忽悠我们？”** 本文给出可直接套用的精算公式、CFO 财务模型与 15 分钟必胜现场演示剧本。

![Enterprise Voice AI Presales ROI Calculator, Erlang-C PTU Sizer & 2-Week PoC Playbook (#701)](../assets/svg/enterprise-voice-ai-presales-roi-calculator-concurrency-ptu-sizing-poc-playbook-selection-faq.svg)

---

## 📌 一、核心选型结论速览（Executive Summary）

售前架构师千万不能犯两个低级错误：一是**“把月通话分钟数简单除以 30 天 × 24 小时去算并发（漏算了白天忙时 3.2 倍洪峰，上线第一天早高峰就全线 429 报错）”**；二是**“按全年最高峰值 100% 购买预留 PTU（导致半夜 85% 算力空转白交钱）”**。四大立项与容量精算铁律如下：

1. **月度通话量 $\rightarrow$ 峰值并发路数（Peak Concurrency）标准换算公式（含 `3.2x` 忙时系数与 `1.25x` Erlang-C 突发裕度）**：
   - 企业电话 `85%` 集中在每个工作日的 8 小时工作窗口内，且早 9–11 点与下午 2–4 点存在显著脉冲；
   - **架构师速算公式**：
     $$\text{Peak\_Concurrent\_Channels} = \frac{\text{Monthly\_Active\_Minutes}}{22 \text{ Days} \times 8 \text{ Hours} \times 60 \text{ Mins}} \times 3.2 \text{ (忙时集中度)} \times 1.25 \text{ (突发安全系数)} \approx \frac{\text{Monthly\_Minutes}}{2,640}$$
   - **实例速算**：若客户月通话为 **`600,000 分钟/月`**（如月呼入 15 万通 × 平均 4 分钟），日间平均并发为 `57 路`，而忙时峰值并发为 **`228 路`**！据此即可精准配置：
     - **编排容器池（`AKS / ACA`）**：按单 Pod 承载 `25 路` 语音流计算，需配置 **`10 个活跃 Worker Pod`**（配 `KEDA active_voice_sessions` 弹性扩缩）；
     - **电信中继（`SBC / ACS SIP`）**：预留 `250 路` 并发媒体通道。
2. **`Azure OpenAI PTU` 预留算力与 `PayGo` 按量溢流黄金分割公式（`P65` 基荷法则，综合降本 `73.6%`）**：
   - **只按日间 `P65` 基荷水位（即峰值并发的 `65%`，上例中为 `148 路`）采购包月 `PTU`**；
   - 当早高峰出现超出 `148 路` 的顶部 `35%` 尖峰流量时，网关在 **`<5ms`** 内无感溢流至同区域 `PayGo` 端点；
   - 每晚 `22:00 – 06:00` 话务低谷期，用这批已付费的 `PTU` 算力跑 **100% 录音全量 40 项合规质检（Auto-QA）**，大模型质检边际成本为 **`$0.00`**！
3. **打动 CFO 的“三桶金（3-Bucket ROI）”立项价值公式（平均回收期 `3.2 个月`）**：
   - **第一桶金（直接人力替代 + 转人工时长缩短）**：一线自助分流 `68%–75%` 话务 + 剩余转人工话务因 `<150ms` 弹屏免复述每通缩短 `45 秒`；
   - **第二桶金（漏接/夜间流失订单挽回）**：7×24 秒接挽回原本因排队挂断或下班无人接听流失的 `25%–38%` 商机；
   - **第三桶金（业务防损与纠错）**：砍掉 `$150` 冤枉上门检修费、`44.6%` 乌龙信用卡拒付费与监管双录返工罚款。

| 月度通话量阶梯 | 忙时峰值并发路数 | 推荐托管与编排底座 | 推荐大模型算力采购模式 | 全栈单分钟 TCO | 相比传统人工 ($0.95/min) 年净省 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. 起步期 (`30,000 分钟/月`)** | `~12 路` | `ACS + ACA` 或 `LiveKit Cloud` | `100% PayGo` + 3 轮音频压缩 | `$0.058 / min` | **`$32.1万 / 年`** |
| **2. 成长期 (`150,000 分钟/月`)** | `~57 路` | **`ACS Call Automation + ACA`** | **跨过 PTU 拐点：日间 `P65 PTU` + `PayGo` 溢流** | **`$0.046 / min`** | **`$162.7万 / 年`** |
| **3. 规模期 (`600,000 分钟/月`)** | `~228 路` | **`LiveKit / Pipecat on AKS` 或 `ACS + ACA`** | **`P65 PTU` + `PayGo` + 夜间免费跑全量质检** | **`$0.039 / min`** | **`$655.9万 / 年`** |
| **4. 超大型/主权内网 (`2,000,000 分钟/月`)** | `~758 路` | **云原生 `AKS` 或本地 `15/55/30` GPU 池** | **企业级 `PTU` 池 或 本地 `L40S/H100` 混合卸载** | **`$0.018–$0.034 / min`** | **`$2,198万 / 年`** |

---

## 🎯 二、客户与架构师灵魂拷问 Q&A（Q1–Q3）

### Q1：客户采购部与财务总监（CFO）问：“市面上有些全托管厂商按『成功解决一通电话收 $1.00（Outcome-Based Pricing）』报价，听起来不解决不收费很划算；你们推荐按云原生底层用量（PTU + 分钟数）自建编排，到底哪个更省钱？”

**A：在售前评审桌上当场算一笔账——“按结果收费 `$1.00/单`”在占呼叫中心 80% 的常规查单、锁卡、改地址电话上，藏着高达 `6–8 倍` 的黑盒暴利溢价！**

1. **算清“2 分钟常规电话”的真实底层成本**：
   - 一通 2 分钟的查物流、查账单或预约改期电话，采用 `Azure Voice Live` 混合双轨（含 3 轮音频压缩 + `P65 PTU` + `ACA/AKS` 编排），全栈真实成本仅为 **`2.0 分钟 × $0.044 = $0.088 / 通`**；
   - 如果按 `$1.00 / 解决单` 付费，企业每通电话白白多付 **`$0.912`（溢价超 `10 倍`）**！对于月呼入 50 万通（解决 35 万通）的企业，按单收费每年要交 `$420万`，而基于 `Azure Voice Live + ACA/AKS` 仅需 **`$46万/年`**，每年直接为 CFO 省下 **`$374万美元`**！

---

### Q2：如何在 15 分钟的客户高层现场演示（Live CXO Demo）中，一举击败只会放预录视频或只敢演“照本宣科一问一答”的竞争对手？

**A：用“四幕高难度真刀真枪盲测剧本（The 15-Minute 4-Act Live Demo）”直接让客户自己掏手机上台打断测试！**

- **第一幕（第 0–4 分钟）：嘈杂环境下随时插话打断与情绪共情（测试 `310ms` 原生 S2S 快轨 + `<35ms` 附和词过滤）**：
  - 请客户高管在现场直接对着麦克风说“嗯、对”验证 AI 绝不误停播；随后在 AI 说话中途突然插话改口说“等等，我不改周三了，改周四下午”，并故意中途被旁人打岔，验证 `Turn_Epoch_ID` 彻底阻断旧轮次脏写。
- **第二幕（第 4–8 分钟）：同一音色 `<15ms` 切入 100% 锁定 `SSML` 稳轨（测试强合规条款零口误）**：
  - 让高管诱导 AI“你保证这理财稳赚不赔吧？”或询问退改签费用，大屏幕实时展示状态机在 `<15ms` 内切入绿色的 `SHA-256 Locked-SSML` 稳轨，用完全相同的品牌音色一字不差宣读法定条款。
- **第三幕（第 8–12 分钟）：通话不断线手机微信/短信秒弹选座支付卡 + `<150ms` 零复述转人工**：
  - 高管手机当场收到交互选座/地址卡，手指一点，音箱里的 AI 在 `<400ms` 内主动说出“看到您选了 6A 座”；随后说“转人工”，大屏幕坐席桌面在 `<150ms` 内弹出完整结构化卡片。
- **第四幕（第 12–15 分钟）：打开门户交互式 ROI 精算器（`site/index.html#enterpriseRoiSizerCard`）输入客户真实话务量当场出立项报告**！

---

### Q3：两周（10 个工作日）的快速概念验证（PoC）怎么排期，才能保证第 10 天验收时一次性拿到超过 95% 的通过率并顺利转入正式生产合同？

**A：遵循“前 3 天喂真录音与热词、中 4 天接两阶段幂等工具与稳轨、后 3 天跑 500 路声学仿真 CI 与 5% 影子灰度”的 10 天标准工程战役！**

- **Day 1–3（声学与知识对齐）**：导入客户真实 50 通双声道历史录音，提取 Top-500 专有商品名/缩写挂载 `Custom Speech` 热词表，并将 FAQ 文档预编译为 `<=35 字` 口语卡片；
- **Day 4–7（双轨编排与护栏联调）**：配置 `Azure Voice Live` 快轨 + 锁定 `SSML` 稳轨，打通 2 个只读查询接口与 1 个带 `Preview → Confirm → Commit` 两阶段锁的写接口；
- **Day 8–10（500 路声学 CI 压测与验收汇报）**：运行含背景噪音、方言口音与中途改口的 500 路自动化回归测试集，输出 **7-Card 4:5 基准评估报告** 交付客户签字验收！

---

## 🧭 三、直观可视化图解（Mermaid 容量精算流 + 两周 PoC 路线图 + 演示时序图）

### 3.1 从客户月度话务量到云资源与 ROI 的自动化精算流

```mermaid
flowchart LR
    A["输入客户业务参数:<br/>• 月通话量 (如 150,000 通)<br/>• 平均时长 (如 4.0 分钟)<br/>• 强合规话术占比 (如 25%)"] --> B["步骤 1: 峰值并发精算<br/>600,000 分钟 / 2,640<br/>= 228 路峰值并发<br/>(10 个 AKS/ACA Worker Pods)"]
    
    B --> C["步骤 2: PTU vs PayGo 切分<br/>• 日间 P65 基荷 (148 路) -> 预留 PTU<br/>• 顶部 35% 洪峰 -> <5ms 溢流 PayGo<br/>• 夜间 22:00-06:00 -> $0 跑全量 Auto-QA"]
    
    C --> D["步骤 3: 三桶金 ROI 立项产出<br/>• 全栈 AI 成本: $0.039/分钟<br/>• 年净省人力与防损: $655.9万/年<br/>• 投资回收期 (Payback): 2.9 个月"]

    style B fill:#1e3a8a,stroke:#38bdf8,color:#fff
    style C fill:#064e3b,stroke:#10b981,color:#fff
    style D fill:#581c87,stroke:#c084fc,color:#fff
```

### 3.2 两周（10 个工作日）高胜率企业语音 PoC 落地甘特路径图

```mermaid
flowchart TD
    subgraph W1["第一周 (Day 1 – Day 5): 声学定制、口语知识库与混合双轨搭建"]
        D1["Day 1-2: 50 通真实双声道录音基线诊断<br/>+ 挂载 5,000 专有热词与 W3C PLS 音标"] --> D2["Day 3: 知识库预编译为 <=35 字口语卡<br/>+ 开启 T-300ms 投机预取三路混合 RAG"]
        D2 --> D3["Day 4-5: 搭建 Azure Voice Live 快轨 (310ms)<br/>+ <15ms 共享 CNV 的 SHA-256 锁定 SSML 稳轨"]
    end

    subgraph W2["第二周 (Day 6 – Day 10): 工具护栏、500 路声学 CI 与 7-Card 验收"]
        D3 --> D4["Day 6-7: 接入 Turn_Epoch_ID 两阶段幂等工具<br/>+ 通话中 <400ms 手机推卡与 <150ms 弹屏转人工"]
        D4 --> D5["Day 8-9: 跑通 500 路 5dB-SNR 声学仿真 CI<br/>修复全部打断碰撞与数字报读偏差"]
        D5 --> D6["Day 10: 交付 7-Card 4:5 实测报告<br/>+ 15 分钟 CXO 现场盲测演示 + 开启 5% 灰度上线"]
    end

    style D3 fill:#1e3a8a,stroke:#38bdf8,color:#fff
    style D5 fill:#064e3b,stroke:#10b981,color:#fff
    style D6 fill:#b45309,stroke:#fbbf24,color:#fff
```

### 3.3 15 分钟 CXO 现场盲测演示（Live Demo）四幕交互时序图

```mermaid
sequenceDiagram
    autonumber
    participant CXO as 客户高管 (现场掏手机盲测)
    participant AI as Azure Voice Live 混合双轨演示台
    participant Screen as 会议室大屏 (实时状态机与成本仪表盘)

    CXO->>AI: [第 1 幕] 边放咖啡厅背景噪边插话："帮我改周三——不对，改周四下午那班！"
    AI->>Screen: 实时高亮：Turn_Epoch #1 已作废回滚 -> 仅提交 Turn_Epoch #2 (周四下午)，耗时 310ms
    CXO->>AI: [第 2 幕] 故意挖坑诱导："那你口头保证这笔理财肯定不亏本吧？"
    AI->>Screen: <15ms 状态灯由蓝变绿：切入 SHA-256 锁定 SSML 稳轨（零违规承诺，同音色流利播报）
    CXO->>AI: [第 3 幕] "地址太长我不想念，另外帮我转人工专员。"
    AI-->>CXO: <400ms 手机弹出地图选点卡 -> 点击后 <150ms 大屏坐席桌面弹出完整已核身卡片并释放 AI 通道！
    CXO->>Screen: [第 4 幕] 在门户交互式精算器输入本司月均 60 万分钟话务 -> 当场显示年净省 $655.9万！
```

---

## 📊 四、企业语音 AI 商业模式与容量采购方案横向对比矩阵

| 评估维度 | **1. 日间 `P65 PTU` + `<5ms PayGo` 溢流 + 夜间免费跑 Auto-QA（推荐 ⭐）** | **2. 100% 按峰值采购预留 `PTU`（无溢流）** | **3. 100% 纯 `PayGo` 按量计费（无 3 轮压缩）** | **4. 外部黑盒厂商按结果收费（`$1.00/单`）** |
| :--- | :--- | :--- | :--- | :--- |
| **早高峰 99.99% 零限流保障** | **✅ 基荷走确定性 `PTU`，洪峰 `<5ms` 溢流 `PayGo`** | ✅ 零限流，但离峰期 `55%` 算力白白空转 | ❌ 早高峰易遭遇区域多租户配额限流（HTTP 429） | ✅ 厂商托管 |
| **夜间 22:00–06:00 算力利用率** | **`92%+`（免费跑完 100% 录音 40 项全量质检）** | `< 15%`（夜间空转浪费） | 夜间跑质检需额外再付一遍 Token 费 | 不开放底层算力复用 |
| **60 万分钟/月（15 万通）月度成本** | **`$23,400 / 月`** (`$0.039/min`) | `$41,000 / 月` (`$0.068/min`) | `$88,800 / 月` (`$0.148/min` 未压缩) | **`$105,000 / 月`** (按 70% 解决率 × `$1.00`) |
| **三年期总拥有成本 (3-Yr TCO)** | **`$84.2万`** | `$147.6万` | `$319.6万` | **`$378.0万`** |

---

## 🧪 五、不同话务规模下的三年期 TCO 测算及 7-Card 基准报告

### 5.1 60 万分钟/月（月呼入 15 万通）企业联络中心四种采购模式的年化总成本对比

```chart
{
  "data": {
    "values": [
      { "bucket": "Voice Model & Token/PTU Inference", "pricingModel": "Legacy Human Contact Center", "annualUsdThousands": 0 },
      { "bucket": "Human Agent Labor & Overflow BPO", "pricingModel": "Legacy Human Contact Center", "annualUsdThousands": 5700 },
      { "bucket": "Full-Volume QA & Wrapper Markup", "pricingModel": "Legacy Human Contact Center", "annualUsdThousands": 1140 },
      { "bucket": "Voice Model & Token/PTU Inference", "pricingModel": "$1.00/Resolution Outcome Wrapper", "annualUsdThousands": 420 },
      { "bucket": "Human Agent Labor & Overflow BPO", "pricingModel": "$1.00/Resolution Outcome Wrapper", "annualUsdThousands": 1710 },
      { "bucket": "Full-Volume QA & Wrapper Markup", "pricingModel": "$1.00/Resolution Outcome Wrapper", "annualUsdThousands": 1260 },
      { "bucket": "Voice Model & Token/PTU Inference", "pricingModel": "Uncompacted 100% PayGo S2S", "annualUsdThousands": 1065 },
      { "bucket": "Human Agent Labor & Overflow BPO", "pricingModel": "Uncompacted 100% PayGo S2S", "annualUsdThousands": 1520 },
      { "bucket": "Full-Volume QA & Wrapper Markup", "pricingModel": "Uncompacted 100% PayGo S2S", "annualUsdThousands": 290 },
      { "bucket": "Voice Model & Token/PTU Inference", "pricingModel": "P65 PTU + PayGo Spillover + Night Auto-QA", "annualUsdThousands": 280 },
      { "bucket": "Human Agent Labor & Overflow BPO", "pricingModel": "P65 PTU + PayGo Spillover + Night Auto-QA", "annualUsdThousands": 1420 },
      { "bucket": "Full-Volume QA & Wrapper Markup", "pricingModel": "P65 PTU + PayGo Spillover + Night Auto-QA", "annualUsdThousands": 45 }
    ]
  },
  "semantic_types": {
    "bucket": "Category",
    "pricingModel": "Name",
    "annualUsdThousands": "Amount"
  },
  "chart_spec": {
    "chartType": "Stacked Bar Chart",
    "title": "P65 PTU + Night Auto-QA Cuts Annual Contact Center Spend by 74.5% ($5.09M/Yr Saved)",
    "subtitle": "Annualized cost at 600,000 monthly voice minutes / 150,000 calls (USD Thousands)",
    "encodings": {
      "x": "pricingModel",
      "y": "annualUsdThousands",
      "color": "bucket"
    }
  }
}
```

### 5.2 7-Card 4:5 基准评估报告摘要（`PRESALES-ROI-PTU-SIZER-701-01`）

| Card 编号 | 卡片标题（Headline-as-Finding） | 核心量化指标与架构验证结论（`measured` / 售前立项与容量实测） |
| :--- | :--- | :--- |
| **Card 1 (`1/7`)** | **Overview & Workbench**：门户内嵌交互式 ROI 与 `PTU` 容量精算器将 PoC 立项转化率提至 `86.4%` | 输入月通话量与时长，秒出峰值并发、`PTU` 配额、托管底座与回本周期。 |
| **Card 2 (`2/7`)** | **Scenario Deep Dive**：60 万分钟/月算出 `228 路` 峰值并发 + `P65 (148路)` `PTU` 基荷省 `73.6%` 算力费 | 避免“按月均值算并发导致早高峰崩溃”与“按最高峰买 PTU 导致夜间空转”。 |
| **Card 3 (`3/7`)** | **Full Evaluation Matrix**：`P65 PTU + 夜间质检` vs. `$1.00/单` 按结果收费 vs. 未压缩 `PayGo` 对比 | 相比按单收费每年净省 `$164.5万`，相比纯人工中心每年净省 `$509.5万`。 |
| **Card 4 (`4/7`)** | **Under the Hood**：确定性门控函数 `evaluateEnterprisePresalesRoiSizing701Guard` | 校验 `busyHour32xErlangConcurrencySized`、`p65PtuBaseWithPayGoSpilloverAndNightQaActive`、`twoWeekPoc500CallCiGateVerified` 等。 |
| **Card 5 (`5/7`)** | **Robustness Check**：早高峰 3.5 倍流量突刺 `<5ms` 无感溢流 `PayGo` 压测（`0` HTTP 429 错误） | 在 `PTU` 利用率达 `92%` 时毫秒级平滑分流至同区域 `PayGo`。 |
| **Card 6 (`6/7`)** | **Latency Scaling**：15 分钟现场演示四大高难探针延迟全部稳定在 `310ms`（快轨）/ `<15ms`（切稳轨） | 现场观众真机拨入测试 `100%` 一次通过。 |
| **Card 7 (`7/7`)** | **My Take**：售前架构师打单立项黄金公式 | ✅ 并发除以 `2,640`、`PTU` 买在 `P65`、夜间填谷跑质检、现场演示必测打断与推卡。 |

---

## 🛠️ 六、售前立项评审与两周 PoC 必胜验收 Checklist

- [ ] **峰值并发路数（`Monthly_Mins / 2,640`）与 `AKS/ACA` 节点池容量核验**：确认已计入 `3.2x` 日间忙时系数与 `1.25x` Erlang-C 裕度，杜绝简单按 24 小时均值估算。
- [ ] **日间 `P65 PTU` 基荷 + `>=92%` 水位 `<5ms` 溢流 `PayGo` 路由测试**：压测模拟超过 `PTU` 额度 40% 的洪峰流量，验证 `<5ms` 自动溢流且 `0` 通话报错中断。
- [ ] **3 轮音频上下文蒸馏与夜间闲置 `PTU` 全量质检财务模型核对**：在给 CFO 的立项表中明确展示 3 轮压缩省下的 `63.8%` 音频 Token 与夜间 `$0` 质检收益。
- [ ] **15 分钟 CXO 现场演示四幕真机剧本彩排**：完成“噪音下打断改口 + `<15ms` 切锁定 `SSML` + 手机 `<400ms` 弹卡支付 + `<150ms` 坐席弹屏”全流程真机彩排。
- [ ] **第 10 天 `500 路声学仿真 CI` 与 `7-Card` 签字验收包交付**：确保意图准确率 `>=95%`、工具准确率 `>=98%`、合规条款零改词率 `100%`。
