<script setup>

//props: Data coming in from the Parent
defineProps({
    eventArray: Object,
})

</script>


<template>

    <div class="w-84 h-64 max-h-64 p-3 border-2 border-white rounded-md bg-white" 
    v-for="event in eventArray" 
    :key="event.id">
        <NuxtLink :to="`/event/${event.id}`">
            <NuxtImg
            v-if="event.img_link"
            :src="event.img_link"
            :alt="event.title"
            fit="cover"
            loading="lazy"
            class="w-full max-w-2xl h-full rounded-lg mb-4 max-h-42 object-cover"
            />
            <img v-else src="/placeholder.png" alt="No image" class="w-full h-42 max-w-2xl rounded-lg mb-4 max-h-42 object-cover" />
            <h4 class="font-semibold text-nowrap">{{ event.title }} <span v-if="event.status">({{ event.status }})</span></h4>
            <h5>{{ event.event_date }}</h5>
        </NuxtLink>
    </div>

</template>