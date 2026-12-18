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
const emailPassword = ref('')  // the current password, asked before the address can change

// The login token in the browser still holds the old address after the change is confirmed (it is only
// renewed every hour), so useSupabaseUser() shows it. Ask Supabase for the current one – on opening the
// page and when the user comes back from the confirmation mail – and renew the token if it changed.
const freshEmail = ref<string | null>(null)
const email = computed(() => freshEmail.value ?? user.value?.email ?? null)
async function syncEmail() {
  if (!user.value) return
  const { data } = await supabase.auth.getUser()
  const current = data.user?.email ?? null
  if (!current) return
  freshEmail.value = current
  const old = user.value?.email
  if (old && current !== old) {
    keepTheme(old, current)
    await supabase.auth.refreshSession()
  }
}
// the appearance is saved per address (public/theme.js): take it along to the new one
function keepTheme(from: string, to: string) {
  try {
    const all = JSON.parse(localStorage.getItem('uftakt.theme') || '{}')
    const [a, b] = [from.toLowerCase(), to.toLowerCase()]
    if (a in all && !(b in all)) {
      all[b] = all[a]
      localStorage.setItem('uftakt.theme', JSON.stringify(all))
    }
  } catch { /* storage blocked */ }
  ;(window as any).uftaktTheme?.setAccount(to)
  syncTheme()
}
function onVisible() {
  if (document.visibilityState === 'visible') syncEmail()
}
const currentPassword = ref('')
const newPassword = ref('')




async function signOut() {
  await supabase.auth.signOut()
  await navigateTo('/login')
}

// confirmed in the row itself ("Delete" opens it, like "Change"), no browser dialog
async function deleteAccount() {
  busy.value = true
  const { error } = await supabase.rpc('delete_user')
  busy.value = false
  if (error) return say('delete', error.message, true)

  await supabase.auth.signOut()
  await navigateTo('/login')
}


async function changeEmail() {
  // the current password first: an open browser alone must not be enough to take over the account
  // (Supabase only mails the new address, "Secure email change" is off)
  busy.value = true
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: email.value ?? '',
    password: emailPassword.value,
  })
  if (authError) {
    busy.value = false
    return say('email', 'Current password is incorrect.', true)
  }

  // Supabase sends a confirmation link; the change only applies after clicking it
  const { error } = await supabase.auth.updateUser(
    { email: newEmail.value },
    { emailRedirectTo: `${window.location.origin}/confirm` },
  )
  busy.value = false
  if (error) return say('email', error.message, true)
  newEmail.value = ''
  emailPassword.value = ''
  editing.value = null
  say('email', 'Check your inbox — we sent you a link to confirm the new email address.')
}

async function changePassword() {
  // check current password first
  busy.value = true
  const { error: authError } = await supabase.auth.signInWithPassword({
    email: email.value ?? '',
    password: currentPassword.value,
  })
  if (authError) {
    busy.value = false
    return say('password', 'Current password is incorrect.', true)
  }

  const { error } = await supabase.auth.updateUser({ password: newPassword.value })
  busy.value = false
  if (error) return say('password', error.message, true)
  currentPassword.value = ''
  newPassword.value = ''
  editing.value = null
  say('password', 'Password updated.')
}

/* ---------- the view ---------- */
// "Change" / "Delete" opens the fields of that row (only one at a time)
type Row = 'email' | 'password' | 'delete'
const editing = ref<Row | null>(null)
const busy = ref(false)
function toggle(row: Row) {
  editing.value = editing.value === row ? null : row
  note.value = null
}

// the answer of a row (error or done) is shown in that row, instead of alert()
const note = ref<{ row: Row, text: string, error: boolean } | null>(null)
function say(row: Row, text: string, error = false) {
  note.value = { row, text, error }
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
  t?.setAccount(email.value)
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
  document.addEventListener('visibilitychange', onVisible)
  syncEmail()
})
onBeforeUnmount(() => {
  removeEventListener('resize', sizeCard)
  removeEventListener('storage', syncTheme)
  document.removeEventListener('visibilitychange', onVisible)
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
            <div class="row-label"><b>Email</b><span>{{ email ?? 'Not signed in' }}</span></div>
            <button type="button" class="btn btn--ghost btn--sm" @click="toggle('email')">{{ editing === 'email' ? 'Cancel' : 'Change' }}</button>
            <form v-if="editing === 'email'" class="row-form" @submit.prevent="changeEmail">
              <input v-model="newEmail" class="auth-input" type="email" placeholder="New email" aria-label="New email" autocomplete="email" required>
              <input v-model="emailPassword" class="auth-input" type="password" placeholder="Current password" aria-label="Current password" autocomplete="current-password" required>
              <button type="submit" class="btn btn--primary btn--sm" :disabled="busy">Save</button>
            </form>
            <p v-if="note?.row === 'email'" class="row-note" :class="{ 'is-error': note.error }" role="status">{{ note.text }}</p>
          </div>

          <div class="row" :class="{ 'is-open': editing === 'password' }">
            <div class="row-label"><b>Password</b><span>Your login password</span></div>
            <button type="button" class="btn btn--ghost btn--sm" @click="toggle('password')">{{ editing === 'password' ? 'Cancel' : 'Change' }}</button>
            <form v-if="editing === 'password'" class="row-form" @submit.prevent="changePassword">
              <input v-model="currentPassword" class="auth-input" type="password" placeholder="Current password" aria-label="Current password" autocomplete="current-password" required>
              <input v-model="newPassword" class="auth-input" type="password" placeholder="New password" aria-label="New password" autocomplete="new-password" required>
              <button type="submit" class="btn btn--primary btn--sm" :disabled="busy">Save</button>
            </form>
            <p v-if="note?.row === 'password'" class="row-note" :class="{ 'is-error': note.error }" role="status">{{ note.text }}</p>
          </div>

          <div class="row">
            <div class="row-label"><b>Sign out</b><span>On this device</span></div>
            <button type="button" class="btn btn--ghost btn--sm" @click="signOut">Sign out</button>
          </div>
          <div class="row" :class="{ 'is-open': editing === 'delete' }">
            <div class="row-label"><b>Delete account</b><span>All data is removed</span></div>
            <button type="button" class="btn btn--ghost btn--sm" :class="{ 'btn--danger': editing !== 'delete' }" @click="toggle('delete')">{{ editing === 'delete' ? 'Cancel' : 'Delete' }}</button>
            <form v-if="editing === 'delete'" class="row-form row-form--confirm" @submit.prevent="deleteAccount">
              <p class="row-confirm">Your account and your saved concerts are deleted. This can't be undone.</p>
              <button type="submit" class="btn btn--sm btn--danger-solid" :disabled="busy">Delete account</button>
            </form>
            <p v-if="note?.row === 'delete'" class="row-note is-error" role="status">{{ note.text }}</p>
          </div>
        </div>
        <nav class="legal-links" aria-label="Legal">
          <NuxtLink to="/terms">Terms of use</NuxtLink>
          <NuxtLink to="/privacy">Privacy policy</NuxtLink>
          <NuxtLink to="/legal">Legal notice</NuxtLink>
        </nav>
      </div>
    </section>
  </div>
</template>
