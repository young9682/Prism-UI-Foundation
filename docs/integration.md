# 接入主题和组件

在工作区应用的依赖中将 `@prism-ui/foundation` 和所选适配器声明为 `workspace:*`。仓库内运行 `pnpm build:adapters` 生成 ESM 和类型声明。起步项目已经带有所需的本地包。

```ts
import '@prism-ui/foundation/tokens.css'
import '@prism-ui/foundation/components.css'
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

跨页记忆主题时，可在浏览器挂载后调用 `connect(document.documentElement)`，通过返回的 `set` 更新外观。用户状态随业务组件维护。整页示例见 [业务模板](./templates)。
