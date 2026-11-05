<!-- pages/login.vue -->
<script setup lang="ts">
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
  <div class="login-wrapper bg-amber-400">
    <form class="login-card" @submit.prevent="signIn">
      <h1>Sign in</h1>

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
        autocomplete="current-password"
        required
      >

      <p v-if="errorMessage" class="error">{{ errorMessage }}</p>

      <button type="submit" :disabled="loading">
        {{ loading ? 'Signing in…' : 'Sign in' }}
      </button>

      <NuxtLink to="/register">Create an account</NuxtLink>
    </form>
  </div>
</template>

<style scoped>
.login-wrapper {
  display: flex;
  justify-content: center;
  padding: 4rem 1rem;
}
.login-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  width: 100%;
  max-width: 360px;
}
.error {
  color: #c0392b;
  font-size: 0.875rem;
}
</style>
