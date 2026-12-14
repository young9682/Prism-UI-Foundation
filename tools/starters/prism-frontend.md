---
name: prism-frontend
description: 在当前 Luminous Verse 起步项目中使用主题和组件搭建页面、迁移已有界面并检查响应式和键盘交互。
metadata:
  author: young86
---

# Luminous Verse 页面

项目来自 Luminous Verse {{version}}。沿用[当前页面入口]({{entry}})的框架和事件处理方式，先读[主题变量]({{foundation}}/tokens.css)与[公共组件样式]({{foundation}}/components.css)。

- 配色用 `data-palette`，深浅用 `data-theme`，二者设在同一元素。配色有 `graphite`、`cloud`、`sage`、`midnight`、`kiln`、`signal`、`twilight` 和 `malachite`。原始深浅模板共用 `standard` 预设。在切换外观时保留筛选、输入和所选记录。
- 迁移现有页面时，记录一次可重复的操作，先调整颜色和布局，再移入组件，最后沿原路径验证表单和导航。管理页优先保证表格、表单和主要操作在窄屏可到达。
- 仪表盘的主图表或数据表占较宽列。桌面并排时，对齐同一行相关面板的上下边界，不强制独立或通栏面板等高。手机按信息优先级排成单列，保持视觉、DOM 和键盘焦点顺序一致。用长表和短侧栏在 1280 与 390 像素宽度验证。
- 在 320、768 和 1440 像素宽度检查横向溢出、控件名称与焦点。用键盘操作实际表单并验证状态反馈。需要批量检查页面时，可在 Luminous Verse 源仓库运行 `pnpm audit:page` 并传入各页面地址。
- {{verify}}
