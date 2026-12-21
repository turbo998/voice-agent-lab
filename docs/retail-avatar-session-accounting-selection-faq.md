# 门店语音数字人选型：静音、待机、关视频、停播与结束会话不是一回事

> **中文** | [English](retail-avatar-session-accounting-selection-faq.en.md) · 2026-12-22核验。AI辅助方案研究；本地累计用量与费率为synthetic，不访问真实媒体/账单。首帧、音色、延迟与费用**未实测**。

## 📌 ① 核心结论速览

**先约定服务生命周期，再比较数字人分钟价。** 门店无人时隐藏视频组件、客户静音、Avatar说完一句，都不证明语音/视频服务已停止计费。真正结束要关闭对应服务、核对结束结果与最终用量；未知关闭不提前释放预算。

还要分清**客户摄像头输入视频**和**数字人输出视频**。GPT-Live/Gemini的视频输入不是Avatar输出服务；Azure TTS Avatar是文本驱动合成；LiveKit Avatar插件通常作为独立participant接收Agent音频并输出同步音视频。[1–4] 不假设任意原生语音流都能直接驱动任意Avatar。

**本班能力变化核验**：上一班整理的Gemini Duplex资料仍将standby标为coming soon；本班官方页面已给出WebRTC standby配置和`media.standby/media.active`事件，WebSocket支持仍待后续。[3] 这是当前文档边界变化，不是本账户已开通或本项目实测。旧报告按其访问日期保留，不静默改写封存证据。

## 🎯 ② 客户与架构师Q&A

### Q1：顾客离开屏幕，我把麦克风mute，为什么还可能收费？

是否进入低费率状态取决于供应商会话配置/事件，不是本地音量或画面可见性。OpenAI文档明确mute仍可保持active，等待后端时也可计active；停止分享摄像头不会自动关闭语音会话。[2]

产品应有清晰的“结束本次交互”，按需关闭Avatar、语音与后端任务。自动闲置策略需要业务定义与实际用户体验验证，不能靠always-on摄像头识别人脸/身份来省成本。

### Q2：同一个会话每隔几秒报累计用量，要逐次相加吗？

不能。累计100秒、随后累计150秒，已知用量是150秒不是250秒。为每个真实服务会话ID记录序号、累计分桶、终止状态与最终usage；重复事件幂等，乱序旧快照明确忽略，同序矛盾或累计回退应报错核对。

分桶定义由产品适配器负责：audio-only、带输入视频、standby应互斥；若供应商“audio total”包含video，先转换口径，不能原样相加。没有最终用量时已知费用不是完整账单，模型/工具/Avatar可能另计。

### Q3：Azure、原生语音+Avatar插件、托管数字人怎样选？

需要审定品牌文案时优先验证Azure TTS Avatar/Voice Live支持的实际组合；自然双工对话加独立Avatar时核对所选插件SDK、音频注入、停止、首帧和同步接口。LiveKit文档说明Avatar worker会另发音视频，应用需避免同时又播放普通Agent音频造成双声。[4]

Azure文档提示完成后主动`close()`避免额外费用，并给出idle/连接自动断开与重连说明。[1] 这些不是客户SLA。托管平台可减少运行代码，但所有实际服务腿、重连、音色许可和并发仍应完整报价。

## 🧭 ③ 生命周期决策与参考架构

![官方Azure图标的数字人生命周期参考](../site/workflows/lifecycle-architecture.zh-CN.svg)

该图是Azure文本驱动Avatar参考路线，不宣称把GPT-Live音频直接接入Azure TTS Avatar。替代路线按真实插件能力验证。[官方图标许可](../assets/vendor/azure-v25/NOTICE.txt)。

```mermaid
flowchart TD
  A["用户暂停或离开"] --> B{"供应商确认进入standby？"}
  B -- 是 --> C["按该产品真实standby用量计量"]
  B -- 否 --> D["仍按active或明确关闭流程"]
  C --> E{"本次服务结束？"}
  D --> E
  E -- 是 --> F["关闭语音/Avatar，处理后端在途工作"]
  F --> G{"实际终止与最终usage均确认？"}
  G -- 否 --> H["保留待结算/uncertain，查询原会话"]
  G -- 是 --> I["幂等结算，不重复相加累计值"]
```

```mermaid
sequenceDiagram
  participant U as 门店页面
  participant V as 语音服务
  participant A as Avatar服务
  participant L as 用量台账
  U->>V: 用户静音
  V-->>L: 仍active，非自动standby
  U->>V: 按支持机制结束会话
  U->>A: 关闭Avatar连接
  V-->>L: 结束状态，最终usage可能稍后到达
  L->>L: 未完整对账前保留待结算
  V-->>L: 同会话最终累计用量
  L->>L: 替换累计总数，幂等结算
```

## 📊 ④ 方案横向矩阵

| 维度 | Azure TTS Avatar/受支持Voice Live组合 | 原生语音+独立Avatar插件 | 全托管商业数字人 |
| --- | --- | --- | --- |
| 接入边界 | 文本/支持的语音集成；核对资源与浏览器 | 型号视频输入与Avatar输出分开，验证音频驱动 | 看实际web/App/电话与服务端组合 |
| 首帧/首字/自然度 | 未测；首帧、可听首音与同步分别采集 | 未测；插件join与视频ready可能晚于语音 | 未测；宣传延迟不代替门店链路 |
| 话术可控性 | 审定文本易复核，业务事实仍另查 | 开放对话+受控片段，双输出需互斥 | 实际受控播放与停止接口验收 |
| 工具/生命周期 | 语音、Avatar、业务任务分开关闭/对账 | 多provider、worker与后端分别管理 | 平台代运行，不保证所有腿同时停止 |
| 可观测性 | 服务ID、结束、实际累计usage、重连 | 每层独立计量，避免重复音视频播放 | 导出完整usage/终止证据与账单核对 |
| 成本 | 语音/Avatar、定制声音、训练/托管等实际报价 | 会话/视频输入/Avatar输出/后端与传输 | 平台套餐、模型、并发、品牌与内容费用 |
| 运维难度 | 支持组合内较少集成，仍需业务治理 | 最大灵活性，多层故障/计费边界 | 快速集成但受闭源产品能力约束 |

## 🧪 ⑤ 每万分钟、延迟与结算预算

**synthetic而非报价**：共10,000建模连接分钟，active7,000×$0.10、供应商确认standby3,000×$0.02、另计Avatar4,000分钟×$0.12、后端$150、运行$200、人工$500、固定$300，合计**$2,390**。这里假设所选产品支持这些计费模式/组合；不能直接当Azure或其他提供商套餐。

若实际不支持standby、那3,000分钟仍按active，则增量`3,000×(0.10−0.02)=$240`。这只说明计费状态的重要性，不证明切换后的用户体验等效。税、内容制作、音色/形象许可、硬件与未包含带宽另列。

**合成启动预算**：会话创建600ms、Avatar就绪900ms、受控首音300ms；可并行的创建按真实依赖设计，不直接把“隐藏等待”算性能提升。记录点击开始→首帧、问题结束→首音、stop→服务终止、终止→最终usage四条时间线，实际值均未测。

50台屏在线、40%在互动，仅是20活跃交互的示例均值；如果Avatar服务仍保持50连接，不能按20替代账单/配额。模型会话、Avatar participant、视频订阅、后端任务均独立规划。

[累计用量模型](../experiments/enterprise-voice-workflows/lifecycle.mjs)与[交互工作台](../site/workflows/lifecycle.html)验证重复/乱序、回退计数、unknown、ended待最终usage、final结算。**真实供应商最终用量与财务结算契约需单独适配**，不假设所有产品都有同样序号或终止字段。

[中文7-Card合成证据](../site/workflows/lifecycle-cards.zh-CN.html) · [English](../site/workflows/lifecycle-cards.html)：固定业务样例与预算，不是模型实测。

## 🛠️ ⑥ 售前与上线验收Checklist

- [ ] 输入摄像头与输出Avatar分开描述/计费，不把voice video支持当数字人。
- [ ] 所选语音/Avatar/SDK组合实际支持音频驱动、打断、首帧与停止。
- [ ] static/mute/hidden/standby/ended有不同状态，按真实供应商事件核对。
- [ ] 用户结束会关闭实际资源，不只移除页面DOM。
- [ ] 后端任务取消/继续与媒体结束分开定义。
- [ ] 累计用量替换不叠加，重复幂等，矛盾/回退显式告警。
- [ ] unknown终止不提前释放，最终usage缺失保持待对账。
- [ ] 避免Avatar与普通Agent双音频播放。
- [ ] active、standby、视频、后端、定制音色与许可完整报价。
- [ ] 门店噪声、实际终端、长时闲置、重连与集中启动后再承诺SLA。

### 官方来源与变化记录

1. [Azure realtime TTS Avatar及close说明](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/text-to-speech-avatar/real-time-synthesis-avatar)。
2. [GPT-Live成本、mute与最终usage](https://developers.openai.com/api/docs/guides/voice-latency-cost?api=live)。
3. [Gemini Duplex当前standby与计费范围](https://aistudio.google.com/docs/models/gemini-live-duplex-1#standby-billing)。
4. [LiveKit Avatar插件/participant机制](https://docs.livekit.io/agents/models/avatar/)。

> 2026-12-22复核。上一班[历史FAQ](native-managed-speech-business-routing-selection-faq.md)中的coming-soon描述仅代表当时访问状态。本轮不把文档变化冒充已测试能力。Azure价格/地区/资源支持需以[当前报价](https://azure.microsoft.com/pricing/calculator/)和产品条款复核。
