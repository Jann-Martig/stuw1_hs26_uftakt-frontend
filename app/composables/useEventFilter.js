// Filter logic only (Supabase loading stays in index.vue).
// Venue, city and genre are multi-select, time is single-select:
// one of PERIODS, or a span of days picked in the calendar ('range:2026-12-18:2026-12-24',
// DateRangePicker; one day: both dates the same).

export const PERIODS = [
  { value: 'upcoming',  label: 'All upcoming' },
  { value: 'today',     label: 'Today' },
  { value: 'weekend',   label: 'This weekend' },
  { value: 'thisWeek',  label: 'This week' },
  { value: 'thisMonth', label: 'This month' },
]

const RANGE = 'range:'
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad2 = n => String(n).padStart(2, '0')

// 'range:2026-12-18:2026-12-24' → { from: '2026-12-18', to: '2026-12-24' }, anything else → null
export function pickedRange(period) {
  if (!String(period).startsWith(RANGE)) return null
  const [from, to] = period.slice(RANGE.length).split(':')
  return from && to ? { from, to } : null
}
// two dates in any order → the period, earlier date first
export const rangePeriod = (a, b) => RANGE + (a <= b ? `${a}:${b}` : `${b}:${a}`)

// a local date as "2026-12-20" (the format of music_events.date)
export const dateKey = date => `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

// "Sun 20.12" / "20.12"
export function dayLabel(dateString, weekday = true) {
  const date = localDate(dateString)
  const day = `${pad2(date.getDate())}.${pad2(date.getMonth() + 1)}`
  return weekday ? `${WEEKDAYS[date.getDay()]} ${day}` : day
}

// button text: "This weekend"; a picked span as "18.12 – 24.12", one picked day as "Sun 20.12"
export function periodLabel(period) {
  const range = pickedRange(period)
  if (range) {
    return range.from === range.to
      ? dayLabel(range.from)
      : `${dayLabel(range.from, false)} – ${dayLabel(range.to, false)}`
  }
  return PERIODS.find(p => p.value === period)?.label ?? 'All upcoming'
}

// returns { from, to } for the selected period (to is exclusive, null = open end)
function getRange(p) {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const d = now.getDate()
  const monday = d - ((now.getDay() + 6) % 7)

  const range = pickedRange(p)
  if (range) {
    const to = localDate(range.to)
    return { from: localDate(range.from), to: new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1) }
  }

  const ranges = {
    upcoming:  { from: new Date(y, m, d),          to: null },
    today:     { from: new Date(y, m, d),          to: new Date(y, m, d + 1) },
    // Friday to Sunday of this week; from Friday on what is left of it
    weekend:   { from: new Date(y, m, Math.max(d, monday + 4)), to: new Date(y, m, monday + 7) },
    thisWeek:  { from: new Date(y, m, d),          to: new Date(y, m, monday + 7) },
    thisMonth: { from: new Date(y, m, d),          to: new Date(y, m + 1, 1) },
  }
  return ranges[p] ?? ranges.upcoming
}

// "2026-12-09" as a local date (new Date("…") would be UTC)
export function localDate(dateString) {
  const [y, m, d] = String(dateString).split('-').map(Number)
  return new Date(y, m - 1, d)
}

function inPeriod(dateString, period) {
  if (!dateString) return false
  const { from, to } = getRange(period)
  const date = localDate(dateString)
  return date >= from && (!to || date < to)
}

// "Rap, Hip Hop, Pop" -> ['Rap', 'Hip Hop', 'Pop'] (as the venue wrote them: info sheet)
export function genresOf(event) {
  return String(event.genre ?? '').split(',').map(g => g.trim()).filter(Boolean)
}

// the filter's genres: the main genres (utils/genres.js), worked out once per event
const mainCache = new WeakMap()
function filterGenresOf(event) {
  if (!mainCache.has(event)) mainCache.set(event, mainGenresOf(genresOf(event)))
  return mainCache.get(event)
}

const cityOf = event => venueInfo(event.venue_name).city

const plural = { venue: 'venues', city: 'cities', genre: 'genres' }

// button text: "All venues" -> one name -> "3 venues"
export function filterLabel(kind, selected, nameOf = v => v) {
  if (!selected.length) return `All ${plural[kind]}`
  if (selected.length === 1) return nameOf(selected[0])
  return `${selected.length} ${plural[kind]}`
}

export function useEventFilter(events) {
  const venues = ref([])   // selected venue_name keys
  const cities = ref([])
  const genres = ref([])
  const period = ref('upcoming')

  // skip = the filter whose own options are being counted
  function matches(e, skip) {
    return (skip === 'venue' || !venues.value.length || venues.value.includes(e.venue_name))
      && (skip === 'city' || !cities.value.length || cities.value.includes(cityOf(e)))
      && (skip === 'genre' || !genres.value.length || filterGenresOf(e).some(g => genres.value.includes(g)))
      && (skip === 'period' || inPeriod(e.date, period.value))
  }

  const filteredEvents = computed(() => events.value.filter(e => matches(e)))

  // count per value, taking all other filters into account
  function countBy(skip, valuesOf) {
    const counts = new Map()
    for (const e of events.value) {
      if (!matches(e, skip)) continue
      for (const v of valuesOf(e)) counts.set(v, (counts.get(v) ?? 0) + 1)
    }
    return counts
  }

  // most hits first; options with 0 hits disappear, unless they are selected
  function toOptions(counts, selected) {
    for (const v of selected) if (!counts.has(v)) counts.set(v, 0)
    return [...counts]
      .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
      .map(([value, count]) => ({ value, count }))
  }

  const venueOptions = computed(() =>
    toOptions(countBy('venue', e => [e.venue_name]), venues.value).map(o => ({
      ...o,
      label: venueInfo(o.value).name,
      sub: venueInfo(o.value).city,
      venue: o.value,
    })),
  )

  const cityOptions = computed(() =>
    toOptions(countBy('city', e => [cityOf(e)].filter(Boolean)), cities.value)
      .map(o => ({ ...o, label: o.value })),
  )

  // main genres by hits, "Other" always last
  const genreOptions = computed(() =>
    toOptions(countBy('genre', filterGenresOf), genres.value)
      .sort((a, b) => (a.value === OTHER_GENRE) - (b.value === OTHER_GENRE))
      .map(o => ({ ...o, label: o.value })),
  )

  const periodOptions = computed(() => {
    const base = events.value.filter(e => matches(e, 'period'))
    return PERIODS
      .map(p => ({ ...p, count: base.filter(e => inPeriod(e.date, p.value)).length }))
      .filter(p => p.count > 0 || p.value === period.value || p.value === 'upcoming')
  })

  // for the calendar: concerts per day from today on, taking the other filters into account
  const dayCounts = computed(() => {
    const today = dateKey(new Date())
    const counts = {}
    for (const e of events.value) {
      if (!e.date || e.date < today || !matches(e, 'period')) continue
      counts[e.date] = (counts[e.date] ?? 0) + 1
    }
    return counts
  })

  function reset() {
    venues.value = []
    cities.value = []
    genres.value = []
    period.value = 'upcoming'
  }

  return {
    venues, cities, genres, period,
    filteredEvents,
    venueOptions, cityOptions, genreOptions, periodOptions, dayCounts,
    reset,
  }
}
