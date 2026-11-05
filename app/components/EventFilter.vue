<script setup>
const { city, dateFrom, dateTo, reset } = useEventFilter()
</script>

<template>
  <div class="p-4 flex flex-wrap gap-4">
    <select v-model="city" class="p-2 rounded-md bg-white text-black">
      <option value="">Alle Städte</option>
      <option value="Zürich">Zürich</option>
      <option value="Genf">Genf</option>
      <option value="Basel">Basel</option>
      <option value="Bern">Bern</option>
    </select>

    <input type="date" v-model="dateFrom" class="p-2 rounded-md bg-white text-black" />
    <input type="date" v-model="dateTo" :min="dateFrom" class="p-2 rounded-md bg-white text-black" />

    <button @click="reset" class="p-2 rounded-md bg-white text-black">Zurücksetzen</button>
  </div>
</template>
