<script setup>
// The four selectors of the island. Options and logic come from useEventFilter.
defineProps({
  venueOptions: { type: Array, default: () => [] },
  cityOptions: { type: Array, default: () => [] },
  genreOptions: { type: Array, default: () => [] },
  periodOptions: { type: Array, default: () => [] },
})

const venues = defineModel('venues', { type: Array, default: () => [] })
const cities = defineModel('cities', { type: Array, default: () => [] })
const genres = defineModel('genres', { type: Array, default: () => [] })
const period = defineModel('period', { type: String, default: 'upcoming' })

const periodLabel = computed(() => PERIODS.find(p => p.value === period.value)?.label ?? 'All upcoming')
</script>

<template>
  <FilterSelect
    v-model="venues"
    multiple
    logos
    :options="venueOptions"
    :label="filterLabel('venue', venues, v => venueInfo(v).name)"
  />
  <FilterSelect
    v-model="cities"
    multiple
    :options="cityOptions"
    :label="filterLabel('city', cities)"
  />
  <FilterSelect
    v-model="genres"
    multiple
    :options="genreOptions"
    :label="filterLabel('genre', genres)"
  />
  <FilterSelect
    v-model="period"
    default-value="upcoming"
    :options="periodOptions"
    :label="periodLabel"
  />
</template>
