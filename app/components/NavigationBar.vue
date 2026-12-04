<script setup lang="ts">
const user = useSupabaseUser()
</script>

<template>
    <nav class="flex justify-between p-4 bg-neutral-800 text-white relative z-50">
        <div class="flex space-x-4">
            <NuxtLink to="/">Home</NuxtLink>
            <NuxtLink to="/feed">My Feed</NuxtLink>
        </div>
        <div class="flex space-x-4">
            <NuxtLink v-if="user" to="/account">My Account</NuxtLink>
            <NuxtLink v-else to="/login">Login</NuxtLink>
        </div>
    </nav>
</template>
