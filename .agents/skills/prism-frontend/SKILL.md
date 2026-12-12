---
name: prism-frontend
description: 使用 Luminous Verse 初始化 HTML、React 或 Vue 页面，迁移和检查已有界面，复用监控、管理和内容模板，在 Studio 核对主题与布局。
metadata:
  author: young86
---

# Luminous Verse 页面

设计值维护在 [Token 源文件](../../../packages/foundation/tokens.json)。页面加载 [生成的主题 CSS](../../../packages/foundation/tokens.css) 和 [基础组件](../../../packages/foundation/components.css)。在 [Studio](../../../studio/index.html) 里可以查看每种外观的实际值和组件样例。

- 在同一元素上设置 `data-palette`（`graphite`、`cloud`、`sage`、`midnight`）和 `data-theme`（`light`、`dark`）。默认使用石墨深色。[主题核心](../../../packages/foundation/theme.ts) 可应用局部主题或管理整页偏好。使用语义变量设置文字、边框、面板和选中态，图表系列使用 `--pr-chart-*`。切换外观时保留当前环境、时间范围和所选记录。
- 内容页可引入 [版式 CSS](../../../packages/foundation/editorial.css)，在 `.pr-edition` 容器上设置 `data-style`。六种可选值为 `swiss`、`romanticism`、`naturalism`、`modernism`、`classicism`、`art-deco`。保持 DOM 和内容稳定，利用容器宽度控制换列与图像取景。[开放日模板](../../../examples/open-day/open-day.js) 展示了标题、照片、日期、报名和日程的对应结构。
- 让主数据图或表格占较宽的一列。为侧栏面板选择与主内容相关的容量或资源数据。桌面并排时对齐上下边界，手机按信息优先级排成单列。可以参考 [示例网格](../../../demo/layout.css)。
- 状态同时给出文字，进度条同时给出数值。需要精读的图表支持键盘定位和数值提示。页面在两种模式和窄屏下均应能读到完整数据。
- 修改 Token 或主题核心后运行 `pnpm build` 和 `pnpm check`。在 Studio 的 Layouts 页通过真实仪表盘比较不同宽度和布局。Inspect capacity 可以定位到容量卡，桌面行对齐模式下可直接读取它与事件表的底边差值。
- 在 Studio 的 Styles 页选择同一配色，打开 Compare 和 Grayscale，查看两种风格中日期、标题、照片和报名入口的相对位置。运行 `pnpm check:styles` 检查独立入口、窄屏和键盘操作。

## 初始化、迁移与审查

- 初始化新项目时，在 Luminous Verse 根目录运行 `pnpm init:page <目标目录> --framework html|react|vue`，按项目语言选取一个框架值。框架项目在目标目录执行 `pnpm install` 和 `pnpm build`。[起步项目](../../../docs/index.md)
- 搭建业务页面时，先在 Studio 的 Templates 页运行最接近的模板。React 服务目录和详情、Vue 工作区、设置和账户均可单独打开。优先使用适配器的原生事件、表单和表格语义。[组件 API](../../../docs/integration.md) · [模板源文件](../../../docs/templates.md)
- 迁移时先记录并重走同一条业务路径，逐步映射语义颜色、控件和布局。审查时运行 `pnpm audit:page <页面地址或文件>`，再用键盘核对真实操作并验证业务状态。升级时对照新生成的同框架起步项目。[迁移与验证](../../../docs/migration.md)
