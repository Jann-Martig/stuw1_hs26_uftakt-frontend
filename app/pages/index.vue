<script setup>
// useEventFilter lädt die Events selbst und lädt bei jeder Filteränderung neu
const { genre, dateFrom, dateTo, events, error } = useEventFilter()
</script>

<template>

    <h2 class="text-3xl text-white p-4">Events:</h2>

    <div class="p-4 flex flex-wrap gap-4">
      <select v-model="genre" class="p-2 rounded-md bg-white text-black">
          <option value="">Alle Genres</option>
          <option value="Techno">Techno</option>
          <option value="Pop">Pop</option>
          <option value="Rock">Rock</option>
          <option value="Metal">Metal</option>
      </select>

      <input type="date" v-model="dateFrom" class="p-2 rounded-md bg-white text-black" />
      <input type="date" v-model="dateTo" :min="dateFrom" class="p-2 rounded-md bg-white text-black" />
    </div>

    <p v-if="error" class="p-4 text-red-400">Events konnten nicht geladen werden.</p>

    <div class="p-4 flex justify-start flex-wrap gap-4">
        <EventCard :eventArray="events" />
    </div>

</template>
