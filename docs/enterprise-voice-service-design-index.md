# 企业语音服务设计导读

> **中文** | [English](enterprise-voice-service-design-index.en.md) · [三分钟H5导读](../site/service-design/index.zh-CN.html)

这组独立FAQ面向企业Cloud & AI Solution Architect，按客户问题组织，不按底层协议或历史阶段编号组织。

| 客户问题 | 选型FAQ | 关键证据 |
| --- | --- | --- |
| 怎样让客户随时补充，又不让后台把事情办错？ | [全双工委派、Realtime与受控级联](service-desk-duplex-delegation-selection-faq.md) | 官方职责/会话计量；慢工具等待与容量预算 |
| 支持多语种，为什么还需要语言路由与容量？ | [多语种完整业务路径](multilingual-helpdesk-route-capacity-selection-faq.md) | LID与新识别路径差异；逐语言资格和容量 |
| 大促买预留并发还是临时burst？ | [高峰容量与整通计量](voice-peak-burst-reserve-economics-selection-faq.md) | 20次合成来电回放；整通打标与超额面积分开 |
| 同一品牌音色怎样覆盖原生对话和TTS？ | [品牌音色连续性](enterprise-brand-voice-continuity-selection-faq.md) | 资产类型/API资格；输出分钟与连接分钟分账 |

**阅读顺序**：先看每篇结论与三问，再看参考架构和决策矩阵；需要报价时再替换第⑤节假设，最后用第⑥节Checklist做客户PoC验收。

所有例子均为**synthetic**。没有云端模型调用、实际电话、真人音色、音质评分或语音时延实测；`null`不能解读为零。每篇提供双语FAQ、可执行本地模型、封存JSON和双语7-Card。

复现使用仓库现有Node依赖：运行各`experiments/voice-service-design/*-report.mjs`生成报告，再用`experiments/voice-application-selection/render.mjs <report.json> <cards.html>`渲染；运行`node --test experiments/voice-service-design/*.test.mjs`核对本地模型与实际卡片。卡片遵循[共享视觉规范](https://github.com/turbo998/benchmark-harness-engineering/blob/main/docs/research/visual-report-card-format.md)，缺测性能不画虚构概率或时延条，不冒充模型benchmark。

官方来源核验日期为2026-12-31；合同、租户准入、真实语言效果及完整价格需要在采购前重新确认。AI辅助编写，架构/采购须人工评审。
