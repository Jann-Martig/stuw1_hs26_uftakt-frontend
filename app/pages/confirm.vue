<!--
Landing page for Supabase e-mail links (sign-up confirmation, e-mail change).
The Supabase client exchanges the ?code=… from the URL for a session automatically.
-->

<script setup lang="ts">
definePageMeta({ layout: 'auth', authTabs: false })
useHead({ title: 'Confirmation — uftakt' })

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
  <h1 class="auth-title auth-title--first">Confirmation</h1>
  <p v-if="errorMessage" class="auth-msg auth-msg--error auth-msg--lead">{{ errorMessage }}</p>
  <p v-else-if="infoMessage" class="auth-msg auth-msg--lead">{{ infoMessage }}</p>
  <p v-else class="auth-msg auth-msg--lead">Confirming… you will be redirected shortly.</p>
  <NuxtLink class="auth-btn auth-btn--back" to="/">
    <span class="auth-btn-label">Back</span>
    <svg class="auth-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3M4 9l6-6 6 6" /></svg>
  </NuxtLink>
</template>
