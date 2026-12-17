<script setup>
// Short message at the bottom of the screen ("Saved to your profile."), optionally
// with a link. toast = { id, message, action?: { label, to } }; null fades it out.
const props = defineProps({
  toast: { type: Object, default: null },
})

// the last message stays while the toast fades out
const shown = shallowRef(null)
const on = ref(false)
watch(() => props.toast, (t) => {
  if (!t) { on.value = false; return }
  shown.value = t
  requestAnimationFrame(() => (on.value = true))
})
</script>

<template>
  <Teleport to="body">
    <div v-if="shown" class="toast" :class="{ 'is-on': on }" role="status">
      <span>{{ shown.message }}</span>
      <NuxtLink v-if="shown.action" :to="shown.action.to">{{ shown.action.label }}</NuxtLink>
    </div>
  </Teleport>
</template>
