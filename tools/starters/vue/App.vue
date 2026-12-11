<script setup lang="ts">
import { ref } from 'vue'
import { ThemeScope, Button, Card, Meter } from '@prism-ui/vue'
import type { Mode } from '@prism-ui/foundation/theme'
import '@prism-ui/foundation/tokens.css'
import '@prism-ui/foundation/components.css'
import './page.css'
const mode = ref<Mode>('dark')
</script>
<template>
  <ThemeScope palette="graphite" :mode="mode"><main><Card><h1>Service capacity</h1><p>API Gateway · 42% in use</p>
    <Meter :value="42" label="Capacity in use" /><p><Button @click="mode = mode === 'dark' ? 'light' : 'dark'">Switch color mode</Button></p>
  </Card></main></ThemeScope>
</template>
