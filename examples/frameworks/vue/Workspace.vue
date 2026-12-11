<script setup lang="ts">
import { ref } from 'vue'
import { Badge, Button, Card, DataTable, TextField } from '@prism-ui/vue'
import { members, preferences } from './model'

const name = ref(''), email = ref(''), role = ref<'Editor' | 'Viewer'>('Viewer'), notice = ref('')
function addMember() {
  const address = email.value.trim().toLowerCase()
  if (!name.value.trim()) { notice.value = 'Enter a member name.'; return }
  if (members.value.some(m => m.email.toLowerCase() === address)) { notice.value = 'That email is already on the team.'; return }
  members.value = [...members.value, { name: name.value.trim(), email: address, role: role.value }]
  notice.value = name.value.trim() + ' added to the team.'
  name.value = ''; email.value = ''; role.value = 'Viewer'
}
function changeRole(address: string, event: Event) {
  const next = (event.target as HTMLSelectElement).value
  if (next !== 'Editor' && next !== 'Viewer') return
  members.value = members.value.map(m => m.email === address && m.role !== 'Owner' ? { ...m, role: next } : m)
  notice.value = 'Member role updated.'
}
</script>
<template>
  <header class="page-head"><h1>Team workspace</h1><p>{{ preferences.name }} · {{ members.length }} members · {{ preferences.zone }}</p></header>
  <div class="work-columns roster">
    <Card class="work-card"><h2>Members</h2>
      <div class="table-wrap" tabindex="0" role="region" aria-label="Member table"><DataTable>
        <caption class="pr-sr-only">Workspace members and roles</caption><thead><tr><th scope="col">Member</th><th scope="col">Role</th></tr></thead>
        <tbody><tr v-for="person in members" :key="person.email"><td><strong>{{ person.name }}</strong><small>{{ person.email }}</small></td>
          <td><Badge v-if="person.role === 'Owner'" tone="brand">Owner</Badge>
            <select v-else class="pr-field" :aria-label="'Role for ' + person.name" :value="person.role" @change="changeRole(person.email, $event)"><option>Editor</option><option>Viewer</option></select></td></tr></tbody>
      </DataTable></div>
    </Card>
    <Card class="work-card"><h2>Add a member</h2><form class="work-form" @submit.prevent="addMember">
      <label for="member-name">Name</label><TextField id="member-name" v-model="name" maxlength="60" required />
      <label for="member-email">Email</label><TextField id="member-email" v-model="email" type="email" placeholder="name@example.test" required />
      <label for="member-role">Role</label><select class="pr-field" id="member-role" v-model="role"><option>Viewer</option><option>Editor</option></select>
      <div class="form-foot"><Button primary type="submit">Add member</Button></div>
    </form></Card>
  </div><p class="notice" role="status">{{ notice }}</p>
</template>
