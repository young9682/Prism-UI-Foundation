<script setup lang="ts">
import { reactive, ref } from 'vue'
import { Button, Card, TextField } from '@prism-ui/vue'
import { preferences, timezones } from './model'

const draft = reactive({ ...preferences.value })
const notice = ref('')
function save() {
  const name = draft.name.trim()
  if (!name) { notice.value = 'Enter a workspace name.'; return }
  draft.name = name
  preferences.value = { ...draft }
  notice.value = 'Workspace preferences saved.'
}
function revert() { Object.assign(draft, preferences.value); notice.value = 'Saved preferences restored.' }
</script>
<template>
  <header class="page-head"><h1>Settings</h1><p>Workspace identity, reporting time and delivery preferences.</p></header>
  <Card class="work-card form-card"><h2>Workspace preferences</h2>
    <form class="work-form" @submit.prevent="save" @input="notice = ''">
      <label for="workspace-name">Workspace name</label><TextField id="workspace-name" v-model="draft.name" maxlength="60" required />
      <label for="timezone">Reporting timezone</label><select id="timezone" class="pr-field" v-model="draft.zone"><option v-for="zone in timezones" :key="zone">{{ zone }}</option></select>
      <label class="check-line"><input type="checkbox" v-model="draft.digest"> Include the weekly activity digest</label>
      <div class="form-foot"><Button primary type="submit">Save preferences</Button><Button @click="revert">Revert edits</Button></div>
      <p class="notice" role="status">{{ notice }}</p>
    </form>
  </Card>
</template>
