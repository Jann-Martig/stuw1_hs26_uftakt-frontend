<script setup>
// The arrow in the Sign In / Sign Up button (pages.css .auth-arrow). In the design
// both tabs share one button, so switching turns the arrow (CSS transition, 0.35s).
// Here /login and /register are two pages, each with its own button: the old arrow
// hands its angle (as it is right now, also mid-turn) to the new one, which starts
// there and turns on with the same CSS transition.
import { onBeforeUnmount, onMounted, ref } from 'vue'

const el = ref(null)

onMounted(() => {
  const from = handOver
  handOver = null
  if (!from || performance.now() - from.at > 1000 || !el.value) return
  const s = el.value.style
  s.transition = 'none'
  s.transform = from.transform
  el.value.getBoundingClientRect()          // commit the start angle
  s.transition = ''
  s.transform = ''                          // → the CSS rule's angle, with its transition
})
onBeforeUnmount(() => {
  if (el.value) handOver = { transform: getComputedStyle(el.value).transform, at: performance.now() }
})
</script>

<script>
let handOver = null
</script>

<template>
  <svg ref="el" class="auth-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3M4 9l6-6 6 6" /></svg>
</template>
