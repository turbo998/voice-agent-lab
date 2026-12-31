# 企业语音：业务结果、数据治理与选型

**中文** | [English](README.en.md) | [学习册](../../site/outcomes/index.zh-CN.html)

本目录将未完成的早期离线规则草稿复核为 **2026-12-31 班研究**：客服持续解决、同传修订、陪练用途/删除、数字人当前报价、视觉售后权益和平台退出。纯函数只规划动作，不调用模型、不录音、不执行订单或删除数据。

```powershell
node --test experiments\voice-outcomes\model.test.mjs
node experiments\voice-outcomes\generate.mjs voice-durable-resolution
node experiments\voice-outcomes\validate.mjs
```

完整成本缺项保持 `null`；观察窗不完整时持续解决分母也为未知。重复联系是候选解决case的核对子集，不能用所有来电作复开数。回本计算只证明假设成本阈值，不证明质量/覆盖相同。更新生成记录会产生新时间戳与summary seal。

每题中英六段FAQ、3个Mermaid、官方图标SVG、交互H5和7张架构学习卡来自封存JSON；**卡片不是模型benchmark**。首可听音频/P95/质量/token未测，不绘制零值时延柱或虚构置信度。

H5只使用本地输入，无form、frame、外部自动请求或媒体捕获；脚本由SHA256 CSP许可。卡片无脚本，采用仓库既有900×1125离线渲染器。官方Azure图标按[NOTICE](../../assets/vendor/azure-v25/NOTICE.txt)原样使用；未绘制替代服务图标。

来源时间分观察、文档更新和真实release；Azure事实来自当前官方文档，但生产SLA/合同与真实语音须客户PoC。历史未发布提交不构成本班发布证据。
