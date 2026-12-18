<script setup lang="ts">
// Terms of use, privacy policy and legal notice: one text card in the account layout
// (the quiet grid, the circle back to the canvas; no Favorites / Settings switch —
// definePageMeta({ layout: 'account', legal: true })). As wide as the settings card,
// it grows with its text and the page scrolls. The three link to each other at the end.
defineProps<{ title: string, updated: string }>()

const view = inject<any>('accountView')
const card = ref<HTMLElement | null>(null)
function sizeCard() {
  if (!card.value) return
  const { W, H, k } = view.favSize()
  card.value.style.width = `${W * k}px`
  card.value.style.minHeight = `${H * k}px`
}

const PAGES = [
  { to: '/terms', label: 'Terms of use' },
  { to: '/privacy', label: 'Privacy policy' },
  { to: '/legal', label: 'Legal notice' },
]

onMounted(() => {
  sizeCard()
  view.show(card.value, 'legal')
  addEventListener('resize', sizeCard)
})
onBeforeUnmount(() => removeEventListener('resize', sizeCard))
</script>

<template>
  <div class="accv-layer">
    <article ref="card" class="accv-card legal" aria-labelledby="legalTitle">
      <div class="accv-body">
        <h1 id="legalTitle" class="accv-title">{{ title }}</h1>
        <p class="accv-lead">Last updated {{ updated }}</p>
        <slot />
        <nav class="legal-links" aria-label="Legal">
          <NuxtLink v-for="p in PAGES" :key="p.to" :to="p.to">{{ p.label }}</NuxtLink>
        </nav>
      </div>
    </article>
  </div>
</template>
