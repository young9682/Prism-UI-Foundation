# 开始使用 Luminous Verse

Luminous Verse 提供八套深浅配色、十一种视觉预设，以及 HTML、React 和 Vue 3 页面。要看组件在不同屏宽下的效果，可以运行 Studio。要在新项目里使用同一套组件，可以从独立起步项目开始。

## 运行 Studio

首次使用时，先克隆公开仓库，再安装锁文件中记录的依赖。已验证的环境为 Node.js 26.14.0 和 pnpm 12.26.0。

```sh
git clone https://github.com/young9682/luminous-verse.git
cd luminous-verse
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` 构建适配器、框架模板和文档，再在 4173 端口启动预览。运行后可从三个入口进入。

| 本地入口 | 用途 |
| --- | --- |
| [Studio](http://127.0.0.1:4173/studio/) | 对照主题、组件和布局，打开六个业务模板 |
| [CloudOps](http://127.0.0.1:4173/) | 操作仪表盘、趋势图和事件详情 |
| [文档站](http://127.0.0.1:4173/guide/) | 阅读和搜索接入指南 |

克隆后，直接打开 `index.html`、`studio/index.html` 或 `examples/open-day/index.html` 也能体验原生 HTML 示例。React 和 Vue 模板需要先执行 `pnpm build:examples` 或 `pnpm dev`。修改框架组件或模板后，再次执行 `pnpm build:examples` 并刷新页面。编辑文档时，`pnpm docs:dev` 可启动带热更新的文档服务。

## 初始化一个项目

从 Luminous Verse 仓库运行其中一个命令。目标可以位于仓库外，工具会在写入前检查目标文件。

```sh
pnpm init:page ../my-site --framework html
pnpm init:page ../my-react-app --framework react
pnpm init:page ../my-vue-app --framework vue
```

HTML 项目可以直接打开 `index.html`。React 和 Vue 项目包含独立的 pnpm 工作区、Foundation 和所选适配器。在目标目录运行 `pnpm install`、`pnpm dev` 进行开发，运行 `pnpm build` 验证类型并构建可部署页面。三个起步页都提供能操作的颜色模式切换和容量表，也都带有指向自己源文件的项目级 `prism-frontend` Skill。

### 发布到子路径

React 和 Vue 起步项目部署在域名根路径 `/` 时，直接运行 `pnpm build`。如果要部署到 `/project/` 这样的子路径（例如 GitHub Pages 项目站点），在生成的项目目录运行：

```sh
pnpm build --base=/project/
```

将 `/project/` 换成实际发布路径，并把 `dist/` 的内容发布到该路径。若直接使用默认构建，页面仍会从域名根路径加载 JS 和 CSS。

[Studio 工作台](./studio.md) · [组件接入](./integration.md) · [业务模板](./templates.md) · [迁移与检查](./migration.md)
