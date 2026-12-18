// music_events rows (Supabase) → the fields the canvas and the info sheet read.
// The only place where the design meets the data: the rows themselves stay as they are.
import { posterLowest, posterHero } from '~/utils/posterUrl'
import { HERO_UPGRADE } from '~/config/posters'
import { venueInfo } from '~/utils/venues'
import { genresOf } from '~/composables/useEventFilter'

export function toCanvasEvent(row) {
  // "2026-12-09" as a local date (new Date("…") would be UTC)
  const [y, m, d] = String(row.date ?? '').split('-').map(Number)
  const date = y ? new Date(y, m - 1, d) : new Date(NaN)
  const venue = venueInfo(row.venue_name)
  const low = posterLowest(row) || null
  const hero = HERO_UPGRADE ? posterHero(row) || null : null
  return {
    id: String(row.id),
    row,
    title: row.title ?? '',
    venue: row.venue_name ?? '',
    venueName: venue.name,
    city: venue.city,
    logo: venue.logo,
    initials: venue.initials,
    date: row.date ?? '',
    time: row.time ? String(row.time).slice(0, 5) : '',
    status: row.status ?? null,
    genres: genresOf(row),
    desc: row.description ?? '',
    link: row.event_link ?? '',
    img: low,                                   // canvas tiles: the smallest variant only
    heroImg: hero && hero !== low ? hero : null, // the opened concert: one sharper variant
    ratio: row.image_width && row.image_height ? row.image_height / row.image_width : null,
    dow: date.getDay() || 0,
    day: d || 0,
    month: (m || 1) - 1,
    year: y || 0,
  }
}

// chronological, the next event first (as on the canvas before)
export function byDate(a, b) {
  const ka = `${a.date ?? '9999-99-99'} ${a.time ?? '99:99'}`
  const kb = `${b.date ?? '9999-99-99'} ${b.time ?? '99:99'}`
  if (ka !== kb) return ka < kb ? -1 : 1
  return Number(a.id) - Number(b.id)
}
