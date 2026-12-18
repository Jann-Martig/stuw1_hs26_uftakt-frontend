<script setup>
// "Pick dates" in the When menu: a row like the other options; it opens a month
// calendar under it (styles.css, .cal). The first tap sets the start, the second the
// end (the same day twice: just that day); then the filter is set to
// 'range:YYYY-MM-DD:YYYY-MM-DD' and the menu closes. Days from today on can be
// picked; days without concerts (with the other filters) are faint.
const props = defineProps({
  counts: { type: Object, default: () => ({}) }, // { '2026-12-20': 3 }
})
const period = defineModel({ type: String, default: 'upcoming' })
const emit = defineEmits(['picked'])

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

const picked = computed(() => pickedRange(period.value))
const now = new Date()
const today = dateKey(now)
const firstMonth = new Date(now.getFullYear(), now.getMonth(), 1)

// the last month with a concert: the calendar goes no further
const lastMonth = computed(() => {
  const last = Object.keys(props.counts).sort().at(-1)
  if (!last) return firstMonth
  const d = localDate(last)
  return new Date(d.getFullYear(), d.getMonth(), 1)
})

// open when a span is picked: the calendar shows its first month
const shown = ref(!!picked.value)
const month = ref(picked.value ? startOfMonth(picked.value.from) : firstMonth)
function startOfMonth(dateString) {
  const d = localDate(dateString)
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

// the start, once tapped, until the end is tapped; hover: the span it would give
const start = ref(null)
const hover = ref(null)
const span = computed(() => {
  if (start.value) {
    const end = hover.value ?? start.value
    return start.value <= end ? { from: start.value, to: end } : { from: end, to: start.value }
  }
  return picked.value
})

const title = computed(() => `${MONTHS[month.value.getMonth()]} ${month.value.getFullYear()}`)
const atFirst = computed(() => month.value <= firstMonth)
const atLast = computed(() => month.value >= lastMonth.value)

// empty cells before the 1st (weeks start on Monday), then every day of the month
const lead = computed(() => (month.value.getDay() + 6) % 7)
const days = computed(() => {
  const y = month.value.getFullYear()
  const m = month.value.getMonth()
  const length = new Date(y, m + 1, 0).getDate()
  const s = span.value
  return Array.from({ length }, (_, i) => {
    const key = dateKey(new Date(y, m, i + 1))
    const inSpan = !!s && key >= s.from && key <= s.to
    return {
      n: i + 1,
      key,
      count: props.counts[key] ?? 0,
      past: key < today,
      edge: inSpan && (key === s.from || key === s.to),
      between: inSpan && key !== s.from && key !== s.to,
    }
  })
})

function shift(step) {
  month.value = new Date(month.value.getFullYear(), month.value.getMonth() + step, 1)
}

function choose(day) {
  if (!start.value) {
    start.value = day.key
    return
  }
  period.value = rangePeriod(start.value, day.key)
  start.value = null
  hover.value = null
  emit('picked')
}

// the row's second line: what is picked, or what to do next
const hint = computed(() => {
  if (start.value) return `From ${dayLabel(start.value)} — now pick the last day`
  if (picked.value) return periodLabel(period.value)
  return ''
})

// opening it scrolls the menu so the whole calendar is in view
const cal = ref(null)
async function toggle() {
  shown.value = !shown.value
  start.value = null
  if (!shown.value) return
  await nextTick()
  cal.value?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
}
</script>

<template>
  <button
    type="button"
    class="opt"
    :class="{ 'is-on': picked }"
    :aria-expanded="shown"
    @click="toggle"
  >
    <span class="opt-check" aria-hidden="true" />
    <span class="opt-text"><b>Pick dates</b><small v-if="hint">{{ hint }}</small></span>
    <svg class="cal-chev" :class="{ 'is-up': shown }" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
  </button>

  <div v-if="shown" ref="cal" class="cal">
    <div class="cal-head">
      <button type="button" class="cal-nav" :disabled="atFirst" aria-label="Previous month" @click="shift(-1)">
        <svg viewBox="0 0 6 10" width="6" height="10" aria-hidden="true"><path d="M5 1L1 5l4 4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
      </button>
      <span class="cal-title" aria-live="polite">{{ title }}</span>
      <button type="button" class="cal-nav" :disabled="atLast" aria-label="Next month" @click="shift(1)">
        <svg viewBox="0 0 6 10" width="6" height="10" aria-hidden="true"><path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
      </button>
    </div>
    <div class="cal-grid" @pointerleave="hover = null">
      <span v-for="w in WEEK" :key="w" class="cal-dow" aria-hidden="true">{{ w }}</span>
      <span v-for="i in lead" :key="`lead${i}`" aria-hidden="true" />
      <button
        v-for="day in days"
        :key="day.key"
        type="button"
        class="cal-day"
        :class="{ 'is-on': day.edge, 'is-between': day.between, 'is-today': day.key === today, 'is-empty': !day.count }"
        :disabled="day.past"
        :aria-pressed="day.edge || day.between"
        :aria-label="`${dayLabel(day.key)}: ${day.count} concerts`"
        @pointerenter="start && (hover = day.key)"
        @click="choose(day)"
      >
        {{ day.n }}
      </button>
    </div>
  </div>
</template>
