<script setup lang="ts">
const supabase = useSupabaseClient()
const user = useSupabaseUser()

if (user.value) {
  await navigateTo('/')
}

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

async function signUp() {
  errorMessage.value = ''
  successMessage.value = ''

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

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
  <div class="register-wrapper bg-amber-400">
    <form class="register-card" @submit.prevent="signUp">
      <h1>Create account</h1>

      <label for="email">Email</label>
      <input
        id="email"
        v-model="email"
        type="email"
        autocomplete="email"
        required
      >

      <label for="password">Password</label>
      <input
        id="password"
        v-model="password"
        type="password"
        autocomplete="new-password"
        required
      >

      <label for="confirm-password">Confirm password</label>
      <input
        id="confirm-password"
        v-model="confirmPassword"
        type="password"
        autocomplete="new-password"
        required
      >

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>
      <p v-if="successMessage" class="success">{{ successMessage }}</p>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Creating account…' : 'Create account' }}
      </button>

      <NuxtLink to="/login">Already have an account? Sign in</NuxtLink>
    </form>
  </div>
</template>

<style scoped>
.register-wrapper {
  display: flex;
  justify-content: center;
  padding: 4rem 1rem;
}
.register-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  max-width: 360px;
}
.error { color: #c0392b; font-size: 0.875rem; }
.success { color: #27703f; font-size: 0.875rem; }
</style>
