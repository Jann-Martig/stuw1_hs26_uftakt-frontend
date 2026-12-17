<template>
  <div>
    <NuxtRouteAnnouncer />
    <!-- layouts/auth.vue (login, register, confirm) and layouts/account.vue (favorites,
         settings) stay in place while you switch between their pages -->
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>
