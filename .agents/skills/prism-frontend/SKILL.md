---
name: prism-frontend
description: 在 Prism UI Foundation 项目中为监控面板、数据表格和后台页面应用四套深浅主题、可复用组件和响应式布局，使用 Design System Studio 核对实际页面。
metadata:
  author: young86
---

# Prism 页面

设计值维护在 [Token 源文件](../../../packages/foundation/tokens.json)。页面加载 [生成的主题 CSS](../../../packages/foundation/tokens.css) 和 [基础组件](../../../packages/foundation/components.css)。在 [Studio](../../../studio/index.html) 里可以查看每种外观的实际值和组件样例。

- 在同一元素上设置 `data-palette`（`graphite`、`cloud`、`sage`、`midnight`）和 `data-theme`（`light`、`dark`）。默认使用石墨深色。[主题核心](../../../packages/foundation/theme.ts) 可应用局部主题或管理整页偏好。使用语义变量设置文字、边框、面板和选中态，图表系列使用 `--pr-chart-*`。切换外观时保留当前环境、时间范围和所选记录。
- 让主数据图或表格占较宽的一列。为侧栏面板选择与主内容相关的容量或资源数据。桌面并排时对齐上下边界，手机按信息优先级排成单列。可以参考 [示例网格](../../../demo/layout.css)。
- 状态同时给出文字，进度条同时给出数值。需要精读的图表支持键盘定位和数值提示。页面在两种模式和窄屏下均应能读到完整数据。
- 修改 Token 或主题核心后运行 `pnpm build` 和 `pnpm check`。在 Studio 的 Layouts 页通过真实仪表盘比较不同宽度和布局。Inspect capacity 可以定位到容量卡，桌面行对齐模式下可直接读取它与事件表的底边差值。
