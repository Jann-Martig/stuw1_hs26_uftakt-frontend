<!-- pages/login.vue -->
<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Sign in — uftakt' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

// Already signed in? Skip the form.
if (user.value) {
  await navigateTo('/')
}

// shared with Sign up: switching keeps what was typed (composables/useAuthForm)
const { email, password, clear } = useAuthForm()
const loading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)
// set once the reset mail is sent: the card shows "Check your email" (.auth-sent) over
// the whole card, the form stays underneath, invisible, so the card keeps its size
const sentTo = ref('')

// an error shows in the button itself (red, pages.css .auth-btn.is-error) instead of a
// line above it, so the card keeps its size; changing the email or password resets it
watch([email, password], () => { errorMessage.value = '' })

async function signIn() {
  loading.value = true
  errorMessage.value = ''

  const { error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })

  loading.value = false

  if (error) {
    errorMessage.value = error.message
    return
  }

  // Session is now stored in cookies (SSR) by the module.
  clear()
  await navigateTo('/')
}

// "Forgot password?": the link goes to the email in the field (no extra screen); it opens
// /reset-password, where the new password is set. Supabase answers the same whether the
// account exists or not, so this never tells who is registered.
async function forgot() {
  if (loading.value) return
  if (!email.value.trim()) {
    errorMessage.value = 'Enter your email first'
    return
  }
  loading.value = true
  errorMessage.value = ''
  const { error } = await supabase.auth.resetPasswordForEmail(email.value.trim(), {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  loading.value = false
  if (error) {
    errorMessage.value = error.message
    return
  }
  sentTo.value = email.value.trim()
}
</script>

<template>
  <h1 class="auth-title">Welcome back</h1>

  <form class="auth-form" @submit.prevent="signIn">
    <div class="auth-field">
      <label class="auth-label" for="authEmail">Email</label>
      <input id="authEmail" v-model="email" class="auth-input" type="email" name="email" autocomplete="email" required>
    </div>
    <AuthPassword id="authPw" v-model="password" v-model:shown="showPassword" autocomplete="current-password" />

    <button id="authSubmit" class="auth-btn" :class="{ 'is-error': errorMessage }" type="submit" :disabled="loading">
      <span v-show="!errorMessage" class="auth-btn-label">Sign In</span>
      <AuthArrow v-show="!errorMessage" />
      <span v-show="errorMessage" class="auth-btn-label auth-btn-error" role="alert">{{ errorMessage }}</span>
      <AuthRetry v-show="errorMessage" />
    </button>
    <p class="auth-fine auth-fine--link"><a href="#" @click.prevent="forgot">Forgot password?</a></p>
  </form>

  <div class="auth-sent" :class="{ 'is-on': sentTo }" role="status" :aria-hidden="!sentTo">
    <h1 class="auth-title auth-title--first">Check your email</h1>
    <p class="auth-msg auth-msg--lead">We sent a link to <b>{{ sentTo.split('@')[0] }}<template v-if="sentTo.includes('@')">@<wbr>{{ sentTo.split('@').slice(1).join('@') }}</template></b>. Open it to set a new password.</p>
    <p class="auth-fine">No email? Check your spam folder or <a href="#" @click.prevent="sentTo = ''">try again</a>.</p>
  </div>
</template>
