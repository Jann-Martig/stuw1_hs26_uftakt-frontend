<script setup>
defineProps({
  cities: Array,
  venues: Array,
  genres: Array,
})

const city = defineModel('city')
const venue = defineModel('venue')
const genre = defineModel('genre')
const period = defineModel('period')
</script>

<template>
  <div class="fixed top-20 left-1/2 z-40 -translate-x-1/2 flex gap-2 bg-white p-3 border-2 border-dashed border-neutral-400">
    <select v-model="city" class="border px-2 py-1">
      <option value="">Alle Städte</option>
      <option v-for="c in cities" :key="c" :value="c">{{ c }}</option>
    </select>

    <select v-model="venue" class="border px-2 py-1">
      <option value="">Alle Venues</option>
      <option v-for="v in venues" :key="v" :value="v">{{ v }}</option>
    </select>

    <select v-model="genre" class="border px-2 py-1">
      <option value="">Alle Genres</option>
      <option v-for="g in genres" :key="g" :value="g">{{ g }}</option>
    </select>

    <select v-model="period" class="border px-2 py-1">
      <option value="">Jederzeit</option>
      <option value="today">Heute</option>
      <option value="nextWeekend">Nächstes Wochenende</option>
      <option value="thisWeek">Diese Woche</option>
      <option value="nextWeek">Nächste Woche</option>
      <option value="thisMonth">Diesen Monat</option>
      <option value="nextMonth">Nächsten Monat</option>
    </select>
  </div>
</template>