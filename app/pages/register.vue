<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useHead({ title: 'Sign up — uftakt' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

if (user.value) {
  await navigateTo('/')
}

const email = ref('')
const password = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const showPassword = ref(false)

async function signUp() {
  errorMessage.value = ''
  successMessage.value = ''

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
    successMessage.value =
      'Check your inbox — we sent you a link to confirm your e-mail address.'
    return
  }

  // autoconfirm is on: the user is signed in immediately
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

    <p v-if="errorMessage" class="auth-msg auth-msg--error" role="alert">{{ errorMessage }}</p>
    <p v-if="successMessage" class="auth-msg" role="status">{{ successMessage }}</p>

    <button id="authSubmit" class="auth-btn" type="submit" :disabled="loading">
      <span class="auth-btn-label">Sign Up</span>
      <AuthArrow />
    </button>
    <p class="auth-fine">By signing up you accept the <a href="#" @click.prevent>terms of use</a> and the <a href="#" @click.prevent>privacy policy</a>.</p>
  </form>
</template>
