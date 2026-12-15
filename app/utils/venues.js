// Display data per venue, keyed by music_events.venue_name.
// card / ink: colours of the typo card (tile without image).
const VENUES = {
  'schuur': { name: 'Schüür', city: 'Lucerne' },
  'dynamo': { name: 'Dynamo', city: 'Zurich' },
  'kiff': { name: 'KIFF', city: 'Aarau' },
  'bogenf': { name: 'Bogen F', city: 'Zurich', card: '#ff5a1f', ink: '#2c2c2c' },
  'Café Kairo': { name: 'Café Kairo', city: 'Bern' },
  'cave12': { name: 'Cave12', city: 'Geneva', card: '#2c2c2c', ink: '#f3f2ef' },
}

// logo: optional image path, e.g. '/venues/schuur.png' (file in public/venues/).
// Without a logo the filter shows the initials in a square.

const DEFAULT_CARD = '#d9d5cc'
const DEFAULT_INK = '#2c2c2c'

export function venueInfo(key) {
  const v = VENUES[key] ?? { name: key ?? '', city: '' }
  return {
    name: v.name,
    city: v.city,
    card: v.card ?? DEFAULT_CARD,
    ink: v.ink ?? DEFAULT_INK,
    logo: v.logo ?? null,
    initials: v.name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
  }
}
