<template>
  <div
    class="tile"
    :class="{ 'is-cancelled': cancelled, 'is-typo': !showImage }"
    :style="showImage ? null : { background: venue.card, color: venue.ink }"
  >
    <!-- image tile: starts at lowWidth, swaps to highWidth once the page is ready -->
    <img
      v-if="showImage"
      ref="imgEl"
      :src="src"
      :alt="event.title"
      decoding="async"
      draggable="false"
      class="tile-img"
      :class="{ 'is-loaded': loaded, 'is-guess': guessed }"
      @load="onLoad"
      @error="onError"
    >

    <!-- typo card (no image, or a later date of a recurring series) -->
    <div v-else class="typo">
      <div class="typo-date">
        <span class="typo-day">{{ date.day }}</span>
        <span class="typo-month">{{ date.month }}</span>
        <span class="typo-weekday">{{ date.weekday }}</span>
      </div>
      <div class="typo-bottom">
        <p class="typo-title">{{ event.title }}</p>
        <p class="typo-venue">{{ venueLine }}</p>
      </div>
    </div>

    <div class="tile-shade" />

    <div v-if="showImage" class="tile-hover-title">
      <p>{{ event.title }}</p>
    </div>

    <span v-if="statusLabel" class="tile-label">{{ statusLabel }}</span>
  </div>
</template>

<script setup>
import { posterUrl, posterLowest } from '~/utils/posterUrl'
import { POSTER_MODE } from '~/config/posters'   // ← typo guard: POSTER_MODE
import { preloadImage, whenIdle } from '~/utils/posterPreload'

const props = defineProps({
  event: { type: Object, required: true },
  // false: show the typo card instead of the image
  showImage: { type: Boolean, default: true },
  // true while the real image format is unknown (show it whole, object-fit: contain)
  guessed: { type: Boolean, default: false },
  // first pass, loaded for every tile on the page
  lowWidth: { type: Number, default: 400 },
  // second pass, loaded once the page is ready and the tile is near the viewport
  highWidth: { type: Number, default: 800 },
  // false: lowest variant only, no second pass (testing, reduced data)
  upgrade: { type: Boolean, default: POSTER_MODE === 'staged' },
})

// ratio: height / width of the loaded image; failed: image could not be loaded
const emit = defineEmits(['ratio', 'failed'])

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const imgEl = ref(null)
const loaded = ref(false)     // low-res image has painted
const upgraded = ref(false)   // high-res image has been swapped in
const inView = ref(false)     // tile is within 300px of the viewport

const lowSrc = computed(() =>
  props.upgrade ? posterUrl(props.event, props.lowWidth) : posterLowest(props.event),
)
const highSrc = computed(() => (props.upgrade ? posterUrl(props.event, props.highWidth) : ''))
const canUpgrade = computed(
  () => props.upgrade && !!highSrc.value && highSrc.value !== lowSrc.value,
)
const src = ref(lowSrc.value)

// page-wide gate: opens when every low-res poster on the page has settled
const { ready, register } = usePosterUpgrade()

const venue = computed(() => venueInfo(props.event.venue_name))
const cancelled = computed(() => props.event.status === 'cancelled')

const statusLabel = computed(() => {
  if (props.event.status === 'cancelled') return 'Cancelled'
  if (props.event.status === 'postponed') return 'Postponed'
  return ''
})

// 'YYYY-MM-DD' read as a local date (new Date('YYYY-MM-DD') would be UTC)
const date = computed(() => {
  const [y, m, d] = (props.event.date ?? '').split('-').map(Number)
  if (!y) return { day: '', month: '', weekday: '' }
  const local = new Date(y, m - 1, d)
  return { day: d, month: MONTHS[m - 1], weekday: WEEKDAYS[local.getDay()] }
})

const venueLine = computed(() =>
  [venue.value.name, venue.value.city, props.event.time?.slice(0, 5)]
    .filter(Boolean)
    .join(' · '),
)

let observer = null
let settle = () => {}
let upgrading = false
let upgradeFailed = false
let ratioSent = false

function onLoad() {
  const img = imgEl.value
  if (!img) return
  loaded.value = true
  // the 800 has the same aspect ratio, so report it only once
  if (!ratioSent && img.naturalWidth && img.naturalHeight) {
    ratioSent = true
    emit('ratio', img.naturalHeight / img.naturalWidth)
  }
  if (!upgraded.value) settle() // this tile's low-res pass is done
}

function onError() {
  if (upgraded.value) {
    // the swap failed – fall back to the 400 rather than showing a broken tile
    upgraded.value = false
    upgradeFailed = true
    src.value = lowSrc.value
    return
  }
  settle()
  emit('failed')
}

function saveDataOn() {
  const c = navigator.connection
  return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')))
}

async function maybeUpgrade() {
  if (upgrading || upgraded.value || upgradeFailed || !canUpgrade.value) return
  if (!ready.value || !inView.value || !loaded.value) return
  if (typeof navigator !== 'undefined' && saveDataOn()) return

  upgrading = true
  try {
    await whenIdle()                 // let the current scroll frame finish first
    await preloadImage(highSrc.value) // cached + decoded before we touch :src
    src.value = highSrc.value         // paints on the next frame, no opacity change
    upgraded.value = true
    observer?.disconnect()
    observer = null
  } catch {
    upgradeFailed = true // keeps the 400; don't hammer a URL that already failed
  } finally {
    upgrading = false
  }
}

watch([ready, loaded, inView], maybeUpgrade)

onMounted(() => {
  const img = imgEl.value
  const wantsUpgrade = canUpgrade.value && !!img
  settle = wantsUpgrade ? register() : () => {}

  if (!img) return
  if (img.complete && img.naturalWidth) onLoad()
  if (!wantsUpgrade) return

  observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return
      inView.value = true
      maybeUpgrade()
    },
    { rootMargin: '300px 0px', threshold: 0 },
  )
  observer.observe(img)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  observer = null
  settle() // a tile that unmounts before loading must not hold the gate shut
})
</script>

<style scoped>
.tile {
  --ease: cubic-bezier(.2, .8, .2, 1);

  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 0;
  background: #e4e2dd; /* placeholder while the image loads */
  container-type: inline-size; /* cqw = % of the tile width */
}

/* ---------- image ---------- */
.tile-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity .35s ease;
  user-select: none;
  -webkit-user-drag: none;
}

.tile-img.is-loaded {
  opacity: 1;
}

.tile-img.is-guess {
  object-fit: contain;
}

/* ---------- typo card ---------- */
.typo {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
  padding: 7cqw 7cqw 6cqw;
}

.typo-date {
  display: grid;
  grid-template-columns: auto auto;
  justify-content: start;
  column-gap: 1.5cqw;
  font-weight: 700;
  line-height: 1;
}

.typo-day {
  grid-row: 1;
  grid-column: 1;
  font-size: 26cqw;
  letter-spacing: -.03em;
}

.typo-month {
  grid-row: 1;
  grid-column: 2;
  align-self: end;
  font-size: 7cqw;
  padding-bottom: 1cqw;
}

.typo-weekday {
  grid-row: 2;
  grid-column: 2;
  font-size: 7cqw;
  padding-top: 1cqw;
}

.typo-bottom {
  min-height: 0;
}

.typo-title {
  margin: 0;
  font-size: 9.5cqw;
  font-weight: 700;
  line-height: 1.05;
  letter-spacing: -.02em;
  display: -webkit-box;
  -webkit-line-clamp: 5;
  line-clamp: 5;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.typo-venue {
  margin: 2.5cqw 0 0;
  font-size: 5.2cqw;
  opacity: .7;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* ---------- hover ---------- */
.tile-shade {
  position: absolute;
  inset: 0;
  background: #000;
  opacity: 0;
  transition: opacity .25s ease;
  pointer-events: none;
}

.tile:hover .tile-shade {
  opacity: .2;
}

.tile-hover-title {
  display: none;
}

/* title only on devices with a mouse */
@media (hover: hover) and (pointer: fine) {
  .tile-hover-title {
    display: block;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    padding: 44px 14px 13px;
    background: linear-gradient(to top, rgba(0, 0, 0, .75) 0%, rgba(0, 0, 0, .38) 55%, transparent 100%);
    color: #fff;
    opacity: 0;
    transform: translateY(6px);
    transition:
      opacity .22s ease,
      transform .3s var(--ease);
    pointer-events: none;
  }

  .tile:hover .tile-hover-title {
    opacity: 1;
    transform: translateY(0);
  }
}

.tile-hover-title p {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -.02em;
  -webkit-text-stroke: .4px currentColor;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* ---------- cancelled ---------- */
.is-cancelled .tile-img,
.is-cancelled .typo {
  filter: grayscale(1);
  opacity: .5;
}

.tile-label {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 3px 7px;
  border-radius: 4px;
  background: #2c2c2c;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  line-height: 1.2;
  text-transform: uppercase;
}
</style>
