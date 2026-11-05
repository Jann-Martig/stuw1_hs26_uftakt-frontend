<script setup>
const supabase = useSupabase()
const events = ref([])
const error = ref(null)

async function getEvents() {
  const { data, error: fetchError } = await supabase.from('eventsnew').select()

  if (fetchError) {
    error.value = fetchError
    return
  }

  events.value = data
}

onMounted(() => {
  getEvents()
})


</script>

<template>

  <NavigationBar></NavigationBar>

  <h2 class="text-3xl text-white p-4">Events</h2>

  <div class="p-4 flex justify-start flex-wrap gap-4">
      <EventCard :eventArray="events" @unfavorited="removeFromFeed" />
  </div>
    
</template>