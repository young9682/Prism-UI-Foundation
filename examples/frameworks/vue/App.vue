<script setup lang="ts">
import { computed, onUnmounted, shallowRef, watch } from 'vue'
import { ThemeScope } from '@prism-ui/vue'
import { onAppearance, onRoute, theme } from '../shell'
import Workspace from './Workspace.vue'
import Settings from './Settings.vue'
import Authentication from './Authentication.vue'

const pages = { workspace: Workspace, settings: Settings, authentication: Authentication }
const titles = { workspace: 'Team workspace', settings: 'Settings', authentication: 'Account' }
const hash = shallowRef(location.hash), appearance = shallowRef(theme.current)
const route = computed(() => hash.value.slice(1) || 'workspace')
const key = computed(() => Object.hasOwn(pages, route.value) ? route.value as keyof typeof pages : null)
onUnmounted(onRoute(() => { hash.value = location.hash }))
onUnmounted(onAppearance(() => { appearance.value = theme.current }))
watch(key, value => { document.title = (value ? titles[value] : 'Page not found') + ' · CloudOps' }, { immediate: true })
</script>
<template>
  <ThemeScope v-bind="appearance"><Workspace v-if="key === 'workspace'" :preset="appearance.preset" />
    <component v-else-if="key" :is="pages[key]" />
    <template v-else><h1>Page not found</h1><a href="#workspace">Back to workspace</a></template>
  </ThemeScope>
</template>
