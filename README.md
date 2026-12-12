# Luminous Verse

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

**十一套视觉预设，八套深浅配色，六个业务模板。**

Luminous Verse 为 **HTML、React 19 和 Vue 3** 提供可交互的设计工作台和业务模板。用同一份内容比较排版，用同一组数据检查图表和表格，再从选好的模板开始搭建自己的页面。

[快速开始](#快速开始) · [六种版式](#同一场开放日六种版式示例) · [业务模板](#六个业务模板) · [组件接入](docs/integration.md) · [迁移与检查](docs/migration.md)

![CloudOps 深色监控仪表盘与浅色实验室开放日邀请页并排展示](output/playwright/readme-preview.png)

## 风格图册

原始 CloudOps 深浅布局归入 `standard`。从 Studio 顶部的 **Style gallery** 进入图册，按风格浏览推荐页，或者固定同一页面并排试用两种预设。React 和 Vue 模板需先构建。

[本地风格图册](http://127.0.0.1:4173/studio/collection.html) · [对照两套仪表盘](http://127.0.0.1:4173/studio/collection.html?preset=standard&compare=spectrum&page=dashboard) · [全部预设与配色](docs/studio.md)

![Luminous Verse 十一套视觉预设的应用实机图](output/playwright/presets.png)

## 快速开始

**只想看效果？** 下载或克隆仓库后，用浏览器打开 `studio/index.html`。配色、仪表盘和开放日示例都能离线体验。也可以直接打开根目录的 `index.html` 操作 CloudOps。

**需要 React、Vue 模板和本地文档？** 准备好 Git、Node.js 和 pnpm，运行以下命令。

```sh
git clone https://github.com/young9682/luminous-verse.git
cd luminous-verse
pnpm install --frozen-lockfile
pnpm dev
```

启动后打开 [Studio](http://127.0.0.1:4173/studio/) · [CloudOps](http://127.0.0.1:4173/) · [本地文档](http://127.0.0.1:4173/guide/)。这些链接都指向你的电脑。

已有旧版仓库的本地副本？在仓库根目录运行 `git remote set-url origin https://github.com/young9682/luminous-verse.git` 即可更新远端地址。已有的 `@prism-ui/*` 导入路径保持不变。

## 同一场开放日，六种版式示例

先看下图里的日期 **20**。瑞士国际主义把它放在单独的一列，向下就是时间和报名入口。浪漫主义让标题落在照片的暗部，日期跟在邀请文字之后。古典主义把标题、椭圆照片和日期放在同一条中轴线上。

![同一张光学工作台照片在瑞士国际主义、浪漫主义、自然主义、现代主义、古典主义和装饰艺术中的六种排法](output/playwright/visual-styles.png)

在 **Styles** 里打开 **Compare**，再点 **Grayscale**，试试看去掉颜色后，你最先看到的是标题、照片还是日期。选好一个参观场次后，切换版式仍能看到相同的选择。

[本地并排对照](http://127.0.0.1:4173/studio/?palette=sage&mode=light&style=swiss&compare=romanticism#styles) · [共享页面结构](examples/open-day/open-day.js) · [版式 CSS](packages/foundation/editorial.css) · [光学工作台照片来源 NIST](https://www.nist.gov/image/optical-table)

## 从配色到仪表盘

| 配色 | 主色与底色 | 参数 |
| --- | --- | --- |
| Graphite | 海军蓝、石墨灰、蓝紫 | `graphite` |
| Cloud Light | 银灰、石板蓝 | `cloud` |
| Sage Studio | 暖象牙白、鼠尾草绿 | `sage` |
| Midnight Terminal | 炭黑、翡翠绿 | `midnight` |
| Kiln | 亚麻、陶土 | `kiln` |
| Signal | 米白、三原色 | `signal` |
| After Dark | 暗紫、冰青、玫红 | `twilight` |
| Malachite | 孔雀绿、杏金 | `malachite` |

八套配色都支持 **Light / Dark**。每种外观共用 38 个语义变量。在 **Foundations** 搜索 `chart-`，点击色块就能复制图表变量。切到 **Components**，可以用同一组颜色检查表单、用量条和事件优先级。

| [CloudOps · 深色](output/playwright/graphite-dark.png) | [CloudOps · 浅色](output/playwright/graphite-light.png) |
| --- | --- |
| ![石墨深色仪表盘](output/playwright/graphite-dark.png) | ![石墨浅色仪表盘](output/playwright/graphite-light.png) |

在 **Layouts** 选择 **Desktop → Aligned rows → Inspect capacity**，预览区会显示事件表和容量卡的底边差值。切到 **Phone** 查看单列顺序，再用左右方向键逐点读取趋势图。

[Studio 操作指南](docs/studio.md) · [布局预览截图](output/playwright/studio-layout-sage.png) · [设计变量源文件](packages/foundation/tokens.json)

## 六个业务模板

在 [本地模板目录](http://127.0.0.1:4173/studio/#templates) 选择页面，当前配色和深浅模式会一起带过去。

| 技术 | 页面与源码 | 可以试的操作 |
| --- | --- | --- |
| HTML | [监控仪表盘](index.html) | 切换环境和时间范围，查看曲线读数与事件详情 |
| React 19 | [服务目录](examples/frameworks/react/DataManagement.tsx) | 搜索 `Messaging`，再按健康状态筛选 |
| React 19 | [服务详情](examples/frameworks/react/Detail.tsx) | 关注服务、检查容量，返回列表查看之前的筛选 |
| Vue 3 | [团队工作区](examples/frameworks/vue/Workspace.vue) | 添加成员，修改角色，检查重复邮箱提示 |
| Vue 3 | [设置](examples/frameworks/vue/Settings.vue) | 保存时区，回到团队页查看变化 |
| Vue 3 | [账户](examples/frameworks/vue/Authentication.vue) | 使用页面提供的演示码注册、登录和退出 |

模板使用本地示例数据。账户页只演示交互流程。接入真实应用时，身份校验、权限和数据读写需要由自己的服务端处理。[模板与数据入口](docs/templates.md)

## 生成自己的项目

在仓库根目录运行以下命令，生成独立的 React 项目。

```sh
pnpm init:page ../my-console --framework react
cd ../my-console
pnpm install
pnpm dev
```

将 `react` 换成 `vue` 可生成 Vue 3 项目。选择 `html` 时，只需执行第一条命令，随后直接打开生成的 `index.html`。每个项目都附带指向自身源码的 [prism-frontend Skill](.agents/skills/prism-frontend/SKILL.md)。

已有项目可以从 [组件接入指南](docs/integration.md) 开始。在 Luminous Verse 仓库运行 `pnpm check` 检查类型和颜色对比度，或用 `pnpm audit:page` 检查页面在三种宽度下的横向溢出、控件名称和脚本异常。[完整验证步骤](docs/migration.md)

## 许可证

Luminous Verse 的原创代码、模板与图形采用 [Apache License 2.0](LICENSE)，允许商用、修改和再分发。再分发时请附上许可证，保留适用的版权与 [NOTICE](NOTICE) 声明，并在修改过的文件中显著标明改动。

内置字体和开放日照片的许可与来源见[第三方素材说明](THIRD_PARTY_NOTICES.md)。

Copyright © 2026 young86
