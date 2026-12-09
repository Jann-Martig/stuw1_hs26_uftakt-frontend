<script setup>
const supabase = useSupabase()
const events = ref([])
const error = ref(null)

async function getEvents() {
  const { data, error: fetchError } = await supabase.from('eventstwo').select()

  if (fetchError) {
    error.value = fetchError
    return
  }

  events.value = data
}

function removeFromFeed(eventId) {
  events.value = events.value.filter(e => e.id !== eventId)
}

onMounted(() => {
  getEvents()
})

// filter logic only: takes all events, returns the filtered ones + the options for the island
const {
  venues, cities, genres, period, filteredEvents,
  venueOptions, cityOptions, genreOptions, periodOptions, reset,
} = useEventFilter(events)
</script>

<template>
  <EventCanvas :events="filteredEvents" @unfavorited="removeFromFeed" />

  <!-- the island: wordmark, four selectors, account. Wordmark resets the filters -->
  <NavigationBar @home="reset">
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
