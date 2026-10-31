<script setup>
const route = useRoute()
const supabase = useSupabase()
const eventId = route.params.eventId

const { data: event, error, pending } = await useAsyncData(
  `event-${eventId}`,
  async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('id', eventId)
      .single()             // returns the row object instead of an array

    if (error) {
      throw createError({ statusCode: 404, statusMessage: 'Event not found' })
    }
    return data
  }
)
</script>

<template>
  <div v-if="pending">Loading…</div>
  <div v-else-if="error">{{ error.message }}</div>
  <div v-else-if="event" class="text-white p-6">
    <h1 class="text-4xl">{{ event.title }} <span v-if="event.status">({{ event.status }})</span></h1>
    <h2 class="text-2xl mb-4">{{ event.event_date }}  {{ event.start_time }}</h2>
    <h3 class="text-xl">{{ event.venue }}, {{ event.city }}</h3>
    <NuxtLink :to="`${event.detail_url}`" external class="text-xl underline">Link zu der Event-Page</NuxtLink>
  </div>
</template>
