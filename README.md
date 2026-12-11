# Prism UI Foundation

Prism 提供四套深浅主题、38 个语义 Token、React 19 和 Vue 3 适配器。Studio 可以运行六种业务页面，也能用同一份「实验室开放日」内容比较六种视觉风格。[打开 Studio](studio/index.html) · [业务模板](studio/index.html#templates) · [六种风格总览](output/playwright/visual-styles.png) · [接入指南](docs/index.md)

| 主题 | 视觉方向 | `data-palette` |
| --- | --- | --- |
| Prism Graphite | 海军蓝、石墨灰、低饱和蓝紫 | `graphite` |
| Cloud Light | 银灰、石板蓝 | `cloud` |
| Sage Studio | 暖象牙白、鼠尾草绿 | `sage` |
| Midnight Terminal | 炭黑、翡翠绿 | `midnight` |

## 使用 Studio

- **Foundations** 可以按用途查看 Token，搜索变量名或色值，点击色块复制 CSS 变量。旁边的实物样例展示字体层级、间距、圆角、边框和阴影。
- **Components** 可以修改服务名称，点 Apply changes 在卡片上查看结果，也可以按优先级筛选示例表格。
- **Layouts** 嵌入实际的 CloudOps 页面。可以在行对齐、通栏表格和图表优先三种排列之间切换。Desktop、Tablet、Phone 分别使用 1280 × 800、820 × 1180、390 × 844 像素的内部视口。Fit 使用可用宽度，最窄模拟到 320 像素。预览底栏列出视口尺寸和显示缩放比例。点 Inspect capacity 可定位到容量卡，行对齐布局会显示它与事件表底边的实测差值。[鼠尾草浅色布局实测](output/playwright/studio-layout-sage.png)
- **Styles** 使用同一张光学工作台照片、活动文案和三场日程。点 **Compare** 后可选择第二种风格对照阅读，**Grayscale** 可以观察去色后的层级。宽屏左右并排，手机上下排列。通过 **Open page** 可单独体验任一版式。**Book a visit** 开启场次选择，选择仅在当前页面有效。[瑞士国际主义与浪漫主义对照](studio/index.html?palette=sage&mode=light&style=swiss&compare=romanticism#styles) · [独立活动页](examples/open-day/index.html)

- **Templates** 提供仪表盘、数据管理、服务详情、团队工作区、设置和登录注册六个入口。数据管理和详情使用 React 19，团队、设置和账户使用 Vue 3。点击模板会带入当前配色。[模板目录](studio/index.html#templates) · [交互与源文件](docs/templates.md)

## 六种视觉风格

| 风格 | 开放日页面中的设计处理 | `data-style` |
| --- | --- | --- |
| 瑞士国际主义 | 大号日期单独成列，标题、照片和时间表沿同一条网格线对齐 | `swiss` |
| 浪漫主义 | 暗部托起斜体标题，照片近裁，邀请文案叠在光影中 | `romanticism` |
| 自然主义 | 展示完整工作台和摄影出处，旁边以观察笔记的方式安排正文 | `naturalism` |
| 现代主义 | 邀请、报名、场次各占一个矩形模块，场次清单按功能重排 | `modernism` |
| 古典主义 | 衬线标题、椭圆图版和日期沿中轴排列，细线划分段落 | `classicism` |
| 装饰艺术 | 扇形纹样、阶梯图框和成对的线条呼应大写标题 | `art-deco` |

六种风格均可搭配表中的四套主题和两种模式。日期、场地与场次为演示内容，照片来自 NIST 图库。[Optical Table 原图与出处](https://www.nist.gov/image/optical-table)

## 打开示例

直接用浏览器打开 [studio/index.html](studio/index.html) 或 [index.html](index.html)。首次打开显示石墨深色，右上角可切换模式。浏览器允许本地存储时会记住选择，也会读取第一版保存的深浅偏好。Studio 和仪表盘之间的链接会携带当前主题。[石墨深色效果](output/playwright/graphite-dark.png) · [石墨浅色效果](output/playwright/graphite-light.png)

也可以在仓库根目录运行本地预览。

```sh
pnpm install
pnpm dev
```

Studio 的默认地址为 `http://127.0.0.1:4173/studio/`，根路径为 CloudOps。Production 和 Staging 使用两组示例数据。时间筛选作用于性能趋势和已恢复事件，指标卡、基础设施和容量展示所选环境的快照。图表支持指针、触摸和左右方向键。事件行末的箭头可以打开详情。

## 在其他页面复用

依次引入 [主题变量](packages/foundation/tokens.css) 和 [基础组件](packages/foundation/components.css)。把 `data-palette` 和 `data-theme` 设置在同一个根元素或局部容器上，在应用容器上加 `pr-app`。已有页面只设 `data-theme` 时继续使用 Prism Graphite。

```html
<link rel="stylesheet" href="./packages/foundation/tokens.css">
<link rel="stylesheet" href="./packages/foundation/components.css">
<main class="pr-app" data-palette="sage" data-theme="light">
  <section class="pr-panel" style="padding: var(--pr-space-4)">
    <header class="pr-panel-head"><h2>Infrastructure</h2></header>
    <p>CPU usage <strong>23%</strong></p>
    <div class="pr-meter" role="meter" aria-label="CPU usage"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="23">
      <span style="width:23%"></span>
    </div>
  </section>
</main>
```

- **配色**。画布、侧栏、面板各用一层中性色。选中态使用本主题的强调色，健康、容量和异常使用各自的语义颜色。折线有独立的 `--pr-chart-*` 变量。
- **排版与控件**。表格和主要控件使用 14–15 px 字级，辅助文字 12 px，面板标题 18 px。数字采用等宽数字特性。按钮、分段选择、徽标和进度条可单独使用。
- **面板组合**。桌面端让图表与资源面板同排，事件表与容量面板同排。容量面板把占用率、分段条和实例数放在一张卡内。手机按图表、资源、事件、容量顺序阅读。具体网格见 [示例布局](demo/layout.css)。
- **项目 Skill**。在仓库内使用 [prism-frontend](.agents/skills/prism-frontend/SKILL.md) 创建沿用这套风格的页面。

活动页另外引入 `@prism-ui/foundation/editorial.css`。把 `pr-edition` 和 `data-style` 放在包住整篇内容的容器上，配色和深浅模式可从父级继承。版式随容器宽度调整，同一页面可以并排展示两套风格。可从 `@prism-ui/foundation/theme` 导入 `visualStyles` 和 `resolveStyle` 读取目录、解析风格参数。[版式 CSS](packages/foundation/editorial.css) · [共享活动模板](examples/open-day/open-day.js)

## 开发和验证

`pnpm dev` 构建框架示例和 VitePress 文档，然后在 4173 端口启动整个工作台。Studio 的 Templates 页可以打开文档。仅开发框架模板时使用 `pnpm build:examples` 刷新浏览器产物。直接打开 HTML 的 React 和 Vue 示例也读取这些本地构建产物。

- `pnpm init:page ../new-app --framework react` 在目标目录创建独立起步项目，可将框架替换为 `vue` 或 `html`。[开始使用](docs/index.md)
- `pnpm check:templates` 检查两种适配器的业务页面，支持传入 HTTP 服务地址。`pnpm audit:page <URL 或文件>` 可检查其他页面的宽度、标题和控件名称。[迁移与检查](docs/migration.md)

主题值维护在 [tokens.json](packages/foundation/tokens.json)。[TypeScript 主题核心](packages/foundation/theme.ts) 提供 `resolveAppearance`、`applyAppearance` 和带本地偏好记忆的 `connect`。工作区消费者可从 `@prism-ui/foundation/theme` 导入这些函数。直接打开的 HTML 使用同源生成的经典脚本。

- `pnpm build` 生成主题资源和类型声明，并构建两个适配器、框架模板和 VitePress 文档站。
- `pnpm check` 检查主题资源与源文件的一致性、八种外观的变量和配色，并对适配器和实际模板做类型检查。
- `pnpm exec playwright install chromium` 安装浏览器后可运行 `pnpm check:studio` 验证本地文件入口。预览服务启动后，`pnpm check:studio http://127.0.0.1:4173/` 会验证 HTTP 入口。两种方式都会检查主题切换、筛选保留、卡片对齐、窄屏和跨页导航。已有 Chrome 时也可把环境变量 `PRISM_BROWSER_CHANNEL` 设为 `chrome`。
- `pnpm check:styles` 验证六种风格和八种外观的 48 种组合，并在 320、390、768、1024、1440 像素宽度检查版式。测试覆盖并排比较、灰度、独立页往返和键盘选场。传入同一服务地址即可验证 HTTP 入口。

作者为 young86。
