# Studio 工作台

顶部的四张卡片控制配色，Light 和 Dark 控制明暗。可以先固定一套配色比较布局，再固定布局比较模式。首次打开默认使用 Prism Graphite 深色。浏览器允许本地存储时会记住外观，Studio 打开的示例链接也会带上当前配色和模式。

| 配色 | 主要颜色 | `data-palette` |
| --- | --- | --- |
| Prism Graphite | 海军蓝、石墨灰、低饱和蓝紫 | `graphite` |
| Cloud Light | 银灰、石板蓝 | `cloud` |
| Sage Studio | 暖象牙白、鼠尾草绿 | `sage` |
| Midnight Terminal | 炭黑、翡翠绿 | `midnight` |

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

选 **Desktop → Aligned rows → Inspect capacity**，可以读到容量卡与事件表的底边差值。切到 **Phone** 后内容按单列排列。在仪表盘内切换 Production 和 Staging 可查看两组示例数据，时间筛选作用于趋势和已恢复事件。趋势图支持指针、触摸和左右方向键。[鼠尾草浅色布局截图](https://github.com/young9682/Prism-UI-Foundation/blob/main/output/playwright/studio-layout-sage.png)

## 用同一页比较六种风格

**Styles** 的六个版本共用同一张光学工作台照片、活动文案和三场日程。点 **Compare** 选择第二种风格，宽屏左右并排，窄屏上下排列。点 **Grayscale** 可以去掉色彩，直接观察日期、标题、图像和报名按钮的位置。

| 风格 | 开放日页面中的设计处理 | `data-style` |
| --- | --- | --- |
| 瑞士国际主义 | 日期独立成列，标题、照片和日程沿网格线对齐 | `swiss` |
| 浪漫主义 | 近裁照片，用暗部托起斜体标题和邀请文案 | `romanticism` |
| 自然主义 | 展示完整工作台和摄影出处，在图旁排列观察笔记式正文 | `naturalism` |
| 现代主义 | 用独立矩形模块组织邀请、报名信息和各场次 | `modernism` |
| 古典主义 | 衬线标题、椭圆图版和日期沿中轴排列 | `classicism` |
| 装饰艺术 | 用扇形纹样、阶梯图框和成对线条呼应大写标题 | `art-deco` |

点 **Open page** 可独立打开所选版式。**Book a visit** 提供本地选场演示，选择在当前页面内有效。活动日期、场地和日程均为示例，摄影素材来自 NIST。[Optical Table 照片出处](https://www.nist.gov/image/optical-table)

**Templates** 页收录仪表盘、数据管理、服务详情、团队工作区、设置和账户。各模板的实现框架、数据入口和可操作内容见[业务模板](./templates.md)。
