<script setup lang="ts">
const { data: concerts } = await useFetch('/api/concerts', { default: () => [] })

const search = ref('')
const genre = ref('')
const venue = ref('')
const date = ref('')
const time = ref('')

// Filtert erst, wenn man 300 ms nicht mehr tippt (aus VueUse)
const searchDebounced = refDebounced(search, 300)

// Auswahl für die Dropdowns aus den vorhandenen Konzerten
const genres = computed(() => [...new Set(concerts.value.map(c => c.genre))].sort())
const venues = computed(() => [...new Set(concerts.value.map(c => c.venue))].sort())

const filtered = computed(() =>
  concerts.value.filter(c =>
    (c.title + ' ' + c.artist).toLowerCase().includes(searchDebounced.value.toLowerCase()) &&
    (!genre.value || c.genre === genre.value) &&
    (!venue.value || c.venue === venue.value) &&
    (!date.value || c.startsAt >= date.value) &&
    (!time.value || timeSlot(c.startsAt) === time.value)
  )
)
</script>

<template>
  <section>
    <h1>ConcertHub</h1>

    <ConcertFilterBar
      v-model:search="search"
      v-model:genre="genre"
      v-model:venue="venue"
      v-model:date="date"
      v-model:time="time"
      :genres="genres"
      :venues="venues"
    />

    <p v-if="!filtered.length">Keine Konzerte gefunden.</p>
    <div class="feed">
      <ConcertCard v-for="concert in filtered" :key="concert.id" :concert="concert" />
    </div>
  </section>
</template>

<style scoped>
.feed {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1rem;
}
</style>
