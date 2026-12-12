# Studio 工作台

## 风格图册

从顶部 **Style gallery** 进入[本地风格图册](http://127.0.0.1:4173/studio/collection.html?view=gallery)。总览可在推荐页、仪表盘和团队之间切换。点击缩略图进入交互预览，点击 **对比** 与当前选中的风格并排查看。固定页面后切换预设，可保留当前页面的交互状态。图册中的外观选择不会覆盖 Studio 保存的偏好。

- 点 **并排对比** 可在同一页面比较两种预设，两边的操作彼此独立。小屏下按上下排列。
- **推荐** 分别使用各自的默认明暗。**浅色** 或 **深色** 会同时应用到两侧。
- 点 **灰度** 可暂时隐藏两侧预览的颜色，观察导航位置、数字层次和图表所占面积。试试[比较 Slate 与 Spectrum 的仪表盘](http://127.0.0.1:4173/studio/collection.html?preset=slate&compare=spectrum&page=dashboard&mode=dark&size=desktop&gray=1)。
- 选择手机 390、平板 768、桌面 1440 或自适应宽度。桌面并排默认按 1440 像素渲染，标题栏显示渲染宽度与缩放比例。点 **原尺寸** 可以 100% 滚动查看，点 **打开原页** 进入完整应用。
- 点 **设计规范** 查看布局、构图、字体、材质、图形、交互和图表细节。八种西文字体的 Latin 子集和 OFL 许可位于 `packages/foundation/fonts/`，中文按操作系统字体回退。
- 修改布局后，先执行 `pnpm run build:examples`，再执行 `node tools/capture-templates.mjs` 和 `node tools/capture-collection.mjs` 更新两组本地截图。

## 预设

顶部 **Preset** 同时选择业务模板的视觉风格、开放日版式、推荐配色和默认明暗。`standard` 保留原始 CloudOps 深浅两版。切换后仍可用八张配色卡和 Light / Dark 单独调整。

| 短名 | 设计方向 | 推荐配色 | 默认模式 |
| --- | --- | --- | --- |
| `standard` | 原始 CloudOps | Graphite | 深 |
| `cobalt` | 瑞士国际主义 | Cloud Light | 浅 |
| `dusk` | 浪漫主义 | Graphite | 深 |
| `fern` | 自然主义 | Sage Studio | 浅 |
| `slate` | 现代主义 | Graphite | 深 |
| `ivory` | 古典主义 | Cloud Light | 浅 |
| `gilt` | 装饰艺术 | Midnight Terminal | 深 |
| `clay` | 日式侘寂 | Kiln | 浅 |
| `signal` | 包豪斯 | Signal | 浅 |
| `spectrum` | 光学未来主义 | After Dark | 深 |
| `iris` | 新艺术运动 | Malachite | 深 |

例如 `?preset=standard&mode=light` 打开原始浅色，`?preset=gilt` 打开黑金装饰艺术。已有的 `palette`、`mode` 和 `style` 链接仍可使用。业务模板缩略图展示各预设的推荐配色。自定义配色以打开后的页面为准。

## 配色

可以先固定一套配色比较布局，再固定布局比较模式。首次打开默认使用 Graphite 深色。浏览器允许本地存储时会记住外观，Studio 打开的示例链接也会带上当前配色和模式。

| 配色 | 主要颜色 | `data-palette` |
| --- | --- | --- |
| Graphite | 海军蓝、石墨灰、低饱和蓝紫 | `graphite` |
| Cloud Light | 银灰、石板蓝 | `cloud` |
| Sage Studio | 暖象牙白、鼠尾草绿 | `sage` |
| Midnight Terminal | 炭黑、翡翠绿 | `midnight` |
| Kiln | 亚麻、陶土 | `kiln` |
| Signal | 米白、红黄蓝 | `signal` |
| After Dark | 暗紫、冰青、玫红 | `twilight` |
| Malachite | 孔雀绿、杏金 | `malachite` |

## 查设计变量和控件

**Foundations** 展示当前外观的语义 Token。可以按用途筛选，搜索变量名或色值，点击色块复制 CSS 变量。相邻的样例分别展示字体层级、间距、圆角、边框和阴影。

**Components** 展示控件在操作之后的状态。修改服务名称后点 **Apply changes**，旁边的服务卡会更新。事件表可以按优先级筛选。

## 比较仪表盘布局

**Layouts** 嵌入 CloudOps 仪表盘。可以在行对齐、通栏表格、图表优先三种构图之间切换，预览底栏会给出内部视口尺寸和显示缩放比例。

| 预览 | 内部视口 |
| --- | --- |
| Desktop | 1280 × 800 像素 |
| Tablet | 820 × 1180 像素 |
| Phone | 390 × 844 像素 |
| Fit | 使用可用宽度，最窄模拟到 320 像素 |

选 **Desktop → Aligned rows → Inspect capacity**，可以读到容量卡与事件表的底边差值。切到 **Phone** 后内容按单列排列。在仪表盘内切换 Production 和 Staging 可查看两组示例数据，时间筛选作用于趋势和已恢复事件。趋势图支持指针、触摸和左右方向键。[鼠尾草浅色布局截图](https://github.com/young9682/luminous-verse/blob/main/output/playwright/studio-layout-sage.png)

## 用同一页比较十一种风格

**Styles** 的版式按钮只切换开放日排版，方便在同一配色下比较。点 **Use … preset** 将配套方案应用到业务模板。所有版本共用同一张光学工作台照片、活动文案和三场日程。点 **Compare** 选择第二种风格，宽屏左右并排，窄屏上下排列。点 **Grayscale** 可以去掉色彩，直接观察日期、标题、图像和报名按钮的位置。

| 风格 | 开放日页面中的设计处理 | `data-style` |
| --- | --- | --- |
| 标准 | 采用仪表盘的面板、圆角和操作按钮 | `standard` |
| 瑞士国际主义 | 日期独立成列，标题、照片和日程沿网格线对齐 | `swiss` |
| 浪漫主义 | 近裁照片，用暗部托起斜体标题和邀请文案 | `romanticism` |
| 自然主义 | 展示完整工作台和摄影出处，在图旁排列观察笔记式正文 | `naturalism` |
| 现代主义 | 用独立矩形模块组织邀请、报名信息和各场次 | `modernism` |
| 古典主义 | 衬线标题、椭圆图版和日期沿中轴排列 | `classicism` |
| 装饰艺术 | 用扇形纹样、阶梯图框和成对线条呼应大写标题 | `art-deco` |
| 日式侘寂 | 错落图版、印章与大面积留白 | `wabi-sabi` |
| 包豪斯 | 几何图形和原色日期块 | `bauhaus` |
| 光学未来主义 | 光谱、仪器刻度与选中场次标记 | `optical` |
| 新艺术运动 | 鸢尾花饰、拱形照片与曲线标题 | `art-nouveau` |

点 **Open page** 可独立打开所选版式。**Book a visit** 提供本地选场演示，选择在当前页面内有效。活动日期、场地和日程均为示例，摄影素材来自 NIST。[Optical Table 照片出处](https://www.nist.gov/image/optical-table)

**Templates** 页收录仪表盘、数据管理、服务详情、团队工作区、设置和账户。各模板的实现框架、数据入口和可操作内容见[业务模板](./templates.md)。
