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

// filter logic only: takes all events, returns the filtered ones
const { city, venue, genre, period, filteredEvents, cities, venues, genres } = useEventFilter(events)
</script>

<template>
  <NavigationBar />

  <EventFilter
    v-model:city="city"
    v-model:venue="venue"
    v-model:genre="genre"
    v-model:period="period"
    :cities="cities"
    :venues="venues"
    :genres="genres"
  />

  <EventCanvas :events="filteredEvents" @unfavorited="removeFromFeed" />
</template>