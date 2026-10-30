<script setup>
const supabase = useSupabase()
const events = ref([])
const error = ref(null)

async function getEvents() {
  const { data, error: fetchError } = await supabase.from('events').select()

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

    <h2>Events:</h2>

    <div class="grid">
        <EventCard
        :eventArray="events"> 
        </EventCard>
    </div>
    
</template>

<style scoped>

.grid {
    display: flex;
    justify-content: flex-start;
    flex-wrap: wrap;
    gap: 16px;
}

</style>