<script setup>
// Popover below a button of the island. Centred under the button,
// 8 below the island, at least 12 from the screen edge.
const props = defineProps({
  open: Boolean,
  anchor: { type: null, default: null }, // the button element
  width: { type: Number, default: 300 },
})
const emit = defineEmits(['close'])

const panel = ref(null)
const pos = ref({ top: 0, left: 0, width: props.width, maxHeight: 440 })

function place() {
  const a = props.anchor
  if (!a) return
  const island = a.closest('.island') ?? a
  const ir = island.getBoundingClientRect()
  const ar = a.getBoundingClientRect()
  const vw = window.innerWidth
  const width = Math.min(props.width, vw - 24)
  const left = Math.min(Math.max(ar.left + ar.width / 2 - width / 2, 12), vw - 12 - width)
  const top = ir.bottom + 8
  pos.value = { top, left, width, maxHeight: Math.min(440, window.innerHeight - top - 12) }
}

// click outside (not on the button, not in the panel) or Esc closes
function onPointerDown(e) {
  if (panel.value?.contains(e.target) || props.anchor?.contains(e.target)) return
  emit('close')
}
function onKeyDown(e) {
  if (e.key === 'Escape') emit('close')
}

function listen(on) {
  const fn = on ? 'addEventListener' : 'removeEventListener'
  document[fn]('pointerdown', onPointerDown, true)
  window[fn]('keydown', onKeyDown)
  window[fn]('resize', place)
  window[fn]('scroll', place, true) // island scrolls horizontally on mobile
}

watch(() => props.open, (open) => {
  if (open) place()
  listen(open)
})
onBeforeUnmount(() => listen(false))
</script>

<template>
  <Teleport to="body">
    <Transition name="panel">
      <div
        v-if="open"
        ref="panel"
        class="panel"
        :style="{
          top: `${pos.top}px`,
          left: `${pos.left}px`,
          width: `${pos.width}px`,
          maxHeight: `${pos.maxHeight}px`,
        }"
      >
        <slot />
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.panel {
  position: fixed;
  z-index: 60;
  display: flex;
  flex-direction: column;
  padding: 6px;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .05), 0 18px 48px rgba(0, 0, 0, .14);
  transform-origin: top center;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.4;
  color: #2c2c2c;
}

.panel-enter-active,
.panel-leave-active {
  transition:
    opacity 180ms cubic-bezier(.2, .8, .2, 1),
    transform 180ms cubic-bezier(.2, .8, .2, 1);
}
.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(.98);
}
</style>
