
<script setup>
const route = useRoute()
const { data: event, error, pending } = await useEvent(route.params.eventId)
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
    <h2 class="text-2xl mb-4">{{ event.event_date }} {{ event.start_time }}</h2>
    <h3 class="text-xl">{{ event.venue }}</h3>
    <h3 class="text-xl mt-3">City: {{ event.city }}</h3>
    <NuxtLink :to="event.detail_url" external class="text-xl underline">Link zu der Event-Page</NuxtLink>
    <NuxtLink v-if="event.ticket_url" :to="event.ticket_url" external class="text-xl underline block">Tickets</NuxtLink>
  </div>
</template>

