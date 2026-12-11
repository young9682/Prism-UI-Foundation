# Prism UI Foundation

用同一套设计变量，可以搭出一张逐项读数的云监控仪表盘，也可以给一场实验室开放日排出六种版式。Prism 把这些页面放进可交互的 Studio，配套提供 **HTML、React 19 和 Vue 3** 起步项目，让你把选好的设计带回自己的应用。

[快速开始](#快速开始) · [六种风格总览](output/playwright/visual-styles.png) · [组件 API](docs/integration.md) · [业务模板](docs/templates.md)

![两个实际运行的 Prism 页面。左侧是石墨深色的 CloudOps 性能图和指标卡，右侧是鼠尾草浅色的瑞士国际主义开放日邀请页。](output/playwright/readme-preview.png)

## 快速开始

在装有 Git、Node.js 和 pnpm 的环境运行以下命令。项目已用 Node.js 26.14.0 和 pnpm 12.26.0 验证。

```sh
git clone https://github.com/young9682/Prism-UI-Foundation.git
cd Prism-UI-Foundation
pnpm install --frozen-lockfile
pnpm dev
```

服务启动后，进入 **Templates** 选择业务页面，或打开 **Styles** 把两种版式放在一起看。[本地模板目录](http://127.0.0.1:4173/studio/#templates) · [本地风格对照](http://127.0.0.1:4173/studio/?palette=sage&mode=light&style=swiss&compare=romanticism#styles)

如果只想先看效果，克隆后直接用浏览器打开根目录的 `index.html` 即可操作 CloudOps 仪表盘。配色、布局和开放日风格对照也可以从 `studio/index.html` 离线体验。

## 在 Studio 里试什么

| 想看什么 | 可以这样试 |
| --- | --- |
| 同一页换深浅色，内容是否还好读 | 在 **Foundations** 里轮流切换四套配色和 Light / Dark，查看文字、边框、图表的 38 个语义 Token，点击色块即可复制变量。 |
| 两张卡片的底边有没有对齐 | 在 **Layouts** 里选 Desktop 与 Aligned rows，点 **Inspect capacity**，看容量卡与事件表底边相差多少像素。再切到 Phone 查看两块内容的阅读顺序。 |
| 去掉颜色，还能认出版式吗 | 在 **Styles** 里对照瑞士国际主义和浪漫主义，打开 **Grayscale**。相同的日期、照片和日程，一版用日期列组织阅读，另一版让标题进入照片暗部。 |

开放日还提供自然主义、现代主义、古典主义和装饰艺术四个版本。图中的光学工作台照片来自 NIST。[工作台使用指南](docs/studio.md) · [照片出处](https://www.nist.gov/image/optical-table)

## 六个业务模板

| 实现 | 页面 | 可复用的交互 |
| --- | --- | --- |
| HTML | CloudOps 仪表盘 | 切换环境与时间范围，用键盘读取趋势图，查看事件详情。[示例源码](index.html) |
| React 19 | 数据管理、服务详情 | 搜索服务、按状态筛选、分页和关注服务。从详情返回时保留原来的筛选与页码。[React 模板](examples/frameworks/react) |
| Vue 3 | 团队工作区、设置、账户 | 添加成员、修改角色和工作区偏好，用演示码体验注册、登录与退出。[Vue 模板](examples/frameworks/vue) |

这些页面使用本地示例数据。两个框架适配器提供相同的七个组件，从主题容器、按钮和输入框，到表格和用量条都共用 Foundation 的样式。[接入现有项目](docs/integration.md)

## 生成自己的项目

在 Prism 仓库根目录运行以下命令，即可得到一个独立的 React 项目。

```sh
pnpm init:page ../my-console --framework react
cd ../my-console
pnpm install
pnpm dev
```

将 `react` 换为 `vue` 可生成 Vue 3 项目，换为 `html` 则可以直接打开生成的 `index.html`。三种起步项目都附带指向自身源文件的 `prism-frontend` Skill。[起步指南](docs/index.md) · [项目 Skill](.agents/skills/prism-frontend/SKILL.md)

开发时，`pnpm check` 检查类型和主题对比度。Playwright 检查覆盖布局、风格对照、键盘操作和模板交互，`pnpm audit:page` 也可检查你自己的页面。[迁移与验证](docs/migration.md)

作者为 young86。
