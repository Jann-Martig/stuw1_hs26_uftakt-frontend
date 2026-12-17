<script setup>
// The menu of a selector in the island (styles.css, .sel-pop).
// Desktop: under its own button, 8 below the island, at least 12 from the screen edge.
// Phones: the filter island sits at the bottom — every menu opens above it, centred
// on the screen, at most up to the top.
const props = defineProps({
  open: Boolean,
  anchor: { type: null, default: null }, // the button element
  width: { type: Number, default: 300 },
})
const emit = defineEmits(['close'])

const panel = ref(null)
const style = ref({})

// the notch / status bar (iPhone, installed app): the page runs under it
function safeTop() {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top,0px);visibility:hidden'
  document.body.appendChild(probe)
  const h = probe.offsetHeight
  probe.remove()
  return h
}

function place() {
  const a = props.anchor
  if (!a) return
  const r = a.getBoundingClientRect()
  const w = Math.min(props.width, innerWidth - 24)
  let next
  if (innerWidth < 760) {
    const isl = (document.getElementById('filters') ?? a).getBoundingClientRect()
    next = {
      width: `${w}px`,
      left: `${(innerWidth - w) / 2}px`,
      bottom: `${innerHeight - isl.top + 8}px`,
      maxHeight: `${Math.max(160, isl.top - 8 - safeTop() - 12)}px`,
      transformOrigin: 'bottom center',
    }
  }
  else {
    const isl = (document.getElementById('island') ?? a).getBoundingClientRect()
    next = {
      width: `${w}px`,
      left: `${Math.min(Math.max(r.left + r.width / 2 - w / 2, 12), innerWidth - w - 12)}px`,
      top: `${isl.bottom + 8}px`,
    }
  }
  // only when it moved (place runs after every update)
  if (JSON.stringify(next) !== JSON.stringify(style.value)) style.value = next
}

// click anywhere else (not on the button, not in the menu) or Esc closes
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
}

watch(() => props.open, async (open) => {
  listen(open)
  if (!open) return
  place()
  await nextTick()
  panel.value?.animate(
    [{ opacity: 0, transform: `translateY(${innerWidth < 760 ? 6 : -6}px) scale(.98)` }, { opacity: 1, transform: 'none' }],
    { duration: 180, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
  )
})
// a choice changes the button's label (and width) → follow the button
onUpdated(() => { if (props.open) place() })
onBeforeUnmount(() => listen(false))
</script>

<template>
  <Teleport to="body">
    <div v-if="open" ref="panel" class="sel-pop" :style="style">
      <slot />
    </div>
  </Teleport>
</template>
