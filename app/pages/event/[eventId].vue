<script setup>
const route = useRoute()
const supabase = useSupabase()
const eventId = route.params.eventId

const { data: event, error, pending } = await useAsyncData(
  `event-${eventId}`,
  async () => {
    const { data, error } = await supabase
      .from('eventsnew')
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
    <NuxtImg
      v-if="event.img_link"
      :src="event.img_link"
      :alt="event.title"
      width="800"
      height="450"
      fit="cover"
      loading="lazy"
      class="w-full max-w-2xl rounded-lg mb-4"
    />
    <img v-else src="/placeholder.png" alt="No image" class="w-full max-w-2xl rounded-lg mb-4" />

    <h1 class="text-4xl">{{ event.title }} <span v-if="event.status">({{ event.status }})</span></h1>
    <h2 class="text-2xl mb-4">{{ event.date }} {{ event.time }}</h2>
    <h3 class="text-xl">{{ event.venue }}</h3>
    <NuxtLink :to="event.event_link" external class="text-xl underline">Link zu der Event-Page</NuxtLink>
    <h3 class="text-xl mt-3">Genres: {{ event.genre }}</h3>
  </div>
</template>

