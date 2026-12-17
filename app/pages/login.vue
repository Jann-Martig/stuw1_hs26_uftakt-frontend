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

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')
const showPassword = ref(false)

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
  await navigateTo('/')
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

    <p v-if="errorMessage" class="auth-msg auth-msg--error" role="alert">{{ errorMessage }}</p>

    <button id="authSubmit" class="auth-btn" type="submit" :disabled="loading">
      <span class="auth-btn-label">Sign In</span>
      <AuthArrow />
    </button>
    <p class="auth-fine auth-fine--link"><a href="#" @click.prevent>Forgot password?</a></p>
  </form>
</template>
