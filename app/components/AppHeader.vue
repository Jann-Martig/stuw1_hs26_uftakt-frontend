<script setup lang="ts">
const links = [
  { label: 'Home', to: '/' },
  { label: 'Profil', to: '/profil' },
  { label: 'Registrieren', to: '/registrieren' },
]
</script>

<template>
  <header>
    <nav>
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to">
        {{ link.label }}
      </NuxtLink>
    </nav>
  </header>
</template>

<style scoped>
nav {
  display: flex;
  gap: 1rem;
  padding: 1rem;
}

.router-link-exact-active {
  font-weight: bold;
}
</style>
