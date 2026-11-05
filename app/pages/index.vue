<script setup>
const filter = useEventFilter()
const { data: events, error } = useEventList(filter)



</script>

<template>

  <NavigationBar></NavigationBar>

  <h2 class="text-3xl text-white p-4">Events</h2>

  <EventFilter />

  <p v-if="error" class="p-4 text-red-400">{{ error.message }}</p>


<div class="p-4 flex justify-start flex-wrap gap-4">
  <EventCard :eventArray="events" />
</div>
    
</template>