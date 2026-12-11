# Prism UI Foundation

Design System Studio 是查看和验证 Prism 设计系统的工作台。四套主题各有深色、浅色两种模式，共用 38 个语义 Token。CloudOps 仪表盘使用同一套组件和本地示例数据。[打开 Studio](studio/index.html) · [工作台截图](output/playwright/design-system-studio.png) · [打开 CloudOps](index.html)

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

## 开发和验证

主题值维护在 [tokens.json](packages/foundation/tokens.json)。[TypeScript 主题核心](packages/foundation/theme.ts) 提供 `resolveAppearance`、`applyAppearance` 和带本地偏好记忆的 `connect`。工作区消费者可从 `@prism-ui/foundation/theme` 导入这些函数。直接打开的 HTML 使用同源生成的经典脚本。

- `pnpm build` 从源文件生成主题 CSS、Studio 目录、ES 模块、类型声明和浏览器脚本。
- `pnpm check` 检查生成文件是否最新、八种外观的变量是否完整，并校验文字、焦点和图表配色。
- `pnpm exec playwright install chromium` 安装浏览器后可运行 `pnpm check:studio` 验证本地文件入口。预览服务启动后，`pnpm check:studio http://127.0.0.1:4173/` 会验证 HTTP 入口。两种方式都会检查主题切换、筛选保留、卡片对齐、窄屏和跨页导航。已有 Chrome 时也可把环境变量 `PRISM_BROWSER_CHANNEL` 设为 `chrome`。

作者为 young86。
