# 开始使用 Prism

Prism 提供四套深浅配色、六种内容页版式，以及 HTML、React 和 Vue 3 页面。要看组件在不同屏宽下的效果，可以运行 Studio。要在新项目里使用同一套组件，可以从独立起步项目开始。

## 运行 Studio

在仓库根目录执行以下命令。

```sh
pnpm install
pnpm dev
```

打开 `http://127.0.0.1:4173/studio/#templates` 选择业务页面。这个命令会构建适配器、模板和文档。修改组件或业务模板后运行 `pnpm build:examples`，刷新预览即可。修改本文档时，`pnpm docs:dev` 可启动带热更新的文档服务。

## 初始化一个项目

从 Prism 仓库运行其中一个命令。目标可以位于仓库外，工具会在写入前检查目标文件。

```sh
pnpm init:page ../my-site --framework html
pnpm init:page ../my-react-app --framework react
pnpm init:page ../my-vue-app --framework vue
```

HTML 项目可以直接打开 `index.html`。React 和 Vue 项目包含独立的 pnpm 工作区、Foundation 和所选适配器。在目标目录运行 `pnpm install`、`pnpm dev` 进行开发，运行 `pnpm build` 验证类型并构建可部署页面。三个起步页都提供能操作的颜色模式切换和容量表，也都带有指向自己源文件的项目级 `prism-frontend` Skill。

[组件接入](./integration) · [业务模板](./templates) · [迁移与检查](./migration)
