<template>
  <div
    ref="rootEl"
    class="canvas-root"
    :class="{ 'is-pressed': pressed, 'is-dragging': dragging }"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
    @click.capture="onClickCapture"
  >
    <div class="layer" :style="layerStyle">
      <!-- old tiles after a filter change: fade out, removed after 500ms -->
      <div v-if="ghosts.length" :key="`ghosts-${buildId}`" class="ghost-layer">
        <div
          v-for="t in ghosts"
          :key="t.key"
          class="slot"
          :style="slotStyle(t)"
        >
          <EventPoster :event="t.event" :show-image="t.showImage" :guessed="t.guessed" />
        </div>
      </div>

      <div
        v-for="t in tiles"
        :key="`${buildId}|${t.key}`"
        class="slot"
        :style="slotStyle(t)"
      >
        <div
          class="appear"
          :class="{ 'is-appearing': appearDelays.has(t.key) }"
          :style="appearDelays.has(t.key) ? { animationDelay: `${appearDelays.get(t.key)}ms` } : null"
        >
          <EventPoster
            :event="t.event"
            :show-image="t.showImage"
            :guessed="t.guessed"
            @ratio="r => onRatio(t, r)"
            @failed="onFailed(t.event.id)"
          />
        </div>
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

/* ---------- grid (spec: Raster) ---------- */
const TILE_W = 220
const GAP = 22
const PITCH = TILE_W + GAP // 242
const MAX_COLS = 12
const MAX_OFFSET = 90 // random vertical offset per column
const OFFSET_SEED = 20261209
const GUESSES = [1.25, 1, 1.4, 0.75, 1.33, 0.8] // height / width while the format is unknown
const RENDER_MARGIN = 320

/* ---------- camera (spec: Kamera und Zoom) ---------- */
const MOBILE_BREAKPOINT = 760
const DRAG_THRESHOLD = 5
const MAX_SPEED = 4 // px/ms
const FRICTION = 0.94 // per 16ms
const STOP_SPEED = 0.005 // px/ms
const ARROW_SPEED = 1.2 // px/ms
const KEY_ZOOM = 1.4
const KEY_ZOOM_MS = 280

/* ---------- favorites (used by the hero in a later step) ---------- */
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

/* ---------- helpers ---------- */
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

const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

// chronological, the next event first
function byDate(a, b) {
  const ka = `${a.date ?? '9999-99-99'} ${a.time ?? '99:99'}`
  const kb = `${b.date ?? '9999-99-99'} ${b.time ?? '99:99'}`
  if (ka !== kb) return ka < kb ? -1 : 1
  return Number(a.id) - Number(b.id)
}

/* ---------- image formats ---------- */
const loadedRatios = ref({}) // event id -> height / width, measured after loading
const failedIds = ref(new Set()) // images that could not be loaded -> typo card

function knownRatio(event) {
  if (event.image_width && event.image_height) return event.image_height / event.image_width
  return loadedRatios.value[event.id] ?? null
}

const guessRatio = event => GUESSES[hashString(String(event.id)) % GUESSES.length]

function onRatio(tile, ratio) {
  if (!tile.guessed) return
  loadedRatios.value = { ...loadedRatios.value, [tile.event.id]: ratio }
}

function onFailed(id) {
  if (failedIds.value.has(id)) return
  failedIds.value = new Set(failedIds.value).add(id)
}

/* ---------- layout: masonry, every column repeats with its own period ---------- */
function buildLayout(events) {
  const n = events.length
  if (!n) return { cols: 0, columns: [] }

  const cols = clamp(Math.round(Math.sqrt(n) * 1.1), 1, MAX_COLS)
  const rnd = mulberry32(OFFSET_SEED)
  const columns = Array.from({ length: cols }, () => ({
    offset: Math.round(rnd() * MAX_OFFSET),
    items: [],
    height: 0, // = vertical period, gaps included
  }))

  // recurring series with the same image: image only on the first date
  const seenImages = new Set()

  for (const event of [...events].sort(byDate)) {
    const firstOfSeries = !!event.image_url && !seenImages.has(event.image_url)
    if (event.image_url) seenImages.add(event.image_url)

    const showImage = firstOfSeries && !failedIds.value.has(event.id)
    const known = showImage ? knownRatio(event) : null
    const h = Math.round(TILE_W * (known ?? guessRatio(event)))

    // shortest column, on a tie the left one
    let k = 0
    for (let i = 1; i < cols; i++) {
      if (columns[i].height < columns[k].height) k = i
    }

    const col = columns[k]
    col.items.push({ event, y: col.height, h, showImage, guessed: showImage && known == null })
    col.height += h + GAP
  }

  return { cols, columns }
}

// all tiles that intersect a world rectangle (with horizontal and vertical repeats)
function tilesIn(layout, rect) {
  const out = []
  if (!layout.cols) return out

  const g0 = Math.floor(rect.left / PITCH)
  const g1 = Math.floor(rect.right / PITCH)

  for (let g = g0; g <= g1; g++) {
    const k = ((g % layout.cols) + layout.cols) % layout.cols
    const col = layout.columns[k]
    if (!col.items.length) continue

    const x = g * PITCH
    const period = col.height
    const r0 = Math.floor((rect.top - col.offset) / period) - 1
    const r1 = Math.floor((rect.bottom - col.offset) / period)

    for (let r = r0; r <= r1; r++) {
      const base = col.offset + r * period
      for (const item of col.items) {
        const y = base + item.y
        if (y + item.h <= rect.top || y >= rect.bottom) continue
        out.push({ ...item, key: `${g}·${r}·${item.event.id}`, x, y })
      }
    }
  }
  return out
}

const layout = computed(() => buildLayout(props.events))

/* ---------- camera ---------- */
const rootEl = ref(null)
const viewW = ref(0)
const viewH = ref(0)
const dpr = ref(1)

const camX = ref(0) // world coordinate at the left screen edge
const camY = ref(0) // world coordinate at the top screen edge
const zoom = ref(1)

const isMobile = computed(() => viewW.value > 0 && viewW.value < MOBILE_BREAKPOINT)
const minZoom = computed(() => (isMobile.value ? 0.72 : 1))
const maxZoom = computed(() => minZoom.value * 1.8)

function viewRect(margin = 0) {
  const z = zoom.value
  const m = margin / z
  return {
    left: camX.value - m,
    top: camY.value - m,
    right: camX.value + viewW.value / z + m,
    bottom: camY.value + viewH.value / z + m,
  }
}

const tiles = computed(() => (viewW.value ? tilesIn(layout.value, viewRect(RENDER_MARGIN)) : []))

// rounded to whole device pixels, otherwise the images get blurry
const layerStyle = computed(() => {
  const z = zoom.value
  const tx = Math.round(-camX.value * z * dpr.value) / dpr.value
  const ty = Math.round(-camY.value * z * dpr.value) / dpr.value
  return { transform: `translate3d(${tx}px, ${ty}px, 0) scale(${z})` }
})

function slotStyle(t) {
  return {
    width: `${TILE_W}px`,
    height: `${t.h}px`,
    transform: `translate3d(${t.x}px, ${t.y}px, 0)`,
  }
}

// keep the world point under (sx, sy) in place while zooming
function zoomAt(z, sx, sy) {
  const next = clamp(z, minZoom.value, maxZoom.value)
  const wx = camX.value + sx / zoom.value
  const wy = camY.value + sy / zoom.value
  zoom.value = next
  camX.value = wx - sx / next
  camY.value = wy - sy / next
}

// whole columns centred horizontally, air at the top
function placeStart() {
  const z = zoom.value
  const visibleW = viewW.value / z
  const count = Math.max(1, Math.floor((visibleW + GAP) / PITCH))
  const blockW = count * PITCH - GAP
  camX.value = -(visibleW - blockW) / 2
  camY.value = -(isMobile.value ? 120 : 130) / z
}

/* ---------- appearance: from the inside out ---------- */
const buildId = ref(0)
const appearDelays = new Map() // tile key -> delay in ms (only for the current build)
const ghosts = shallowRef([])
let hasBuilt = false
let clearDelaysTimer = 0
let clearGhostsTimer = 0

function scheduleAppear(base) {
  appearDelays.clear()
  const z = zoom.value
  const cx = viewW.value / 2
  const cy = viewH.value / 2
  let maxDelay = 0

  for (const t of tilesIn(layout.value, viewRect(RENDER_MARGIN))) {
    const sx = (t.x + TILE_W / 2 - camX.value) * z
    const sy = (t.y + t.h / 2 - camY.value) * z
    const delay = base + Math.hypot(sx - cx, sy - cy) * 0.35
    appearDelays.set(t.key, Math.round(delay))
    maxDelay = Math.max(maxDelay, delay)
  }

  clearTimeout(clearDelaysTimer)
  clearDelaysTimer = setTimeout(() => appearDelays.clear(), maxDelay + 700)
}

// old tiles move to their own layer, which fades out and is removed after 500ms
function showGhosts(prevEvents) {
  ghosts.value = tilesIn(buildLayout(prevEvents ?? []), viewRect())
  clearTimeout(clearGhostsTimer)
  clearGhostsTimer = setTimeout(() => (ghosts.value = []), 500)
}

watch(() => props.events, (next, prev) => {
  if (hasBuilt) showGhosts(prev)
  buildId.value++
  if (!next.length) return

  const first = !hasBuilt
  hasBuilt = true
  if (first && viewW.value) placeStart()

  // first call: 0 + d × 0.35ms, filter change: 120 + d × 0.35ms
  scheduleAppear(first ? 0 : 120)
})

/* ---------- inertia ---------- */
let vx = 0 // screen px/ms, direction of the finger
let vy = 0
let momentumRaf = 0
let momentumLast = 0

function stopMomentum() {
  cancelAnimationFrame(momentumRaf)
  momentumRaf = 0
  vx = 0
  vy = 0
}

function startMomentum(nx, ny) {
  const speed = Math.hypot(nx, ny)
  const scale = speed > MAX_SPEED ? MAX_SPEED / speed : 1
  vx = nx * scale
  vy = ny * scale
  cancelAnimationFrame(momentumRaf)
  momentumLast = performance.now()
  momentumRaf = requestAnimationFrame(momentumStep)
}

function momentumStep(now) {
  const dt = Math.min(now - momentumLast, 64)
  momentumLast = now

  camX.value -= (vx * dt) / zoom.value
  camY.value -= (vy * dt) / zoom.value

  const decay = Math.pow(FRICTION, dt / 16)
  vx *= decay
  vy *= decay

  if (Math.hypot(vx, vy) < STOP_SPEED) {
    momentumRaf = 0
    return
  }
  momentumRaf = requestAnimationFrame(momentumStep)
}

/* ---------- pointer: drag, pinch, click ---------- */
const pointers = new Map() // pointerId -> { x, y }
const pressed = ref(false)
const dragging = ref(false)

let downX = 0
let downY = 0
let samples = [] // { t, x, y } of the dragging pointer
let pinchMid = null
let pinchDist = 0
let suppressClick = false

function pinchState() {
  const [a, b] = [...pointers.values()]
  return {
    mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
    dist: Math.hypot(a.x - b.x, a.y - b.y) || 1,
  }
}

function onPointerDown(e) {
  if (e.pointerType === 'mouse' && e.button !== 0) return

  stopMomentum()
  stopZoomAnimation()
  suppressClick = false
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
  pressed.value = true

  if (pointers.size === 1) {
    downX = e.clientX
    downY = e.clientY
    samples = [{ t: e.timeStamp, x: e.clientX, y: e.clientY }]
  } else if (pointers.size === 2) {
    const s = pinchState()
    pinchMid = s.mid
    pinchDist = s.dist
    dragging.value = true
  }
}

function onPointerMove(e) {
  const p = pointers.get(e.pointerId)
  if (!p) return

  const dx = e.clientX - p.x
  const dy = e.clientY - p.y
  p.x = e.clientX
  p.y = e.clientY

  if (pointers.size >= 2) {
    // two fingers: zoom around the middle and pan along with it
    const s = pinchState()
    zoomAt(zoom.value * (s.dist / pinchDist), s.mid.x, s.mid.y)
    camX.value -= (s.mid.x - pinchMid.x) / zoom.value
    camY.value -= (s.mid.y - pinchMid.y) / zoom.value
    pinchMid = s.mid
    pinchDist = s.dist
    return
  }

  if (!dragging.value) {
    if (Math.hypot(e.clientX - downX, e.clientY - downY) < DRAG_THRESHOLD) return
    dragging.value = true
    rootEl.value?.setPointerCapture(e.pointerId)
  }

  camX.value -= dx / zoom.value
  camY.value -= dy / zoom.value

  samples.push({ t: e.timeStamp, x: e.clientX, y: e.clientY })
  while (samples.length > 2 && e.timeStamp - samples[0].t > 100) samples.shift()
}

function onPointerUp(e) {
  if (!pointers.has(e.pointerId)) return
  pointers.delete(e.pointerId)

  if (pointers.size === 1) {
    // pinch ended, the remaining finger continues as a drag
    const [rest] = pointers.values()
    downX = rest.x
    downY = rest.y
    samples = []
    return
  }
  if (pointers.size > 1) return

  pressed.value = false

  if (dragging.value) {
    suppressClick = true
    dragging.value = false

    // inertia: speed of the last 80ms, only if released within 60ms of the last move
    const last = samples[samples.length - 1]
    if (last && e.timeStamp - last.t <= 60) {
      const recent = samples.filter(s => last.t - s.t <= 80)
      const first = recent[0]
      const dt = last.t - first.t
      if (dt > 0) startMomentum((last.x - first.x) / dt, (last.y - first.y) / dt)
    }
  }
  samples = []
}

// a drag must never count as a click on a tile
function onClickCapture(e) {
  if (!suppressClick) return
  e.preventDefault()
  e.stopPropagation()
  suppressClick = false
}

/* ---------- wheel / trackpad / Safari gestures ---------- */
let lastGesture = 0
let gestureStartZoom = 1

function onWheel(e) {
  e.preventDefault()

  let dx = e.deltaX
  let dy = e.deltaY
  if (e.deltaMode === 1) {
    dx *= 16
    dy *= 16
  } else if (e.deltaMode === 2) {
    dx *= viewW.value
    dy *= viewH.value
  }

  // Ctrl/⌘ + wheel or trackpad pinch: zoom around the cursor
  if (e.ctrlKey || e.metaKey) {
    if (performance.now() - lastGesture < 300) return // Safari already handled it
    zoomAt(zoom.value * Math.exp(-dy * 0.01), e.clientX, e.clientY)
    return
  }

  stopMomentum()
  camX.value += dx / zoom.value
  camY.value += dy / zoom.value
}

function onGestureStart(e) {
  e.preventDefault()
  gestureStartZoom = zoom.value
  lastGesture = performance.now()
}

function onGestureChange(e) {
  e.preventDefault()
  lastGesture = performance.now()
  if (pointers.size >= 2) return // touch pinch is handled by the pointer events
  zoomAt(gestureStartZoom * e.scale, e.clientX, e.clientY)
}

function onGestureEnd(e) {
  e.preventDefault()
}

/* ---------- keyboard ---------- */
let zoomRaf = 0

function stopZoomAnimation() {
  cancelAnimationFrame(zoomRaf)
  zoomRaf = 0
}

function animateZoom(target) {
  stopZoomAnimation()
  const from = zoom.value
  const to = clamp(target, minZoom.value, maxZoom.value)
  const start = performance.now()
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3)

  const step = (now) => {
    const t = Math.min((now - start) / KEY_ZOOM_MS, 1)
    zoomAt(from + (to - from) * easeOutCubic(t), viewW.value / 2, viewH.value / 2)
    zoomRaf = t < 1 ? requestAnimationFrame(step) : 0
  }
  zoomRaf = requestAnimationFrame(step)
}

function onKeyDown(e) {
  const tag = e.target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return
  if (e.metaKey || e.ctrlKey || e.altKey) return

  const arrows = {
    ArrowLeft: [ARROW_SPEED, 0],
    ArrowRight: [-ARROW_SPEED, 0],
    ArrowUp: [0, ARROW_SPEED],
    ArrowDown: [0, -ARROW_SPEED],
  }

  if (e.key === '+' || e.key === '=') animateZoom(zoom.value * KEY_ZOOM)
  else if (e.key === '-') animateZoom(zoom.value / KEY_ZOOM)
  else if (e.key === '0') animateZoom(minZoom.value)
  else if (arrows[e.key]) startMomentum(...arrows[e.key])
  else return

  e.preventDefault()
}

/* ---------- sizing ---------- */
let ro = null
let initialised = false

function resize() {
  const el = rootEl.value
  if (!el) return

  viewW.value = el.clientWidth
  viewH.value = el.clientHeight
  dpr.value = window.devicePixelRatio || 1

  if (!initialised) {
    zoom.value = minZoom.value
    placeStart()
    initialised = true
  } else {
    zoom.value = clamp(zoom.value, minZoom.value, maxZoom.value)
  }
}

/* ---------- lifecycle ---------- */
onMounted(() => {
  const el = rootEl.value
  resize()
  ro = new ResizeObserver(resize)
  ro.observe(el)

  el.addEventListener('wheel', onWheel, { passive: false })
  el.addEventListener('gesturestart', onGestureStart)
  el.addEventListener('gesturechange', onGestureChange)
  el.addEventListener('gestureend', onGestureEnd)
  window.addEventListener('keydown', onKeyDown)
})

onBeforeUnmount(() => {
  const el = rootEl.value
  stopMomentum()
  stopZoomAnimation()
  clearTimeout(clearDelaysTimer)
  clearTimeout(clearGhostsTimer)
  ro?.disconnect()
  ro = null

  el?.removeEventListener('wheel', onWheel)
  el?.removeEventListener('gesturestart', onGestureStart)
  el?.removeEventListener('gesturechange', onGestureChange)
  el?.removeEventListener('gestureend', onGestureEnd)
  window.removeEventListener('keydown', onKeyDown)
})
</script>

<style scoped>
.canvas-root {
  --ease: cubic-bezier(.2, .8, .2, 1);

  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #f3f2ef;
  color: #2c2c2c;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.4;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  cursor: grab;
}

.canvas-root.is-pressed {
  cursor: grabbing;
}

/* tiles are not clickable (and do not hover) while dragging */
.canvas-root.is-dragging .slot {
  pointer-events: none;
}

.layer {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}

.slot {
  position: absolute;
  top: 0;
  left: 0;
}

.appear {
  width: 100%;
  height: 100%;
}

.appear.is-appearing {
  animation: tile-in .6s var(--ease) both;
}

@keyframes tile-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(.96);
  }
}

.ghost-layer {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
  animation: ghost-out .38s ease forwards;
}

@keyframes ghost-out {
  to {
    opacity: 0;
  }
}
</style>
