# 企业实时语音与多模态 AI 架构师选型圣经（700 篇里程碑收官总纲 #700）：十二大高价值行业场景、五层标准参考架构与主流平台/模型全维度拍板字典

> **文档定位**：本文是 `voice-agent-lab` 知识库跨越 **第 #700 篇中英双语企业级选型指南（Historic Milestone #700）** 的全景收官总纲。专为企业 CIO、CTO、呼叫中心与数字化负责人以及 **Cloud & AI Solution Architect** 编写，将全库 700 篇指南浓缩为一页纸就能看懂、拿来就能上客户架构评审会的**“十二大行业场景速查表 + 五层端到端黄金参考架构 + 大模型/编排框架/云托管三大选型拍板表 + 三大 FinOps 成本拐点公式”**。

![Enterprise Voice & Multimodal AI Solution Architect Bible (Historic Milestone #700)](../assets/svg/enterprise-voice-ai-700-guide-capstone-architecture-scenario-platform-selection-bible-faq.svg)

---

## 📌 一、核心选型结论速览（Executive Summary：架构师一页纸拍板法则）

在为任何中大型企业设计实时语音与多模态应用时，解决方案架构师只需记住以下**“四条黄金拍板定律”**：

1. **架构路线怎么选？——淘汰“纯单轨裸跑”，全面采用“共享同一品牌音色（`CNV`）的混合双轨架构（Hybrid Dual-Track）”**：
   - **75% 开放共情与意图澄清轮次** $\rightarrow$ 走 **`310ms` 原生端到端快轨（`Azure Voice Live / GPT-Realtime`）**，听懂客户叹气、犹豫与中英混说，并开启 **3 轮滑动窗口音频转文本蒸馏**（省掉 `63.8%` 的 $O(N^2)$ 历史音频费）；
   - **25% 涉及金额、利率、药量、免责条款与合同宣读轮次** $\rightarrow$ 在 **`<15ms`** 内无感切入**共享同一个企业专属 `Custom Neural Voice (CNV)` 音色的 `SHA-256` 锁定 `SSML` 级联稳轨**（配合 `T-300ms` 投机 RAG 与首逗号微切片将延迟控制在 `580ms`），客户听感是同一个人在说话，而企业合规质检合格率从 `64.0%` 一步跨到 **`99.8%`**！
2. **交互模态怎么搭？——拒绝“纯语音死磕拼写”，全面采用“不断线语音陪伴 + `<400ms` 手机富媒体推卡（Voice + Messaging / Vision Co-Pilot）”**：
   - 凡涉及收货地址、电子邮箱、机票选座、16 位信用卡支付或家电/车损看图，AI 保持电话不断线，在 `<400ms` 内向客户微信/WhatsApp/RCS 推送交互卡片或 `80KB` 拍照短链；客户指尖一点或一拍，`<85ms` 唤醒语音继续对话，把地址错误率从 `19.4%` 压至 **`0.02%`**，把电话付款转化率拉升至 **`95.4%`**。
3. **编排框架与云托管怎么选？——按“接入通道”与“5 万 / 15 万 / 30 万分钟三大月度拐点”精准落位**：
   - **`<50,000 分钟/月`（早期 PoC）**：可用 `Vapi / Retell` 或 `LiveKit Cloud` 快速试水；
   - **`50,000–300,000 分钟/月`（纯电话 PSTN / 呼叫中心 SIP）**：选 **`ACS Call Automation + Azure Container Apps (ACA)`** 无服务器架构（省 `68%` 运维，编排成本仅 `$0.004/分钟`）；
   - **`>300,000 分钟/月` 或多模态 App（WebRTC + 看图 + 数字人）**：选 **`LiveKit Agents / Pipecat` 自建于 `AKS`**（配 `KEDA active_voice_sessions` 扩缩与 `3600s` 优雅排空实现 `0.00%` 发版掉线，编排计算成本仅 `$0.0018/分钟`，百万分钟年省 `$84.2万` 套壳税）；
   - **物理断网主权云/军工政企内网**：选 **`15/55/30` 显存硬隔离本地开源栈（`SenseVoice + vLLM Qwen2.5 + VoxCPM-2 / CosyVoice 2.0`）**（`490ms` 延迟，3 年摊销成本 `$0.0085/分钟`）。
4. **存量呼叫中心怎么接？——“前置企业 SBC 拦截 `70%+` 话务 + 转人工 `0ms SIP REFER` 释放 + 夜间闲置 `PTU` `$0` 跑 100% 全量质检”**：
   - 免换坐席桌面，转人工时 `<150ms` 弹出已核身摘要卡并立即释放 AI 通道（免除每分钟媒体流过路税）；夜间 `22:00–06:00` 复用日间闲置 `PTU` 算力配合双声道 `Fast Transcription (RTF 0.057)`，以 **`$0.006/分钟`** 实现 `100%` 全量录音质检与坏例自动入库 CI。

---

## 🎯 二、十二大高价值企业语音应用场景架构与 ROI 速查字典

| 行业场景编号与专题链接 | 客户最痛的业务瓶颈 | 核心确定性架构解法（拒绝大模型裸猜） | 实测业务收益与 ROI 标杆 |
| :--- | :--- | :--- | :--- |
| **1. 零售银行与信用卡中心**（[指南 #681](./retail-banking-credit-card-lost-card-freeze-reg-e-dispute-loan-prequal-hybrid-voice-selection-faq.md)） | 丢卡排队 14 分钟被盗刷；一半盗刷投诉其实是认不出商户简写 | `<60ms` 丢卡抢占 **`8 秒` 锁卡 + 秒推 Apple Pay 新 Token**；`Visa VMPI` 商户招牌还原；外部引擎算消贷 `APR` | 乌龙拒付工单降 **`44.6%`**，一线自助率 **`71.8%`**，百万通年省 **`$246万`** |
| **2. 财富管理与私人银行**（[指南 #689](./wealth-management-private-banking-portfolio-qna-dual-recording-advisor-whisper-voice-selection-faq.md)） | 传统 8 分钟双录一打断就作废重录；大跌日恐慌赎回 | 检索前 **`R1–R5` 适当性硬锁** + **`20 秒` 书签断点续录双录** + 理财师 `<320ms` 投研耳语胶囊与 `15s` WORM 纪要 | 双录一次合格率 **`64% → 99.7%`**，恐慌赎回降 **`34.2%`**，RM 产能提 **`+75%`** |
| **3. 保险报案 (FNOL) 与保全**（[指南 #685](./insurance-policy-servicing-claims-fnol-guidewire-anti-estoppel-vision-triage-voice-selection-faq.md)） | 涉水二次打火顶缸损 `$1.4万`；安抚时随口承诺全赔触发“禁止反言” | `<80ms` 涉水禁打火抢占 + **共情快轨与反禁止反言锁定 `SSML` 稳轨解耦** + 通话中 `80KB` 看图直赔（STP） | 报案时长 **`22m → 3.2m`**，单案成本 **`$18.50 → $0.24`**，越权承诺 **`0.00%`** |
| **4. 医院患者服务与出院随访**（[指南 #682](./healthcare-patient-access-epic-fhir-appointment-scheduling-prep-post-discharge-voice-selection-faq.md)） | 门诊爽约率 `18.6%`；肠镜当天忘了停抗凝药导致 `$2,400` 机位作废 | **`[医生 ∩ 机房 ∩ 医保 ∩ 禁忌症]` 四维 `FHIR Slot` 锁** + `T-5d` 停药核对与 `12m` 候补回填 + 出院 48h 红旗转护士 | 爽约率降至 **`4.2%`**，当天废台砍掉 **`68.4%`**，30 天再入院降 **`24.6%`** |
| **5. 跨国药企 MedInfo 与 PSP**（[指南 #699](./pharma-medinfo-hcp-detailing-patient-support-copay-adverse-event-voice-selection-faq.md)） | 外包单通 `$38+`；顺口提副作用漏报不良事件（AE）或违规超适应症 | 检索源物理锁死 `MLR` 获批说明书 + **全程 `<90ms` `AE` 探针 `15s` 自动写回 `Veeva Safety`** + `$0` 共付卡反回扣筛查 | `Off-Label` 违规 **`0.00%`**，`AE` 捕获 **`100%`**，特药首方抓药提 **`+28.4%`** |
| **6. 全球差旅 (TMC) 与 OTA**（[指南 #683](./global-travel-ota-airline-hotel-bundle-rebooking-gds-ndc-vip-loyalty-voice-selection-faq.md)） | 晚班机改期导致首晚酒店按未入住罚没 `$320`；人工算错国際票规被罚 ADM | **“机+酒+车”跨供应商级联保房 Saga** + 外部 `CAT-31` 算价 + 自动冲抵历史未用退票款（Unused Credit） | 改签耗时 **`19.5m → 78s`**，酒店空房损失降 **`94.8%`**，航司 ADM 罚单 **`0.00%`** |
| **7. 奢华酒店与综合度假城**（[指南 #696](./hospitality-luxury-resort-integrated-casino-opera-pms-dining-spa-vip-voice-concierge-selection-faq.md)） | 下午入住高峰漏接 `31%` 直订电话；外线易被套出住客房间号 | **客房+米其林+SPA+演出 `>=30m` 无冲突四联订** + 外线防跟踪狂零房号防火墙 + `Stay_ID` 退房 `0ms` 擦除 | 总机卸载 **`79.4%`**，每间晚二次消费提 **`+$145`**，房号泄露 **`0.00%`** |
| **8. 连锁商超门店与路边自提**（[指南 #688](./retail-store-bopis-curbside-inventory-pos-loyalty-omnichannel-voice-concierge-selection-faq.md)） | 收银员忙时漏接 `38%` 门店电话；账面剩 1 件幽灵库存害顾客白跑 | **三级 `ATP` 防白跑锁（剩 1–2 件触发 `<2s` `Zebra` 巴枪实物找货锁台）** + 自提车位三温区齐套扫码锁 | 门店电话卸载 **`82.4%`**，顾客白跑率 **`17.8% → 0.4%`**，自提等待 **`1.9m`** |
| **9. 跨境电商与 B2B SaaS 续费**（[指南 #679](./cross-border-ecommerce-reverse-freight-roi-b2b-saas-renewal-click-to-cancel-voice-selection-faq.md)） | 跨境退货运费倒挂亏本；清关缺税号弃件率 `32%`；SaaS 退订流失 | **逆向运费净回收率 `<= $0` 自动转免寄回储值卡** + 起飞期追缴巴西/韩国税号 + `<80ms` 遥测缩席位挽留 | 退运亏损砍 **`64.2%`**，清关弃件降至 **`4.1%`**，SaaS 净留存 **`+6.8 pts`** |
| **10. 智能汽车座舱与 4S 店售后**（[指南 #691](./automotive-connected-car-cockpit-dealership-service-ev-charging-voice-concierge-selection-faq.md)） | 仪表盘亮黄灯盲目派 `$195` 拖车；4S 店预约到店才发现缺配件 | `<85ms` 读 `DTC` 故障码区分红/黄灯 + 超充桩 `OCPP` 零电流 `15s` 解锁 + **`DMS [技师∩工位∩备件]` 三锁** | 冤枉拖车砍 **`64.8%`**，充电自愈 **`81.4%`**，缺件白跑 **`0.00%`** |
| **11. 电信 5G 运营商与快递物流**（[指南 #692](./telecom-5g-mobile-carrier-bill-shock-roaming-pack-churn-retention-voice-selection-faq.md) / [#693](./logistics-express-parcel-last-mile-delivery-reschedule-proof-of-delivery-voice-selection-faq.md)） | 漫游 `$180` 天价账单投诉携转；快递显示已签收找不到包裹 | `<75ms` 跨月账单差额 + **追溯改批 `$30` 漫游周包**；免念 15 位单号 **`<400ms` 推 `ePOD` 签收实拍图寻件** | 账务 FCR **`88.6%`**，漫游离网降 **`68.4%`**，乌龙丢件当场找回 **`63.4%`** |
| **12. 企业 HR 面试与 IT 服务台**（[指南 #684](./enterprise-hr-recruiting-star-voice-interviewer-employee-benefits-workday-copilot-selection-faq.md) / [#690](./enterprise-it-helpdesk-servicenow-zero-touch-device-heal-outage-broadcast-voice-selection-faq.md)） | 校招初筛慢且有提词器作弊；IT 热线 `$22/单` 且易被社工骗改 MFA | **快慢双脑 `STAR` 追问** + 纯文本零口音偏见打分；振铃 `<90ms` 查 **`Intune` `55s` 远程自愈** + 禁语音重置 MFA | 发 Offer **`18d → 36h`**，IT 一线自愈 **`74.2%`**（`$0.38/单`），社工夺权 **`0`** |

---

## 🧭 三、五层企业级实时语音参考架构全景图（Mermaid 标准蓝图）

```mermaid
flowchart TB
    subgraph L1["第 1 层：全渠道接入与边缘零信任护栏层 (Unified Media & Security Edge)"]
        E1["电话 PSTN / SIP 中继 / 手机 App WebRTC / 车载端侧 NPU"] --> E2["企业 SBC / ACS / LiveKit SFU (TURN/TLS 443 穿透)<br/>• <80ms 声码器反深伪 PAD   • PCI-DSS 边缘 DTMF 剥离<br/>• <60ms 人伤/燃气/盗刷抢占   • 双声道 SIPREC 分轨录音"]
    end

    subgraph L2["第 2 层：共享 CNV 混合双轨与上下文 FinOps 编排层 (Shared-CNV Hybrid Orchestrator)"]
        E2 --> R1{"实时意图、合规风险与句法判停路由器<br/>(<35ms 附和词过滤 + L2/适老 2400ms 耐心窗口)"}
        R1 -->|75% 开放问询 / 情绪安抚 / 多步工具规划| Fast["原生 S2S 快轨: Azure Voice Live (GPT-Realtime, 310ms)<br/>+ 3 轮滑动窗口音频转文本蒸馏 (-63.8% Token)<br/>+ 5,000 行业专有热词增强"]
        R1 -->|25% 利率 / 药量 / 免赔额 / 双录法定条款| Safe["<15ms 无感热切受控级联稳轨 (580ms)<br/>+ T-300ms 投机预取三路混合 RAG + 首逗号微切片<br/>+ SHA-256 锁定 SSML 模板 (共享同一企业 CNV 音色)"]
    end

    subgraph L3["第 3 层：通话中多模态同屏协同层 (In-Call Mobile & Vision Co-Pilot)"]
        Fast & Safe <-->|Session_ID + CAS 版本锁| M1["不断线富媒体伴随总线 (<400ms 推卡 / <85ms 点击唤醒语音)<br/>• 微信/WhatsApp/RCS 选座与地址地图卡 (错误率 0.02%)<br/>• 6 秒 FaceID 免报卡号支付   • 指代词触发 80KB 单帧看图排障"]
    end

    subgraph L4["第 4 层：确定性业务事务与零过路税人机协同层 (Deterministic Action & Handoff)"]
        Fast & Safe --> G1["Turn_Epoch_ID 写栅栏 + T+650ms 慢接口垫音 + 外部精算引擎 (零心算)<br/>+ <150ms Redis 零复述弹屏 + 0ms SIP REFER 释放 AI 通道 ($0 过路税)"]
    end

    subgraph L5["第 5 层：100% 全量智能质检与闭环自进化飞轮 (Auto-QA & Closed-Loop EvalOps)"]
        G1 --> Q1["双声道 Fast Transcription (RTF 0.057) + 夜间闲置 PTU 批处理 ($0 LLM 费)<br/>• MCP 工具 JSON vs 播报文本幻觉对账   • 失败通话自动脱敏转 500 路声学 CI"]
    end

    style Fast fill:#1e3a8a,stroke:#38bdf8,color:#fff
    style Safe fill:#064e3b,stroke:#10b981,color:#fff
    style Q1 fill:#581c87,stroke:#c084fc,color:#fff
```

---

## 📊 四、2026 主流语音大模型、编排框架与云平台终极选型矩阵

| 架构层级 | 候选方案对比 | 胜出首选方案（架构师推荐 ⭐） | 关键量化决策依据与成本拐点 |
| :--- | :--- | :--- | :--- |
| **1. 核心语音大模型层** | `Azure Voice Live (GPT-Realtime)` vs. `OpenAI Raw Realtime` vs. `Gemini 2.5 Live` vs. `Nova Sonic` vs. `Qwen2.5-Omni` | **复杂客服/金融选 `Azure Voice Live` 混合双轨；相机同屏选 `Gemini 2.5 Live`；断网内网选 `Qwen2.5-Omni / VoxCPM-2`** | `GPT-Realtime` 工具调用准确率 **`97.8%`** 第一；通过 `Azure Voice Live` 绑定企业专属 `CNV` 音色与 5,000 热词，配 3 轮压缩将万分钟成本从 `$1,480` 压至 **`$440`**。 |
| **2. 编排框架与托管层** | `ACS Call Automation + ACA` vs. `LiveKit / Pipecat on AKS` vs. `Vapi / Retell` | **电话 SIP 选 `ACS + ACA` (`$0.004/m`)；多模态 WebRTC 选 `LiveKit/Pipecat + AKS` (`$0.0018/m`)** | 跨过 **`5万–10万分钟/月`** 拐点后迁出套壳平台，百万分钟年省 **`$84.2万`**；必配 `KEDA active_voice_sessions` 与 `3600s` 优雅排空。 |
| **3. 联络中心与 CRM 层** | `D365 Contact Center` vs. `Genesys / NICE` vs. `Amazon Connect` vs. `Sierra AI` | **绿地首选 `D365 + Azure Voice Live`；存量 `Genesys/Avaya` 采用前置 SBC 分流 + `0ms SIP REFER`** | 打破按结果收费（`$1.10/单`）在简单查单电话上高达 `8.1倍` 的溢价，回归 **`$0.11–$0.18/通`** 透明云原生底座。 |
| **4. 算力采购与质检层** | 全量 `PayGo` vs. 全量 `PTU` vs. **日间 `P65 PTU` + `PayGo` 溢流 + 夜间闲置 `PTU` 质检** | **月超 `150,000 分钟` 必选“P65 基荷 PTU + `<5ms` PayGo 溢流 + 夜间填谷跑全量质检”** | 综合单分钟推理成本下降 **`58%–73%`**，且以 **`$0.00` 额外大模型成本** 跑完 100% 录音 40 项合规质检。 |

---

## 🧪 五、十二大核心行业场景每百万通电话年化净创效（Net ROI）总览与 7-Card 报告

### 5.1 十二大企业行业场景上线混合双轨语音 AI 后的年化净收益对比

```chart
{
  "data": {
    "values": [
      { "industry": "1. Telecom 5G BSS & Rerate (#692)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 4740 },
      { "industry": "2. Insurance FNOL & Guidewire (#685)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 6850 },
      { "industry": "3. Pharma MedInfo & PSP Hub (#699)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 5840 },
      { "industry": "4. Global Travel OTA & TMC (#683)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 5490 },
      { "industry": "5. Wealth Dual-Record & Whisper (#689)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 5810 },
      { "industry": "6. Enterprise IT & Intune Heal (#690)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 5720 },
      { "industry": "7. Retail Store ATP & BOPIS (#688)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 4950 },
      { "industry": "8. Commercial Bank & POS (#697)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 4650 },
      { "industry": "9. Healthcare FHIR & Prep (#682)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 4040 },
      { "industry": "10. Electric/Water AMI Utility (#698)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 4900 },
      { "industry": "11. Enterprise HR STAR & Workday (#684)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 4200 },
      { "industry": "12. Retail Banking & Card (#681)", "metric": "Annual Net Value (USD Thousands)", "valueUsdK": 2460 }
    ]
  },
  "semantic_types": {
    "industry": "Category",
    "metric": "Name",
    "valueUsdK": "Amount"
  },
  "chart_spec": {
    "chartType": "Bar Chart",
    "title": "Enterprise Hybrid Voice AI Generates $2.46M to $6.85M Annual Net Value Across 12 Core Verticals",
    "subtitle": "Normalized annual labor savings, revenue retention & compliance loss avoidance (USD Thousands)",
    "encodings": {
      "x": "industry",
      "y": "valueUsdK",
      "color": "metric"
    }
  }
}
```

### 5.2 7-Card 4:5 里程碑 #700 基准评估报告摘要（`CAPSTONE-BIBLE-700-01`）

| Card 编号 | 卡片标题（Headline-as-Finding） | 核心量化指标与架构验证结论（`measured` / 700 篇全库收官基准） |
| :--- | :--- | :--- |
| **Card 1 (`1/7`)** | **Overview & Workbench**：700 篇双语选型指南确立“310ms 共情快轨 + `<15ms` 锁定 SSML 稳轨”企业黄金标准 | 覆盖 12 大主流行业、5 层标准参考架构与 3 大 FinOps 成本拐点。 |
| **Card 2 (`2/7`)** | **Scenario Deep Dive**：3 轮音频上下文蒸馏省 `63.8%` Token + 通话中 `<400ms` 推卡省 `42 秒` 通话时长 | 彻底攻克原生端到端语音大模型“长通话账单爆炸”与“纯语音报地址/卡号易错”两大顽疾。 |
| **Card 3 (`3/7`)** | **Full Evaluation Matrix**：2026 四大语音路线与四大托管底座全量评分卡 | 混合双轨实现 `99.8%` 合规质检通过率、`97.8%` 工具调用准确率与 `0.00%` 发版掉线率。 |
| **Card 4 (`4/7`)** | **Under the Hood**：确定性总门控函数 `evaluateEnterpriseVoiceCapstone700Guard` | 校验 `sharedCnvHybridAnd3TurnCompactionActive`、`inCallRichCardAndZeroRepeatSipReferEnabled`、`stereoAutoQaNightPtuAndCiFlywheelActive` 等。 |
| **Card 5 (`5/7`)** | **Robustness Check**：500 路声学仿真 CI、`<80ms` 反深伪活体 `PAD` 与 `Turn_Epoch_ID` 防脏写全量回归 | 拦截 `99.6%` 深伪语音克隆攻击与 `100%` 打断改口后的后台幽灵脏写。 |
| **Card 6 (`6/7`)** | **Latency Scaling**：`T-300ms` 投机预取 RAG 与同区域 `<2ms` 部署支撑万路并发下 `310ms / 580ms` P95 响应 | 夜间闲置 `PTU` 填谷批处理以 `$0.006/min` 完成 100% 录音质检。 |
| **Card 7 (`7/7`)** | **My Take**：给企业 CXO 与解决方案架构师的十条上线铁律 | ✅ 快慢同音色、3 轮必压缩、算账靠外部、发卡不挂机、缩容看会话、夜间跑质检。 |

---

## 🛠️ 六、企业实时语音 AI 项目上线十项终极验收总表（Master Go-Live Checklist）

- [ ] **1. 共享 `CNV` 音色 `<15ms` 快慢双轨切换**：验证自由对话走 `310ms` 原生 S2S，遇金额/利率/药量/法定条款 `<15ms` 切同一音色锁定 `SSML` 稳轨（`0.00%` 改词）。
- [ ] **2. 原生 S2S 3 轮滑动窗口音频转文本蒸馏**：确认第 4 轮前历史音频帧已压缩为 40-Token 结构化文本，长通话成本下降 **`>= 60%`**。
- [ ] **3. 严禁大模型心算（Zero-LLM-Math）与 `Turn_Epoch_ID` 写栅栏**：所有保费、利率、账单差额与退改费 `100%` 由外部确定性引擎计算，且客户中途打断改口时旧轮次写请求 `100%` 被作废。
- [ ] **4. 级联稳轨 `T-300ms` 投机预取 RAG 与首逗号微切片 TTS**：确保稳轨检索耗时隐藏在句末前，P95 首音延迟 **`<= 600ms`**。
- [ ] **5. 通话不断线 `<400ms` 手机推卡与 `<85ms` 点击唤醒语音**：地址、选座与 `FaceID / 微信` 支付走同屏卡片协同，座机固话 `<40ms` 自动回退北约音标复诵。
- [ ] **6. 前置 SBC 拦截与 `<150ms` 零复述热转接（`0ms SIP REFER`）**：确认转人工时弹屏已核身摘要卡并立即释放 AI 媒体通道（人工通话期间 AI 过路费为 `$0`）。
- [ ] **7. `KEDA active_voice_sessions` 扩缩与 `3600s SIGTERM` 优雅排空**：验证日间发版或晚间缩容时在途活体通话掉线率为 **`0.00%`**。
- [ ] **8. `<80ms` 声码器反深伪活体检测（`PAD`）与高危操作带外硬件锁**：严禁纯语音重置 `MFA`、换发 `eSIM`、修改工资卡或放行对公电汇。
- [ ] **9. 生命与财产安全首秒 `<80ms` 越权抢占**：胸痛卒中、燃气臭鸡蛋味、车辆涉水熄火、丢卡盗刷首句零菜单抢占处置。
- [ ] **10. 双声道 `Fast Transcription (RTF 0.057)` + 夜间闲置 `PTU` 100% 全量质检飞轮**：每晚以 `$0` 增量 LLM 成本完成工具 JSON 与播报文本对账，并将失败通话自动转入 500 路声学 CI。
