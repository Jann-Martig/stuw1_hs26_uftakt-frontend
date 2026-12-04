<template>
  <div
    ref="wrapEl"
    class="canvas-root"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @wheel="onWheel"
    @click.capture="onClickCapture"
  >
    <canvas ref="canvasEl" class="grid-canvas" />

    <div class="world" :style="worldStyle">
      <div
        v-for="item in placed"
        :key="item.event.id"
        v-show="visibleIds.has(item.event.id)"
        class="card-slot"
        :style="slotStyle(item)"
      >
        <EventPoster
          :event="item.event"
          :favorited="favoritedIds.has(item.event.id)"
          :pending="pendingIds.has(item.event.id)"
          @toggle="toggleFavorite(item.event.id)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  events: { type: Array, default: () => [] },
})
const emit = defineEmits(['unfavorited'])

const supabase = useSupabaseClient()
const user = useSupabaseUser()

/* ---------- layout constants ---------- */
const CARD_W = 256
const CARD_H = 336
const GAP_X = 24
const GAP_Y = 24
const JITTER = 0 // set e.g. 40 for a looser, less grid-like scatter

/* ---------- grid constants ---------- */
const GRID_MINOR = 32
const GRID_MAJOR = 160

/* ---------- refs ---------- */
const wrapEl = ref(null)
const canvasEl = ref(null)

const viewW = ref(0)
const viewH = ref(0)
const panX = ref(0)
const panY = ref(0)

/* ---------- non-reactive engine state ---------- */
let ctx = null
let ro = null
let rafId = 0
let initialised = false

let dragging = false
let dragMoved = false
let lastClientX = 0
let lastClientY = 0

/* ---------- favorites (bulk-loaded, one query for all events) ---------- */
const favoritedIds = ref(new Set())
const pendingIds = ref(new Set())

const userId = computed(() => user.value?.sub ?? user.value?.id ?? null)
const ids = computed(() => props.events.map(e => e.id))

async function loadFavorites() {
  if (!userId.value || ids.value.length === 0) {
    favoritedIds.value = new Set()
    return
  }

  const { data, error } = await supabase
    .from('user_favorited_events')
    .select('event_id')
    .eq('user_id', userId.value)
    .in('event_id', ids.value)

  if (error) {
    console.error('Could not load favorites:', error.message)
    return
  }
  favoritedIds.value = new Set(data.map(row => row.event_id))
}

watch([userId, ids], loadFavorites, { immediate: true })

async function toggleFavorite(eventId) {
  if (!userId.value || pendingIds.value.has(eventId)) return

  const wasFavorited = favoritedIds.value.has(eventId)
  pendingIds.value.add(eventId)

  const next = new Set(favoritedIds.value)
  wasFavorited ? next.delete(eventId) : next.add(eventId)
  favoritedIds.value = next

  let error
  let deleted = null

  if (wasFavorited) {
    const res = await supabase
      .from('user_favorited_events')
      .delete()
      .eq('user_id', userId.value)
      .eq('event_id', eventId)
      .select()
    error = res.error
    deleted = res.data
  } else {
    const res = await supabase
      .from('user_favorited_events')
      .insert({ user_id: userId.value, event_id: eventId })
    error = res.error
  }

  pendingIds.value.delete(eventId)

  if (!error && wasFavorited && deleted?.length === 0) {
    console.warn('Delete matched 0 rows — check the DELETE/SELECT RLS policies.')
    error = { message: 'Nothing was deleted' }
  }

  if (error) {
    const revert = new Set(favoritedIds.value)
    wasFavorited ? revert.add(eventId) : revert.delete(eventId)
    favoritedIds.value = revert
    console.error('Favorite failed:', error.message)
    return
  }

  if (wasFavorited) emit('unfavorited', eventId)
}

/* ---------- deterministic placement ---------- */
function hashString(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed) {
  let a = seed
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Square-ish grid centred on the world origin (0,0).
 * Same event id always lands in the same spot, so re-fetching
 * or navigating back does not reshuffle the canvas.
 */
const placed = computed(() => {
  const list = props.events
  if (!list.length) return []

  const cols = Math.ceil(Math.sqrt(list.length))
  const stepX = CARD_W + GAP_X
  const stepY = CARD_H + GAP_Y

  const totalW = cols * CARD_W + (cols - 1) * GAP_X
  const rows = Math.ceil(list.length / cols)
  const totalH = rows * CARD_H + (rows - 1) * GAP_Y

  const originX = -totalW / 2
  const originY = -totalH / 2

  return list.map((event, i) => {
    const col = i % cols
    const row = Math.floor(i / cols)
    const rnd = mulberry32(hashString(String(event.id)))

    return {
      event,
      x: originX + col * stepX + (rnd() - 0.5) * JITTER,
      y: originY + row * stepY + (rnd() - 0.5) * JITTER,
    }
  })
})

/* ---------- culling ---------- */
const visibleIds = computed(() => {
  const set = new Set()
  if (!viewW.value || !viewH.value) return set

  const pad = 240
  const left = panX.value - pad
  const top = panY.value - pad
  const right = panX.value + viewW.value + pad
  const bottom = panY.value + viewH.value + pad

  for (const item of placed.value) {
    if (
      item.x + CARD_W > left &&
      item.x < right &&
      item.y + CARD_H > top &&
      item.y < bottom
    ) {
      set.add(item.event.id)
    }
  }
  return set
})

/* ---------- transforms ---------- */
const worldStyle = computed(() => ({
  transform: `translate3d(${-panX.value}px, ${-panY.value}px, 0)`,
}))

function slotStyle(item) {
  return {
    width: `${CARD_W}px`,
    height: `${CARD_H}px`,
    transform: `translate3d(${item.x}px, ${item.y}px, 0)`,
  }
}

/* ---------- background grid ---------- */
function drawDotLayer(spacing, radius, color) {
  if (!ctx) return

  const startX = -(((panX.value % spacing) + spacing) % spacing)
  const startY = -(((panY.value % spacing) + spacing) % spacing)

  ctx.beginPath()
  for (let x = startX; x <= viewW.value; x += spacing) {
    for (let y = startY; y <= viewH.value; y += spacing) {
      ctx.moveTo(x + radius, y)
      ctx.arc(x, y, radius, 0, Math.PI * 2)
    }
  }
  ctx.fillStyle = color
  ctx.fill()
}

function draw() {
  if (!ctx) return

  ctx.fillStyle = '#E8E7E5'
  ctx.fillRect(0, 0, viewW.value, viewH.value)

  //drawDotLayer(GRID_MINOR, 1.2, 'rgba(0, 0, 0, 0.13)')
  //drawDotLayer(GRID_MAJOR, 2, 'rgba(0, 0, 0, 0.22)')
}

function requestDraw() {
  if (rafId) return
  rafId = requestAnimationFrame(() => {
    rafId = 0
    draw()
  })
}

watch([panX, panY, viewW, viewH], requestDraw)

/* ---------- sizing ---------- */
function resize() {
  const wrap = wrapEl.value
  const canvas = canvasEl.value
  if (!wrap || !canvas) return

  const dpr = window.devicePixelRatio || 1
  viewW.value = wrap.clientWidth
  viewH.value = wrap.clientHeight

  canvas.width = Math.max(1, Math.round(viewW.value * dpr))
  canvas.height = Math.max(1, Math.round(viewH.value * dpr))

  ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

  if (!initialised) {
    // put the world origin (centre of the event grid) in the middle of the screen
    panX.value = -viewW.value / 2
    panY.value = -viewH.value / 2
    initialised = true
  }

  requestDraw()
}

/* ---------- panning ---------- */
function onPointerDown(e) {
  if (e.button !== 0 && e.pointerType === 'mouse') return

  dragging = true
  dragMoved = false
  lastClientX = e.clientX
  lastClientY = e.clientY
  wrapEl.value?.setPointerCapture(e.pointerId)
}

function onPointerMove(e) {
  if (!dragging) return

  const dx = e.clientX - lastClientX
  const dy = e.clientY - lastClientY
  lastClientX = e.clientX
  lastClientY = e.clientY

  if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true

  panX.value -= dx
  panY.value -= dy
}

function onPointerUp(e) {
  dragging = false
  try {
    wrapEl.value?.releasePointerCapture(e.pointerId)
  } catch {
    /* already released */
  }
}

/** A drag that happens to start on a poster must not navigate. */
function onClickCapture(e) {
  if (dragMoved) {
    e.preventDefault()
    e.stopPropagation()
    dragMoved = false
  }
}

function onWheel(e) {
  if (e.ctrlKey) return // leave pinch-zoom alone
  e.preventDefault()
  panX.value -= e.deltaX
  panY.value -= e.deltaY
}

/* ---------- lifecycle ---------- */
onMounted(() => {
  resize()
  ro = new ResizeObserver(() => resize())
  if (wrapEl.value) ro.observe(wrapEl.value)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  rafId = 0
  ro?.disconnect()
  ro = null
  ctx = null
})
</script>

<style scoped>
.canvas-root {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #e9e9e7;
  touch-action: none;
  cursor: grab;
  user-select: none;
}

.canvas-root:active {
  cursor: grabbing;
}

.grid-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  pointer-events: none;
}

.world {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  will-change: transform;
}

.card-slot {
  position: absolute;
  top: 0;
  left: 0;
}
</style>
