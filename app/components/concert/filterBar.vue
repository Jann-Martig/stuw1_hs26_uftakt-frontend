<script setup lang="ts">
defineProps<{
  genres: string[]
  venues: string[]
}>()

const search = defineModel<string>('search')
const genre = defineModel<string>('genre')
const venue = defineModel<string>('venue')
const date = defineModel<string>('date')
const time = defineModel<string>('time')
</script>

<template>
  <div class="filters">
    <input v-model="search" type="search" placeholder="Konzert suchen …" />

    <select v-model="genre">
      <option value="">Alle Genres</option>
      <option v-for="g in genres" :key="g" :value="g">{{ g }}</option>
    </select>

    <select v-model="venue">
      <option value="">Alle Lokale</option>
      <option v-for="v in venues" :key="v" :value="v">{{ v }}</option>
    </select>

    <label>
      ab
      <input v-model="date" type="date" />
    </label>

    <select v-model="time">
      <option value="">Jede Uhrzeit</option>
      <option v-for="t in timeSlots" :key="t" :value="t">{{ t }}</option>
    </select>
  </div>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}
</style>
