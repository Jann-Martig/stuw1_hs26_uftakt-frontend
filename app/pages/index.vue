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
</script>

<template>
  <NavigationBar />

  <EventCanvas :events="events" @unfavorited="removeFromFeed" />
</template>
