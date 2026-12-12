# 迁移与检查

## 迁移一张现有页面

1. 选一条能重复执行的业务路径，例如筛选记录、打开详情、返回列表。记录一次桌面和窄屏操作结果。
2. 引入 Foundation 的 Token 和组件 CSS，在页面容器设置 `pr-app`、`data-palette` 和 `data-theme`。先映射背景、文字、边框和状态，再替换按钮、输入、表格。
3. 沿用原有字段名、表单事件、路由和数据来源。将局部主题交给 `ThemeScope` 即可，对照两种外观时让它们读取同一份业务数据。
4. 重新执行选定路径，检查切换外观后的筛选、焦点和表单值，在手机宽度下检查主要操作是否可到达。

## 运行检查

从干净的克隆开始，在仓库根目录安装依赖并构建一次。首次运行浏览器验证时需要安装测试用的 Chromium。

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm exec playwright install chromium
pnpm check
pnpm check:studio
pnpm check:styles
pnpm check:templates
```

三个 `check:` 浏览器命令默认打开本地文件。`check:studio` 验证主题、组件状态和仪表盘布局，`check:styles` 验证十一种版式与十六种外观的 176 种组合，`check:templates` 验证框架页面导航、表单和状态保留。使用已有的 Chrome 时可以把环境变量 `PRISM_BROWSER_CHANNEL` 设为 `chrome`。

要验证 HTTP 入口，在一个终端运行 `pnpm dev`，在另一个终端执行以下命令。

```sh
pnpm check:studio http://127.0.0.1:4173/
pnpm check:styles http://127.0.0.1:4173/
pnpm check:templates http://127.0.0.1:4173/
pnpm audit:page "http://127.0.0.1:4173/examples/frameworks/react/index.html#data"
```

`audit:page` 可一次传入多个页面 URL 或 HTML 文件路径，在 320、768、1440 像素检查整页横向溢出、一级标题、交互控件的可访问名称及脚本异常。结果标注页面与宽度，有发现时返回非零退出码。键盘操作顺序、复杂图表阅读和业务正确性需结合具体页面验证。

## 更新已有项目

起步项目保留生成时使用的 Luminous Verse 包版本。在新目录用目标版本重新生成同框架起步项目，对照 `packages/foundation` 和适配器的变更，再将需要的更新带回业务仓库。用原来的业务路径和检查命令复验。
