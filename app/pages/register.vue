<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Sign up — uftakt' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

if (user.value) {
  await navigateTo('/')
}

// shared with Sign in: switching keeps what was typed (composables/useAuthForm)
const { email, password, clear } = useAuthForm()
const loading = ref(false)
const errorMessage = ref('')
// set once Supabase sent the confirmation mail: the card shows the "Confirm your email"
// screen (.auth-sent) over the whole card. The form stays underneath, invisible, so the
// card keeps exactly its size (pages.css).
const sentTo = ref('')
const showPassword = ref(false)

// an error shows in the button itself (red, pages.css .auth-btn.is-error) instead of a
// line above it, so the card keeps its size; changing the email or password resets it
watch([email, password], () => { errorMessage.value = '' })

async function signUp() {
  errorMessage.value = ''

  loading.value = true

  const { data, error } = await supabase.auth.signUp({
    email: email.value,
    password: password.value,
    options: {
      emailRedirectTo: `${window.location.origin}/confirm`,
    },
  })

  loading.value = false

  if (error) {
    errorMessage.value = error.message
    return
  }

  // session is null => email confirmation required, user is NOT signed in yet
  if (!data.session) {
    sentTo.value = email.value
    password.value = ''   // the account exists now: Sign in or "try again" keep only the email
    return
  }

  // autoconfirm is on: the user is signed in immediately
  clear()
  await navigateTo('/')
}
</script>

<template>
  <h1 class="auth-title">Create account</h1>

  <form class="auth-form" @submit.prevent="signUp">
    <div class="auth-field">
      <label class="auth-label" for="authEmail">Email</label>
      <input id="authEmail" v-model="email" class="auth-input" type="email" name="email" autocomplete="email" required>
    </div>
    <AuthPassword id="authPw" v-model="password" v-model:shown="showPassword" autocomplete="new-password" />

    <button id="authSubmit" class="auth-btn" :class="{ 'is-error': errorMessage }" type="submit" :disabled="loading">
      <span v-show="!errorMessage" class="auth-btn-label">Sign Up</span>
      <AuthArrow v-show="!errorMessage" />
      <span v-show="errorMessage" class="auth-btn-label auth-btn-error" role="alert">{{ errorMessage }}</span>
      <AuthRetry v-show="errorMessage" />
    </button>
    <p class="auth-fine">By signing up you accept the <NuxtLink to="/terms">terms of use</NuxtLink> and the <NuxtLink to="/privacy">privacy policy</NuxtLink>.</p>
  </form>

  <div class="auth-sent" :class="{ 'is-on': sentTo }" role="status" :aria-hidden="!sentTo">
    <h1 class="auth-title auth-title--first">Confirm your email</h1>
    <p class="auth-msg auth-msg--lead">We sent a link to <b>{{ sentTo.split('@')[0] }}<template v-if="sentTo.includes('@')">@<wbr>{{ sentTo.split('@').slice(1).join('@') }}</template></b>. Open it to activate your account.</p>
    <p class="auth-fine">No email? Check your spam folder or <a href="#" @click.prevent="sentTo = ''">try again</a>.</p>
  </div>
</template>
