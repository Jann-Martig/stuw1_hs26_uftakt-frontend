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

// phones show short words: the list's name, or the chosen date range
const PERIOD_SHORT = { today: 'Today', thisWeek: 'This week', nextWeek: 'Next week', thisMonth: 'This month', nextMonth: 'Next month' }

// only one menu is open at a time
const open = ref(null)
</script>

<template>
  <FilterSelect
    v-model="venues"
    v-model:open="open"
    name="venue"
    title="Venues"
    multiple
    logos
    :options="venueOptions"
    :label="filterLabel('venue', venues, v => venueInfo(v).name)"
  />
  <FilterSelect
    v-model="cities"
    v-model:open="open"
    name="city"
    title="Cities"
    multiple
    :options="cityOptions"
    :label="filterLabel('city', cities)"
  />
  <FilterSelect
    v-model="genres"
    v-model:open="open"
    name="genre"
    title="Genres"
    multiple
    :options="genreOptions"
    :label="filterLabel('genre', genres)"
  />
  <FilterSelect
    v-model="period"
    v-model:open="open"
    name="when"
    title="When"
    default-value="upcoming"
    :options="periodOptions"
    :label="periodLabel"
    :short="PERIOD_SHORT[period]"
  />
</template>
