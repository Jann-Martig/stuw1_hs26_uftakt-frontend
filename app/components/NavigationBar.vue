<script setup>
// The island: logo · filters (slot) · account — one pill at the top (phones: the
// filters and the account as two islands at the bottom, no logo). styles.css, "Chrome".
// The logo resets the filters (index.vue). Signed in, the account is the first letter
// of the email and goes straight to the favorites; Settings is one tap away there.
const emit = defineEmits(['home'])

const user = useSupabaseUser()
const initial = computed(() => {
  const u = user.value
  const name = u?.user_metadata?.username || u?.user_metadata?.name || u?.email || '?'
  return name.trim().charAt(0).toUpperCase()
})
</script>

<template>
  <header class="topbar">
    <div id="island" class="island">
      <NuxtLink to="/" class="wordmark" aria-label="Back to the start" @click="emit('home')">
        <span class="wordmark-logo" role="img" aria-label="uftakt" />
      </NuxtLink>
      <template v-if="$slots.default">
        <span class="island-sep" aria-hidden="true" />
        <nav id="filters" class="filters" aria-label="Filters"><slot /></nav>
      </template>
      <span class="island-sep" aria-hidden="true" />
      <NuxtLink v-if="user" to="/feed" class="me me--avatar" aria-label="Favorites">{{ initial }}</NuxtLink>
      <NuxtLink v-else to="/login" class="me" aria-label="Sign in">
        <span class="me-label">Sign in</span>
        <svg class="me-person" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8" /><path d="M4.8 20c.9-3.6 3.7-5.6 7.2-5.6s6.3 2 7.2 5.6" /></svg>
      </NuxtLink>
    </div>
  </header>
</template>
