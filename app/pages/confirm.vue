<!--
Landing page for Supabase e-mail links (sign-up confirmation, e-mail change).
The Supabase client exchanges the ?code=… from the URL for a session automatically.
-->

<script setup lang="ts">
const route = useRoute()
const user = useSupabaseUser()

// Supabase reports errors / intermediate steps via query or hash params
const hashParams = import.meta.client
  ? new URLSearchParams(window.location.hash.slice(1))
  : new URLSearchParams()
const param = (key: string) => (route.query[key] as string | undefined) ?? hashParams.get(key) ?? undefined

const errorMessage = param('error_description')
// e.g. "Confirmation link accepted. Please proceed to confirm link sent to the other email"
const infoMessage = param('message')

watch(user, (u) => {
  if (u && !errorMessage && !infoMessage) navigateTo('/')
}, { immediate: true })
</script>

<template>
  <div class="login-wrapper bg-gray-300">
    <div class="login-card">
      <h1>Confirmation</h1>
      <p v-if="errorMessage">{{ errorMessage }}</p>
      <p v-else-if="infoMessage">{{ infoMessage }}</p>
      <p v-else>Confirming… you will be redirected shortly.</p>
      <div class="mt-6">
        <NuxtLink class="btn-back" to="/">Back</NuxtLink>
      </div>
    </div>
  </div>
</template>
