// Display data per venue, keyed by music_events.venue_name.
// Everything comes from the Supabase table "venues"
//   venue_name  = music_events.venue_name (the key)
//   name        = display name, e.g. "Schüür"
//   city        = e.g. "Lucerne"
//   logo_url    = image URL (optional; without one the initials are shown in a square)
// loaded once by loadVenues() (index.vue, feed.vue). Until it is there, or for a venue
// without a row, the venue_name is the name, with no city and no logo.
// The colours of the typo card (tile without image) don't depend on the venue: styles.css (.card[data-tone]).

import { shallowRef } from 'vue'

const venues = shallowRef({})
let loading = null

export function loadVenues(supabase) {
  loading ??= supabase.from('venues').select().then(({ data, error }) => {
    if (error) {
      console.warn('[venues] could not load the venues table:', error.message)
      loading = null   // try again next time
      return
    }
    venues.value = Object.fromEntries((data ?? []).map(v => [v.venue_name, v]))
  })
  return loading
}

export function venueInfo(key) {
  const v = venues.value[key] ?? {}
  const name = v.name || key || ''
  return {
    name,
    city: v.city ?? '',
    logo: v.logo_url || null,
    initials: name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).map(w => w[0]).join('').slice(0, 2).toUpperCase(),
  }
}
