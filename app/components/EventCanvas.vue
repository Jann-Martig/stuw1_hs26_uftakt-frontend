<template>
  <div
    ref="rootEl"
    class="canvas-root"
    :class="{ 'is-pressed': pressed, 'is-dragging': dragging, 'is-focusing': focusing }"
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
        @click="focusTile(t)"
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

      <!-- focus: the tile becomes the hero and turns to its info side -->
      <div
        v-if="hero"
        class="hero"
        :class="{ 'is-grown': heroGrown, 'is-leaving': heroLeaving }"
        :style="heroStyle"
        @click="onHeroClick"
      >
        <div class="hero-flip" :class="{ 'is-flipped': flipped }">
          <div class="hero-face hero-front">
            <EventPoster :key="hero.event.id" :event="hero.event" :show-image="hero.showImage" hero />
          </div>
          <div class="hero-face hero-back">
            <EventInfo
              :event="hero.event"
              :favorited="favoritedIds.has(hero.event.id)"
              @favorite="onHeroFavorite"
            />
          </div>
        </div>
      </div>
    </div>

    <AppToast :toast="toast" />
  </div>
</template>

<script setup>
import { posterHero } from '~/utils/posterUrl'
import { preloadImage } from '~/utils/posterPreload'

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

/* ---------- favorites (heart on the back of the hero) ---------- */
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
  if (!userId.value || pendingIds.value.has(eventId)) return null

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
    return false
  }

  if (wasFavorited) emit('unfavorited', eventId)
  return true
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

const mod = (n, m) => ((n % m) + m) % m

// all tiles that intersect a world rectangle (with horizontal and vertical repeats)
function collectTiles(layout, rect) {
  const out = []
  if (!layout.cols) return out

  const g0 = Math.floor(rect.left / PITCH)
  const g1 = Math.floor(rect.right / PITCH)

  for (let g = g0; g <= g1; g++) {
    const col = layout.columns[mod(g, layout.cols)]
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
        out.push({ ...item, g, key: `${g}·${r}·${item.event.id}`, x, y, baseY: y })
      }
    }
  }
  return out
}

// focus: the columns under the hero make room.
// Tiles above move up to 22 above the hero, tiles below move down to 22 below it.
// (In the hero's own column this is exactly: everything below moves by hero height − tile height.)
function columnShifts(layout, f) {
  const shifts = new Map()
  const top = f.heroY
  const bottom = f.heroY + f.heroH
  const cy = (top + bottom) / 2

  for (const g of f.cols) {
    const col = layout.columns[mod(g, layout.cols)]
    if (!col?.items.length) continue

    const period = col.height
    const r0 = Math.floor((top - GAP - col.offset) / period) - 1
    const r1 = Math.floor((bottom + GAP - col.offset) / period) + 1
    let maxBottomAbove = -Infinity
    let minTopBelow = Infinity

    for (let r = r0; r <= r1; r++) {
      for (const item of col.items) {
        if (`${g}·${r}·${item.event.id}` === f.key) continue
        const y = col.offset + r * period + item.y
        if (y + item.h / 2 < cy) maxBottomAbove = Math.max(maxBottomAbove, y + item.h)
        else minTopBelow = Math.min(minTopBelow, y)
      }
    }

    shifts.set(g, {
      cy,
      up: Math.min(0, top - GAP - maxBottomAbove),
      down: Math.max(0, bottom + GAP - minTopBelow),
    })
  }
  return shifts
}

function tilesIn(layout, rect, f = null) {
  if (!f) return collectTiles(layout, rect)

  const shifts = columnShifts(layout, f)
  let maxDown = 0
  let maxUp = 0
  for (const s of shifts.values()) {
    maxDown = Math.max(maxDown, s.down)
    maxUp = Math.min(maxUp, s.up)
  }

  const out = []
  for (const t of collectTiles(layout, { ...rect, top: rect.top - maxDown, bottom: rect.bottom - maxUp })) {
    if (t.key === f.key) continue
    const s = shifts.get(t.g)
    if (s) t.y += t.baseY + t.h / 2 < s.cy ? s.up : s.down
    if (t.y + t.h > rect.top && t.y < rect.bottom) out.push(t)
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

const tiles = computed(() => {
  if (!viewW.value) return []
  const list = tilesIn(layout.value, viewRect(RENDER_MARGIN), activeFocus.value)
  return focus.value ? list.filter(t => t.key !== focus.value.key) : list
})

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

// delay = base + d × factor, d = distance of the tile centre to the screen centre
function scheduleAppear(base, factor = 0.35) {
  appearDelays.clear()
  const z = zoom.value
  const cx = viewW.value / 2
  const cy = viewH.value / 2
  let maxDelay = 0

  for (const t of tilesIn(layout.value, viewRect(RENDER_MARGIN), activeFocus.value)) {
    const sx = (t.x + TILE_W / 2 - camX.value) * z
    const sy = (t.y + t.h / 2 - camY.value) * z
    const delay = base + Math.hypot(sx - cx, sy - cy) * factor
    appearDelays.set(t.key, Math.round(delay))
    maxDelay = Math.max(maxDelay, delay)
  }

  clearTimeout(clearDelaysTimer)
  clearDelaysTimer = setTimeout(() => appearDelays.clear(), maxDelay + 700)
}

// old tiles move to their own layer, which fades out and is removed after 500ms
function showGhosts(list) {
  ghosts.value = list
  clearTimeout(clearGhostsTimer)
  clearGhostsTimer = setTimeout(() => (ghosts.value = []), 500)
}

let rebuiltInTick = false

function markRebuilt() {
  rebuiltInTick = true
  nextTick(() => (rebuiltInTick = false))
}

watch(() => props.events, (next, prev) => {
  markRebuilt()

  if (hasBuilt) {
    // tiles as they were on screen (with the room made for the hero)
    const f = activeFocus.value
    const old = tilesIn(buildLayout(prev ?? []), viewRect(), f).filter(t => t.key !== focus.value?.key)
    leaveFocus()
    showGhosts(old)
  }
  buildId.value++
  if (!next.length) return

  const first = !hasBuilt
  hasBuilt = true
  if (first && viewW.value) placeStart()

  // first call: 0 + d × 0.35ms; filter: 120 + d × 0.35ms
  scheduleAppear(first ? 0 : 120)
})

// back to the normal canvas at the same place (Esc, logo)
function exitFocus() {
  if (!hero.value) return
  markRebuilt()
  const old = tiles.value
  leaveFocus()
  showGhosts(old)
  buildId.value++
  scheduleAppear(120)
}

// logo: leave the focus and build the canvas again at the same place, even if the
// events did not change. If the filters were reset in the same tick, the watcher did it.
function replay() {
  nextTick(() => {
    if (rebuiltInTick || !hasBuilt) return
    if (hero.value) return exitFocus()
    markRebuilt()
    showGhosts(tiles.value)
    buildId.value++
    scheduleAppear(120)
  })
}

defineExpose({ replay })

/* ---------- focus: centre, grow, flip ---------- */
const HERO_W = 2 * PITCH - GAP // 462, 2 columns
const HERO_W_WIDE = 3 * PITCH - GAP // 704, 3 columns (landscape)
const GLIDE_MS = 700
const FLIP_AFTER_MS = 280 // after the growth starts

const focus = shallowRef(null) // focused tile + hero geometry, null = normal canvas
const hero = shallowRef(null) // what is drawn as hero (stays while it fades out)
const heroGrown = ref(false)
const heroLeaving = ref(false)
const flipped = ref(false)
const focusing = ref(false) // camera glides, the other tiles fade out
let focusTimers = []
let heroRemoveTimer = 0

// neighbours make room only once the hero has grown
const activeFocus = computed(() => (focus.value && heroGrown.value ? focus.value : null))

function heroGeometry(t) {
  const z = minZoom.value
  // format = image format (without image 1:1)
  const ratio = t.showImage ? (knownRatio(t.event) ?? t.h / TILE_W) : 1

  let w = HERO_W
  if (ratio < 1 && HERO_W_WIDE * z <= viewW.value - 40) w = HERO_W_WIDE
  w = Math.min(w, (viewW.value - 40) / z)
  let h = w * ratio

  // never higher than screen height − 140, then narrower
  const maxH = (viewH.value - 140) / z
  if (h > maxH) {
    h = maxH
    w = h / ratio
  }

  // the columns it covers; centred in them
  const span = w > HERO_W ? 3 : 2
  const tileCentre = (t.x + TILE_W / 2 - camX.value) * zoom.value
  const first = span === 3 ? t.g - 1 : tileCentre <= viewW.value / 2 ? t.g : t.g - 1
  const cols = Array.from({ length: span }, (_, i) => first + i)
  const spanW = span * PITCH - GAP

  return {
    heroW: Math.round(w),
    heroH: Math.round(h),
    heroX: Math.round(first * PITCH + (spanW - w) / 2),
    heroY: t.baseY,
    cols,
  }
}

function clearFocusTimers() {
  focusTimers.forEach(clearTimeout)
  focusTimers = []
}

// removes the focus; the hero fades out on its own
function leaveFocus() {
  clearFocusTimers()
  stopCamera()
  focusing.value = false
  focus.value = null
  if (!hero.value) return
  heroLeaving.value = true
  clearTimeout(heroRemoveTimer)
  heroRemoveTimer = setTimeout(() => {
    hero.value = null
    heroLeaving.value = false
    heroGrown.value = false
    flipped.value = false
  }, 500)
}

function focusTile(t) {
  if (focus.value?.key === t.key) return
  stopMomentum()
  stopZoomAnimation()

  // fetched during the 700ms glide, so it is already cached when the hero paints
  if (t.showImage) preloadImage(posterHero(t.event)).catch(() => {})

  // another tile while focused: the current canvas fades out as a whole
  if (focus.value) {
    showGhosts(tiles.value.filter(x => x.key !== t.key))
    buildId.value++
  }
  clearFocusTimers()
  clearTimeout(heroRemoveTimer)

  const f = { ...t, ...heroGeometry(t) }
  focus.value = f
  hero.value = f
  heroGrown.value = false
  heroLeaving.value = false
  flipped.value = false
  focusing.value = true

  // 1. glide, 700ms ease-in-out-cubic: zoom back to start, hero centre to (W/2, H/2 + 30)
  const z = minZoom.value
  animateCamera(
    f.heroX + f.heroW / 2 - viewW.value / 2 / z,
    f.heroY + f.heroH / 2 - (viewH.value / 2 + 30) / z,
    z,
    GLIDE_MS,
  )

  // 2. grow, 600ms; the canvas builds up again around the hero: 60 + d × 0.55ms
  focusTimers.push(setTimeout(() => {
    focusing.value = false
    heroGrown.value = true
    markRebuilt()
    buildId.value++
    scheduleAppear(60, 0.55)
  }, GLIDE_MS))

  // 3. flip 280ms after the growth starts
  focusTimers.push(setTimeout(() => (flipped.value = true), GLIDE_MS + FLIP_AFTER_MS))
}

// 4. click on the hero turns between image and info
function onHeroClick() {
  if (heroLeaving.value) return
  clearFocusTimers()
  if (!heroGrown.value) {
    // clicked during the glide: finish the sequence right away
    focusing.value = false
    heroGrown.value = true
    buildId.value++
    scheduleAppear(60, 0.55)
  }
  flipped.value = !flipped.value
}

const heroStyle = computed(() => {
  const f = hero.value
  if (!f) return null
  const big = heroGrown.value
  const x = big ? f.heroX : f.x
  const y = big ? f.heroY : f.y
  return {
    width: `${big ? f.heroW : TILE_W}px`,
    height: `${big ? f.heroH : f.h}px`,
    transform: `translate3d(${x}px, ${y}px, 0)`,
  }
})

let camRaf = 0

function stopCamera() {
  cancelAnimationFrame(camRaf)
  camRaf = 0
}

function animateCamera(toX, toY, toZ, ms) {
  stopCamera()
  const fromX = camX.value
  const fromY = camY.value
  const fromZ = zoom.value
  const start = performance.now()
  const easeInOutCubic = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

  const step = (now) => {
    const t = Math.min((now - start) / ms, 1)
    const e = easeInOutCubic(t)
    zoom.value = fromZ + (toZ - fromZ) * e
    camX.value = fromX + (toX - fromX) * e
    camY.value = fromY + (toY - fromY) * e
    camRaf = t < 1 ? requestAnimationFrame(step) : 0
  }
  camRaf = requestAnimationFrame(step)
}

/* ---------- favorites on the hero + toast ---------- */
const toast = shallowRef(null)
let toastId = 0
let toastTimer = 0

function showToast(message, action = null) {
  toast.value = { id: ++toastId, message, action }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = null), 3200)
}

async function onHeroFavorite() {
  const event = hero.value?.event
  if (!event) return
  if (!userId.value) {
    showToast('Sign in to save events', { label: 'Sign in', to: '/login' })
    return
  }
  const wasFavorited = favoritedIds.value.has(event.id)
  if (wasFavorited) showToast('Removed from My feed')
  else showToast('Saved to My feed', { label: 'My feed', to: '/feed' })

  const ok = await toggleFavorite(event.id)
  if (ok === false) showToast('Could not save, try again')
}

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
  stopCamera()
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
  // the description on the back of the hero scrolls itself
  const scroller = e.target.closest?.('[data-scroll]')
  if (scroller && !e.ctrlKey && !e.metaKey && scroller.scrollHeight > scroller.clientHeight) return

  e.preventDefault()
  stopCamera()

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

  if (e.key === 'Escape') exitFocus()
  else if (e.key === '+' || e.key === '=') animateZoom(zoom.value * KEY_ZOOM)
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
  clearTimeout(heroRemoveTimer)
  clearTimeout(toastTimer)
  clearFocusTimers()
  stopCamera()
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

/* focus: the other tiles fade out while the camera glides */
.slot {
  transition: opacity .45s ease;
}
.canvas-root.is-focusing .slot {
  opacity: 0;
  transition-delay: 80ms;
  pointer-events: none;
}

.hero {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 2;
  perspective: 1600px;
  cursor: pointer;
}
.hero.is-grown {
  transition:
    transform .6s var(--ease),
    width .6s var(--ease),
    height .6s var(--ease);
}
.hero.is-leaving {
  opacity: 0;
  pointer-events: none;
  transition: opacity .38s ease;
}
.hero-flip {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform .85s cubic-bezier(.3, .7, .15, 1);
}
.hero-flip.is-flipped {
  transform: rotateY(180deg);
}
.hero-face {
  position: absolute;
  inset: 0;
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .04), 0 24px 64px rgba(0, 0, 0, .14);
}
.hero-back {
  transform: rotateY(180deg);
}
/* the hero has no hover darkening and no hover title */
.hero :deep(.tile-shade),
.hero :deep(.tile-hover-title) {
  display: none;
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
