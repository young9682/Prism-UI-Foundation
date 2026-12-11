# Prism UI Foundation

Prism Graphite 是这一版的基础风格。CloudOps 仪表盘用同一份 HTML 展示浅色和深色两种模式，示例数据保存在本地。[深色效果](output/playwright/graphite-dark.png) · [浅色效果](output/playwright/graphite-light.png)

## 打开示例

直接用浏览器打开 [index.html](index.html)。首次打开显示深色，右上角的太阳和月亮切换模式。浏览器允许本地存储时会记住上次选择。

也可以在仓库根目录运行本地预览。

```sh
pnpm install
pnpm dev
```

默认地址为 `http://127.0.0.1:4173`。Production 和 Staging 使用两组示例数据。时间筛选作用于性能趋势和已恢复事件，指标卡、基础设施和容量展示所选环境的快照。图表支持指针、触摸和左右方向键。事件行末的箭头可以打开详情。

## 在其他页面复用

依次引入 [主题变量](packages/foundation/tokens.css) 和 [基础组件](packages/foundation/components.css)。在根元素或局部容器上设置 `data-theme="dark"` 或 `data-theme="light"`，在应用容器上加 `pr-app`。

```html
<link rel="stylesheet" href="./packages/foundation/tokens.css">
<link rel="stylesheet" href="./packages/foundation/components.css">
<main class="pr-app" data-theme="light">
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

- **配色**。画布、侧栏、面板各用一层中性色。蓝紫色用于选中态，薄荷绿、琥珀色和玫瑰色用于健康、容量和异常。折线有独立的 `--pr-chart-*` 变量。
- **排版与控件**。表格和主要控件使用 14–15 px 字级，辅助文字 12 px，面板标题 18 px。数字采用等宽数字特性。按钮、分段选择、徽标和进度条可单独使用。
- **面板组合**。桌面端让图表与资源面板同排，事件表与容量面板同排。容量面板把占用率、分段条和实例数放在一张卡内。手机按图表、资源、事件、容量顺序阅读。具体网格见 [示例布局](demo/layout.css)。
- **项目 Skill**。在仓库内使用 [prism-frontend](.agents/skills/prism-frontend/SKILL.md) 创建沿用这套风格的页面。

运行 `pnpm check` 可检查两种模式的变量是否一致、组件引用的变量是否存在，以及文字、焦点和图表的配色对比度。

作者为 young86。
