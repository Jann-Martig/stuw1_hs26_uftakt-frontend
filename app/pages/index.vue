<script setup>
const supabase = useSupabase()
const events = ref([])
const error = ref(null)

async function getEvents() {
  const { data, error: fetchError } = await supabase.from('music_events').select()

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
  venueOptions, cityOptions, genreOptions, periodOptions, reset,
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
    />
  </NavigationBar>
</template>
