<script setup lang="ts">
import { computed, ref } from 'vue'
import { Badge, Button, Card, TextField } from '@prism-ui/vue'
import { profiles, signedIn } from './model'

const creating = ref(false), name = ref(''), email = ref('alex@example.test'), code = ref(''), notice = ref('')
const account = computed(() => profiles.value.find(p => p.email === signedIn.value))
function toggle() {
  creating.value = !creating.value
  name.value = ''; email.value = creating.value ? '' : 'alex@example.test'; code.value = ''; notice.value = ''
}
function submit() {
  const address = email.value.trim().toLowerCase()
  if (code.value.trim() !== 'PRISM-04') { notice.value = 'Use the preview code shown above.'; return }
  const existing = profiles.value.find(p => p.email === address)
  if (creating.value) {
    if (!name.value.trim()) { notice.value = 'Enter a display name.'; return }
    if (existing) { notice.value = 'A local profile already uses that email.'; return }
    profiles.value = [...profiles.value, { name: name.value.trim(), email: address }]
  } else if (!existing) { notice.value = 'Create a local profile for this email first.'; return }
  signedIn.value = address; code.value = ''; notice.value = ''
}
function signOut() { signedIn.value = ''; creating.value = false; notice.value = 'Signed out of the demo.' }
</script>
<template>
  <header class="page-head"><h1>Account</h1><p>Try the sign-in and registration flows with a local demo profile.</p></header>
  <Card v-if="account" class="work-card form-card"><Badge tone="good">Signed in</Badge><h2 class="account-name">{{ account.name }}</h2><p>{{ account.email }}</p>
    <div class="form-foot"><a class="pr-control" href="#workspace">Open workspace</a><Button @click="signOut">Sign out</Button></div></Card>
  <Card v-else class="work-card form-card"><h2>{{ creating ? 'Create a profile' : 'Sign in' }}</h2>
    <p class="form-note">Use the shared preview code <code>PRISM-04</code>. Profiles and sessions stay in this browser tab.</p>
    <form class="work-form" @submit.prevent="submit">
      <template v-if="creating"><label for="account-name">Display name</label><TextField id="account-name" v-model="name" required maxlength="60" /></template>
      <label for="account-email">Email</label><TextField id="account-email" type="email" v-model="email" autocomplete="off" required />
      <label for="preview-code">Preview code</label><TextField id="preview-code" v-model="code" autocomplete="off" required />
      <div class="form-foot"><Button primary type="submit">{{ creating ? 'Create profile' : 'Sign in' }}</Button>
        <Button @click="toggle">{{ creating ? 'Use existing profile' : 'Register a profile' }}</Button></div>
      <p class="notice" role="status">{{ notice }}</p>
    </form></Card>
</template>
