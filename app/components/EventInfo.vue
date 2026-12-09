<script setup>
// Back side of the hero. All sizes in % of the card width (cqw) with lower and upper limits.
const props = defineProps({
  event: { type: Object, required: true },
  favorited: Boolean,
})
const emit = defineEmits(['favorite'])

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const venue = computed(() => venueInfo(props.event.venue_name))
const genres = computed(() => genresOf(props.event))
const time = computed(() => props.event.time?.slice(0, 5) ?? '')
const longTitle = computed(() => (props.event.title ?? '').length > 45)

const statusLabel = computed(() => {
  if (props.event.status === 'cancelled') return 'Cancelled'
  if (props.event.status === 'postponed') return 'Postponed'
  return ''
})

// "THU 10.12"
const dateLabel = computed(() => {
  const [y, m, d] = (props.event.date ?? '').split('-').map(Number)
  if (!y) return ''
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()]
  return `${weekday} ${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}`
})

// heart: short scale 1.3 when saving
const pop = ref(false)
function onHeart() {
  if (!props.favorited) {
    pop.value = false
    requestAnimationFrame(() => (pop.value = true))
  }
  emit('favorite')
}

// less than 4 lines free for the description: the head scrolls along
const root = ref(null)
const head = ref(null)
const desc = ref(null)
const compact = ref(false)
let ro = null

function measure() {
  if (!root.value || !head.value || !desc.value) return
  const line = parseFloat(getComputedStyle(desc.value).fontSize) * 1.47
  const free = root.value.clientHeight - head.value.offsetHeight
  compact.value = free < line * 4
}

onMounted(() => {
  ro = new ResizeObserver(measure)
  ro.observe(root.value)
  measure()
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
  <div ref="root" class="info">
    <div class="info-inner" :class="{ 'is-compact': compact }" :data-scroll="compact || null">
      <div ref="head" class="info-head">
        <div class="info-bar">
          <div class="bar-group">
            <span class="logo" :title="venue.name">
              <img v-if="venue.logo" :src="venue.logo" :alt="venue.name">
              <span v-else>{{ venue.initials }}</span>
            </span>
            <span v-if="venue.city" class="pill">{{ venue.city }}</span>
          </div>

          <div class="bar-group">
            <span v-if="dateLabel" class="pill">{{ dateLabel }}</span>
            <span v-if="time" class="pill">{{ time }}</span>
            <a
              v-if="event.event_link"
              class="tickets"
              :href="event.event_link"
              target="_blank"
              rel="noopener"
              @click.stop
            >Tickets ↗</a>
            <button
              type="button"
              class="heart"
              :class="{ 'is-on': favorited, 'is-pop': pop }"
              :aria-pressed="favorited"
              :aria-label="favorited ? 'Remove from My feed' : 'Save to My feed'"
              @click.stop="onHeart"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.7 1.2 5.1 3 1.4-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
                  :fill="favorited ? 'currentColor' : 'none'"
                  stroke="currentColor"
                  stroke-width="2.2"
                  stroke-linejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <h2 class="info-title" :class="{ 'is-long': longTitle }">{{ event.title }}</h2>

        <div v-if="genres.length || statusLabel" class="info-genres">
          <span v-if="statusLabel" class="pill is-warning">{{ statusLabel }}</span>
          <span v-for="g in genres" :key="g" class="pill">{{ g }}</span>
        </div>
      </div>

      <div class="info-body" :data-scroll="compact ? null : true">
        <!-- soft edge: the description scrolls under the standing head -->
        <div class="soft-edge" aria-hidden="true">
          <span v-for="n in 5" :key="n" class="band" :class="`band-${n}`" />
          <span class="glass" />
        </div>
        <p ref="desc" class="info-desc">{{ event.description }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.info {
  position: absolute;
  inset: 0;
  container-type: inline-size; /* cqw = % of the card width */
  background: #fff;
  color: #2c2c2c;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  cursor: pointer;
}

.info-inner {
  --pad: clamp(18px, 2.9cqw, 40px);
  --bar: clamp(34px, 6.3cqw, 88px);
  --t: clamp(13px, 2.3cqw, 32px);
  --ease: cubic-bezier(.2, .8, .2, 1);

  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: var(--pad) var(--pad) 0;
  font-size: var(--t);
  line-height: 1.47;
}
.info-inner.is-compact {
  display: block;
  overflow-y: auto;
}

/* ---------- head row ---------- */
.info-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: calc(var(--t) * .8);
  height: var(--bar);
}
.bar-group {
  display: flex;
  align-items: center;
  gap: calc(var(--t) * .6);
  min-width: 0;
}
.logo {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: var(--bar);
  height: var(--bar);
  overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(17, 17, 16, .08);
  font-size: calc(var(--bar) * .32);
  font-weight: 700;
  letter-spacing: -.02em;
}
.logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.pill {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  height: calc(var(--t) * 1.75);
  padding: 0 calc(var(--t) * .7);
  border-radius: 999px;
  background: #efeeec;
  font-size: var(--t);
  line-height: 1;
  white-space: nowrap;
}
.pill.is-warning {
  background: #2c2c2c;
  color: #fff;
}
.tickets {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  height: var(--bar);
  padding: 0 calc(var(--bar) * .28);
  background: #2c2c2c;
  color: #fff;
  font-size: clamp(16px, 3.75cqw, 52px);
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  text-decoration: none;
}
.heart {
  all: unset;
  flex-shrink: 0;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: var(--bar);
  height: var(--bar);
  background: #2c2c2c;
  color: #fff;
  cursor: pointer;
}
.heart svg {
  width: 56%;
  height: 56%;
}
.heart.is-pop svg {
  animation: heart-pop .45s var(--ease);
}
@keyframes heart-pop {
  40% {
    transform: scale(1.3);
  }
}
.tickets:focus-visible,
.heart:focus-visible {
  outline: 2px solid #2c2c2c;
  outline-offset: 2px;
}

/* ---------- title and genres ---------- */
.info-title {
  margin: calc(var(--pad) * .6) 0 0;
  font-size: clamp(30px, 8cqw, 112px);
  font-weight: 700;
  line-height: 1;
  letter-spacing: -.03em;
  overflow-wrap: anywhere;
}
.info-title.is-long {
  font-size: clamp(26px, 6cqw, 84px);
}
.info-genres {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--t) * .5);
  margin-top: calc(var(--pad) * .75);
}

/* ---------- description ---------- */
.info-body {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  margin: 0 calc(var(--pad) * -1);
  padding: 0 var(--pad) var(--pad);
  scrollbar-width: none;
}
.info-body::-webkit-scrollbar {
  display: none;
}
.is-compact .info-body {
  overflow: visible;
}
.info-desc {
  margin: 0;
  text-align: justify;
  hyphens: auto;
  white-space: pre-line;
}

/* soft edge: 5 bands with stepwise blur, glass on top, white veil */
.soft-edge {
  position: sticky;
  top: 0;
  z-index: 1;
  display: block;
  height: calc(var(--pad) * .75);
  margin: 0 calc(var(--pad) * -1);
  pointer-events: none;
}
.is-compact .soft-edge {
  display: none;
}
.band,
.glass {
  position: absolute;
  inset: 0;
}
.band-1 { -webkit-backdrop-filter: blur(1px); backdrop-filter: blur(1px); mask-image: linear-gradient(to top, transparent 0%, #000 20%); }
.band-2 { -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px); mask-image: linear-gradient(to top, transparent 20%, #000 40%); }
.band-3 { -webkit-backdrop-filter: blur(4px); backdrop-filter: blur(4px); mask-image: linear-gradient(to top, transparent 40%, #000 60%); }
.band-4 { -webkit-backdrop-filter: blur(8px); backdrop-filter: blur(8px); mask-image: linear-gradient(to top, transparent 60%, #000 80%); }
.band-5 { -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); mask-image: linear-gradient(to top, transparent 80%, #000 100%); }
.glass {
  -webkit-backdrop-filter: blur(12px) saturate(1.4);
  backdrop-filter: blur(12px) saturate(1.4);
  mask-image: linear-gradient(to top, transparent 50%, #000 100%);
  background: linear-gradient(
    to top,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, .22) 25%,
    rgba(255, 255, 255, .45) 50%,
    rgba(255, 255, 255, .58) 75%,
    rgba(255, 255, 255, .84) 100%
  );
}
</style>
