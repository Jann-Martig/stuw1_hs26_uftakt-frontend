<script setup>

//props: Data coming in from the Parent
defineProps({
    eventArray: Object,
})

</script>


<template>

    <div class="w-42 p-3 border-2 border-white rounded-md bg-white" 
    v-for="event in eventArray" 
    :key="event.id">
        <NuxtLink :to="`/event/${event.id}`">
            <h4 class="font-semibold">{{ event.title }} <span v-if="event.status">({{ event.status }})</span></h4>
            <h5>{{ event.event_date }}</h5>
        </NuxtLink>
    </div>

</template>