# 接入主题和组件

Luminous Verse 的组件以本地 pnpm workspace 包交付。新项目可以用 `pnpm init:page` 直接生成包含所需包的工作区。[生成起步项目](./index.md)

## 原生 HTML

HTML 起步项目会生成 `prism/` 目录，里面有主题变量、组件样式和浏览器主题脚本。下面的卡片把配色和模式限定在自己的容器中。

```html
<link rel="stylesheet" href="./prism/tokens.css">
<link rel="stylesheet" href="./prism/components.css">
<main class="pr-app" data-palette="sage" data-theme="light">
  <section class="pr-panel" style="padding: var(--pr-space-4)">
    <h2>Service capacity</h2>
    <p>API Gateway · 42% in use</p>
    <div class="pr-meter" role="meter" aria-label="Capacity in use"
         aria-valuemin="0" aria-valuemax="100" aria-valuenow="42">
      <span style="width: 42%"></span>
    </div>
  </section>
</main>
```

## 框架项目的公共样式

在已有的 Luminous Verse 工作区中，将 `@prism-ui/foundation` 和所选适配器（`@prism-ui/react` 或 `@prism-ui/vue`）声明为应用的 `workspace:*` 依赖。仓库根目录的 `pnpm build:adapters` 生成 ESM 和类型声明，生成的起步项目则已经带有可用的本地包。在应用入口引入以下两份 CSS。

```ts
import '@prism-ui/foundation/tokens.css'
import '@prism-ui/foundation/components.css'
```

复用样式时，画布、侧栏和面板分别使用对应的中性色层级，选中态使用当前主题的强调色。健康和异常状态同时显示文字。桌面仪表盘将性能图与资源面板同排，事件表与容量面板同排，窄屏按图表、资源、事件、容量的顺序阅读。[仪表盘布局源码](https://github.com/young9682/luminous-verse/blob/main/demo/layout.css)

### 应用预设

使用 CloudOps 模板时，在页面布局样式之后引入 `@prism-ui/foundation/presets.css`。样式表中的版式规则使用模板的类名。框架的 `ThemeScope` 接收 `preset="fern"`，可再传入 `mode="dark"` 单独覆盖明暗。原生页面引入 `prism/presets.css` 和 `prism/theme.browser.js` 后可使用以下写法。

```js
const theme = PrismTheme.connect(document.documentElement)
theme.set({ preset: 'spectrum' })
theme.set({ mode: 'light' })
```

## React 19

```tsx
import { useState } from 'react'
import { ThemeScope, Card, TextField, Button } from '@prism-ui/react'

export function ServiceEditor() {
  const [name, setName] = useState('API Gateway')
  return <ThemeScope palette="sage" mode="light">
    <Card aria-label="Service">
      <label htmlFor="name">Service name</label>
      <TextField id="name" value={name} onChange={e => setName(e.target.value)} />
      <Button onClick={() => setName('API Gateway')}>Reset</Button>
    </Card>
  </ThemeScope>
}
```

## Vue 3

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { ThemeScope, Card, TextField, Button } from '@prism-ui/vue'
const name = ref('API Gateway')
</script>

<template>
  <ThemeScope palette="sage" mode="light">
    <Card aria-label="Service">
      <label for="name">Service name</label>
      <TextField id="name" v-model="name" />
      <Button @click="name = 'API Gateway'">Reset</Button>
    </Card>
  </ThemeScope>
</template>
```

| 导出项 | 用法 |
| --- | --- |
| `ThemeScope` | 通过 `palette` 和 `mode` 控制一个区域，适用于同一页的并排比较 |
| `Button` | 默认 `type="button"`，可指定 `primary`、`disabled` 或 `type="submit"` |
| `Card` | 带主题样式的 `section`，可用标题或 `aria-label` 命名 |
| `TextField` | 原生输入、焦点、表单验证。React 使用标准受控输入，Vue 支持 `v-model` |
| `Badge` | 用 `tone` 加上状态文字，可选 `brand`、`good`、`warn`、`alert`、`quiet` |
| `DataTable` | 原生表格容器，调用方提供 caption、thead、tbody 和表头 |
| `Meter` | `label` 提供名称，`value` 映射到 0–100 的可访问数值和进度条 |

跨页记忆主题时，可在浏览器挂载后调用 `connect(document.documentElement)`，通过返回的 `set` 更新外观。用户状态随业务组件维护。[业务模板](./templates.md)

## 复用开放日的版式

活动页还会引入 `@prism-ui/foundation/editorial.css`。把 `pr-edition` 和 `data-style` 放在包住整篇内容的容器上，配色和深浅模式从父级继承。版式按容器宽度调整，同一页也可以并排放两种风格。公共目录 `visualStyles` 和参数解析函数 `resolveStyle` 均从 `@prism-ui/foundation/theme` 导出。[各预设的参数](./studio.md) · [开放日共享模板源码](https://github.com/young9682/luminous-verse/blob/main/examples/open-day/open-day.js)
