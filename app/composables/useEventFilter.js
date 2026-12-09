// which venue is in which city (name must match venue_name in Supabase exactly)
const venueCities = {
  'Café Kairo': 'Bern',
  'bogenf': 'Zürich',
  'cave12': 'Genf',
  'dynamo': 'Zürich',
  'kiff': 'Aarau',
  'schuur': 'Luzern',
}

// returns { from, to } for the selected period (to is exclusive)
function getRange(p) {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  const d = now.getDate()
  const monday = d - ((now.getDay() + 6) % 7)

  const ranges = {
    today:     { from: new Date(y, m, d),          to: new Date(y, m, d + 1) },
    thisWeek:  { from: new Date(y, m, d),          to: new Date(y, m, monday + 7) },
    nextWeek:  { from: new Date(y, m, monday + 7), to: new Date(y, m, monday + 14) },
    thisMonth: { from: new Date(y, m, d),          to: new Date(y, m + 1, 1) },
    nextMonth: { from: new Date(y, m + 1, 1),      to: new Date(y, m + 2, 1) },
  }
  return ranges[p] ?? null
}

// is the event date inside the selected period?
function inPeriod(dateString, period) {
  const range = getRange(period)
  if (!range) return true

  const date = new Date(dateString)
  return date >= range.from && date < range.to
}

const unique = list => [...new Set(list.filter(Boolean))].sort()

export function useEventFilter(events) {
  const city = ref('')
  const venue = ref('')
  const genre = ref('')
  const period = ref('')

  // dropdown options from the loaded events
  const cities = unique(Object.values(venueCities))
  const genres = computed(() => unique(events.value.map(e => e.genre)))
  const venues = computed(() =>
    unique(events.value.map(e => e.venue_name))
      .filter(v => !city.value || venueCities[v] === city.value),
  )

  // recalculated automatically when a filter or the events change
  const filteredEvents = computed(() =>
    events.value.filter(e =>
      (!city.value || venueCities[e.venue_name] === city.value)
      && (!venue.value || e.venue_name === venue.value)
      && (!genre.value || e.genre === genre.value)
      && inPeriod(e.date, period.value),
    ),
  )

  // chosen venue is not in the new city -> reset it
  watch(city, () => {
    if (venue.value && !venues.value.includes(venue.value)) venue.value = ''
  })

  return { city, venue, genre, period, filteredEvents, cities, venues, genres }
}