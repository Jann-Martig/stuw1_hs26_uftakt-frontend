<script setup>


//props: Data coming in from the Parent
defineProps({
    eventArray: Object,
})

</script>


<template>

    <div class="card" 
    v-for="event in eventArray" 
    :key="event.id">
        <NuxtLink :to="`/event/${event.id}`">
            <h4>{{ event.title }} <span v-if="event.status">({{ event.status }})</span></h4>
            <h5>{{ event.event_date }}</h5>
        </NuxtLink>
        
    </div>

</template>


<style scoped>

.card {
    width: 170px;
    padding: 12px;
    border: 2px solid black;
    border-radius: 10px;
    background-color: beige;
}

</style>