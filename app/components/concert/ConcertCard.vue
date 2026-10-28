<script setup lang="ts">
defineProps<{
  concert: {
    id: number
    title: string
    artist: string
    venue: string
    city: string
    genre: string
    startsAt: string
    url: string
    mainpicture: string
  }
}>()

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString('de-CH', { dateStyle: 'medium', timeStyle: 'short' })
</script>

<template>
  <article class="card">
    <img class="card-img" :src="concert.mainpicture" :alt="concert.title" />
    <p class="meta">{{ formatDate(concert.startsAt) }} · {{ concert.genre }}</p>
    <h2>{{ concert.title }}</h2>
    <p>{{ concert.artist }}</p>
    <p class="meta">{{ concert.venue }}, {{ concert.city }}</p>
    <a class="button" :href="concert.url" target="_blank" rel="noopener">Zur Website</a>
  </article>
</template>

<style scoped>
.card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1rem;
}

.card img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 4px;
}

.card h2 {
  margin: 0.25rem 0;
}

.meta {
  color: #666;
  font-size: 0.9rem;
}
.button {
  display: inline-block;
  margin-top: 0.5rem;
  padding: 0.5rem 1rem;
  background-color: #007bff;
  color: white;
  text-decoration: none;
  border-radius: 4px;
}

.card-img {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 4px;
}
</style>
