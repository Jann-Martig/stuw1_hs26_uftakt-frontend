<script setup>
const supabase = useSupabase()
const events = ref([])
const error = ref(null)

async function getEvents() {
  // venues (name, city, logo) together with the events, so the canvas has them from the start
  const [{ data, error: fetchError }] = await Promise.all([
    supabase.from('music_events').select().eq('is_active', true),
    loadVenues(supabase),
  ])

  if (fetchError) {
    error.value = fetchError
    return
  }

  events.value = data
}

onMounted(() => {
  getEvents()
})

// filter logic only: takes all events, returns the filtered ones + the options for the island
const {
  venues, cities, genres, period, filteredEvents,
  venueOptions, cityOptions, genreOptions, periodOptions, dayCounts, reset,
} = useEventFilter(events)

// logo: reset the filters, leave the focus and let the canvas appear again
const canvas = ref(null)
function goHome() {
  reset()
  canvas.value?.replay()
}
</script>

<template>
  <EventCanvas ref="canvas" :events="filteredEvents" />

  <!-- the island: wordmark, four selectors, account. Wordmark resets the filters -->
  <NavigationBar @home="goHome">
    <EventFilter
      v-model:venues="venues"
      v-model:cities="cities"
      v-model:genres="genres"
      v-model:period="period"
      :venue-options="venueOptions"
      :city-options="cityOptions"
      :genre-options="genreOptions"
      :period-options="periodOptions"
      :day-counts="dayCounts"
    />
  </NavigationBar>
</template>
