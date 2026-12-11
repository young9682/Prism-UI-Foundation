---
name: prism-frontend
description: 在 Prism UI Foundation 项目中为监控面板、数据表格和后台页面应用 Prism Graphite 的深浅主题、可复用组件和响应式布局。
metadata:
  author: young86
---

# Prism Graphite 页面

视觉来源以仓库中的 [主题变量](../../../packages/foundation/tokens.css) 为准。[基础组件](../../../packages/foundation/components.css) 提供面板、控件、分段选择、徽标、表格和进度条。[CloudOps 示例](../../../index.html) 演示它们在同一张页面上的组合。

- 在同一份业务标记上应用 `data-theme`。使用语义变量设置文字、边框、面板和选中态，图表系列使用 `--pr-chart-*`。保留当前环境、时间范围和所选记录的状态。
- 让主数据图或表格占较宽的一列。为侧栏面板选择与主内容相关的容量或资源数据。桌面并排时对齐上下边界，手机按信息优先级排成单列。可以参考 [示例网格](../../../demo/layout.css)。
- 状态同时给出文字，进度条同时给出数值。需要精读的图表支持键盘定位和数值提示。页面在两种模式和窄屏下均应能读到完整数据。
- 修改主题后在仓库根目录执行 `pnpm check`。检查改动页面两种外观的文字层级、图线清晰度和卡片边界。
