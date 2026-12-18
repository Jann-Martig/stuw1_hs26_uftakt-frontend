<!--
Landing page of the "Forgot password?" mail (login.vue → resetPasswordForEmail).
The Supabase client exchanges the ?code=… from the URL for a session automatically; with
it the new password is set (updateUser), then the canvas opens, signed in.
The link only works in the browser where it was requested (Supabase keeps a check value
there) and only once — otherwise the page says so and leads back to Sign in.
-->

<script setup lang="ts">
definePageMeta({ layout: 'auth', authTabs: false })
useHead({ title: 'New password — uftakt' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const route = useRoute()

// Supabase reports a broken / used link via query or hash params
const hashParams = import.meta.client
  ? new URLSearchParams(window.location.hash.slice(1))
  : new URLSearchParams()
const linkError = (route.query.error_description as string | undefined) ?? hashParams.get('error_description') ?? ''

const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
// checking: waiting for the session from the link; ready: the form; invalid: no session —
// then .auth-sent covers the whole card, the form stays underneath, invisible, so the
// card keeps its size (pages.css). No comments in the template: a page with several
// root nodes and a comment broke the page transition before (register.vue).
const state = ref<'checking' | 'ready' | 'invalid'>(linkError ? 'invalid' : 'checking')

// an error shows in the button itself, as on Sign in; typing resets it
watch(password, () => { errorMessage.value = '' })

let timer: ReturnType<typeof setTimeout> | undefined
watch(user, (u) => {
  if (u && state.value === 'checking') state.value = 'ready'
}, { immediate: true })
onMounted(() => {
  // the code exchange takes a moment; no session after that → the link doesn't work here
  timer = setTimeout(() => { if (state.value === 'checking') state.value = 'invalid' }, 5000)
})
onBeforeUnmount(() => clearTimeout(timer))

async function save() {
  if (state.value !== 'ready' || loading.value) return
  loading.value = true
  errorMessage.value = ''
  const { error } = await supabase.auth.updateUser({ password: password.value })
  loading.value = false
  if (error) {
    errorMessage.value = error.message
    return
  }
  password.value = ''
  await navigateTo('/')
}
</script>

<template>
  <h1 class="auth-title auth-title--first">Set a new password</h1>

  <form class="auth-form" @submit.prevent="save">
    <AuthPassword id="authPw" v-model="password" v-model:shown="showPassword" label="New password" autocomplete="new-password" />

    <button id="authSubmit" class="auth-btn" :class="{ 'is-error': errorMessage }" type="submit" :disabled="loading || state !== 'ready'">
      <span v-show="!errorMessage" class="auth-btn-label">{{ state === 'ready' ? 'Save password' : 'Checking link…' }}</span>
      <AuthArrow v-show="!errorMessage" />
      <span v-show="errorMessage" class="auth-btn-label auth-btn-error" role="alert">{{ errorMessage }}</span>
      <AuthRetry v-show="errorMessage" />
    </button>
  </form>

  <div class="auth-sent" :class="{ 'is-on': state === 'invalid' }" role="status" :aria-hidden="state !== 'invalid'">
    <h1 class="auth-title auth-title--first">Set a new password</h1>
    <p class="auth-msg auth-msg--lead">{{ linkError || 'This link has expired or was opened in another browser.' }} Request a new one with “Forgot password?” on Sign in.</p>
    <NuxtLink class="auth-btn auth-btn--next" to="/login">
      <span class="auth-btn-label">Sign In</span>
      <AuthArrow />
    </NuxtLink>
  </div>
</template>
