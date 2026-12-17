<!--
- Appearance (Graphit / Hell / like the device)
- E-Mail change
- Password change
- Account deletion
- Sign out
-->

<script setup lang="ts">
definePageMeta({ layout: 'account' })
useHead({ title: 'Settings — uftakt' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()


const newEmail = ref('')
const currentPassword = ref('')
const newPassword = ref('')




async function signOut() {
  await supabase.auth.signOut()
  await navigateTo('/login')
}

async function deleteAccount() {
  if (!confirm('Delete your account?')) return

  const { error } = await supabase.rpc('delete_user')
  if (error) return alert(error.message)

  await supabase.auth.signOut()
  await navigateTo('/login')
}


async function changeEmail() {
  // Supabase sends a confirmation link; the change only applies after clicking it
  const { error } = await supabase.auth.updateUser(
    { email: newEmail.value },
    { emailRedirectTo: `${window.location.origin}/confirm` },
  )
  if (error) return alert(error.message)
  alert('Check your inbox — we sent you a link to confirm the new e-mail address.')
  newEmail.value = ''
  editing.value = null
}

async function changePassword() {
  // check current password first
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: user.value?.email ?? '',
    password: currentPassword.value,
  })
    if (authError) return alert('Current password is incorrect.')

    const { error } = await supabase.auth.updateUser({ password: newPassword.value })
  if (error) return alert(error.message)
  alert('Password updated.')
  currentPassword.value = ''
  newPassword.value = ''
  editing.value = null
}

/* ---------- the view ---------- */
// "Change" opens the fields of that row (only one at a time)
const editing = ref<'email' | 'password' | null>(null)
function toggle(row: 'email' | 'password') {
  editing.value = editing.value === row ? null : row
}

// appearance: saved per account (public/theme.js); signed out the device decides
type Choice = 'system' | 'light' | 'dark'
const theme = ref<Choice>('system')
const themeReady = ref(false)
function syncTheme() {
  const t = (window as any).uftaktTheme
  theme.value = t?.get() ?? 'system'
}
function setTheme(c: Choice) {
  if (!user.value) return
  const t = (window as any).uftaktTheme
  t?.setAccount(user.value.email)
  t?.set(c)
  syncTheme()
}

// the settings card: the same square as an opened concert (phones: the same tall card),
// in the same grid; it only grows if its rows ever need more room
const view = inject<any>('accountView')
const card = ref<HTMLElement | null>(null)
function sizeCard() {
  if (!card.value) return
  const { W, H, k } = view.favSize()
  card.value.style.width = `${W * k}px`
  card.value.style.minHeight = `${H * k}px`
}

onMounted(() => {
  sizeCard()
  syncTheme()
  themeReady.value = true
  view.show(card.value, 'settings')
  addEventListener('resize', sizeCard)
  addEventListener('storage', syncTheme)
})
onBeforeUnmount(() => {
  removeEventListener('resize', sizeCard)
  removeEventListener('storage', syncTheme)
})
</script>
<template>
  <div id="panel-settings" class="accv-layer">
    <section ref="card" class="accv-card" aria-labelledby="settingsTitle">
      <div class="accv-body">
        <h1 id="settingsTitle" class="accv-title">Settings</h1>
        <p class="accv-lead">How uftakt looks, and your login.</p>
        <div class="rows">
          <div class="row">
            <div class="row-label">
              <b>Appearance</b>
              <span>{{ user ? 'Light, dark or like your device' : 'Sign in to keep your choice. Until then uftakt follows your device.' }}</span>
            </div>
            <div class="seg" :class="{ 'is-disabled': !user }" role="radiogroup" aria-label="Appearance">
              <button
                v-for="[v, label] in [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]"
                :key="v"
                type="button"
                role="radio"
                :class="{ 'is-active': themeReady && theme === v }"
                :aria-checked="themeReady && theme === v"
                :disabled="!user"
                @click="setTheme(v as Choice)"
              >{{ label }}</button>
            </div>
          </div>

          <div class="row" :class="{ 'is-open': editing === 'email' }">
            <div class="row-label"><b>Email</b><span>{{ user?.email ?? 'Not signed in' }}</span></div>
            <button type="button" class="btn btn--ghost btn--sm" @click="toggle('email')">{{ editing === 'email' ? 'Cancel' : 'Change' }}</button>
            <form v-if="editing === 'email'" class="row-form" @submit.prevent="changeEmail">
              <input v-model="newEmail" class="auth-input" type="email" placeholder="New email" aria-label="New email" autocomplete="email" required>
              <button type="submit" class="btn btn--primary btn--sm">Save</button>
            </form>
          </div>

          <div class="row" :class="{ 'is-open': editing === 'password' }">
            <div class="row-label"><b>Password</b><span>Your login password</span></div>
            <button type="button" class="btn btn--ghost btn--sm" @click="toggle('password')">{{ editing === 'password' ? 'Cancel' : 'Change' }}</button>
            <form v-if="editing === 'password'" class="row-form" @submit.prevent="changePassword">
              <input v-model="currentPassword" class="auth-input" type="password" placeholder="Current password" aria-label="Current password" autocomplete="current-password" required>
              <input v-model="newPassword" class="auth-input" type="password" placeholder="New password" aria-label="New password" autocomplete="new-password" required>
              <button type="submit" class="btn btn--primary btn--sm">Save</button>
            </form>
          </div>

          <div class="row">
            <div class="row-label"><b>Sign out</b><span>On this device</span></div>
            <button type="button" class="btn btn--ghost btn--sm" @click="signOut">Sign out</button>
          </div>
          <div class="row">
            <div class="row-label"><b>Delete account</b><span>All data is removed</span></div>
            <button type="button" class="btn btn--ghost btn--sm btn--danger" @click="deleteAccount">Delete</button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
