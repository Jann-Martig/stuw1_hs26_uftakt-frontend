<script setup lang="ts">
// Every error (a page that doesn't exist, or something that broke): the confirmation
// card on the quiet tile canvas (layouts/auth.vue — without the Sign In / Sign Up tabs
// while an error is shown), a button back to the canvas, like confirm.vue's.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)

useHead({ title: computed(() => `${notFound.value ? 'Page not found' : 'Something went wrong'} — uftakt`) })

// clears the error and goes to the canvas (a plain link would keep the error shown)
const back = () => clearError({ redirect: '/' })
</script>

<template>
  <NuxtLayout name="auth">
    <h1 class="auth-title auth-title--first">{{ notFound ? 'Page not found' : 'Something went wrong' }}</h1>
    <p class="auth-msg auth-msg--lead">{{ notFound ? 'This page doesn’t exist, or the link is out of date.' : 'Please try again in a moment.' }}</p>
    <button type="button" class="auth-btn auth-btn--back" @click="back">
      <span class="auth-btn-label">Back to the canvas</span>
      <svg class="auth-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3M4 9l6-6 6 6" /></svg>
    </button>
  </NuxtLayout>
</template>
