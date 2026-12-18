// The genre filter shows a fixed list of main genres instead of every genre the venues
// write. Each scraped genre ("Thrash Metal", "Indie-Rock", "Elektronische Musik") goes to
// the first main genre whose pattern matches it; nothing matches → "Other".
// New genres from new venues are sorted in by the same words — only add a word here
// when something lands in "Other" that belongs elsewhere.
// The event's info sheet keeps showing the genres as the venue wrote them.
//
// The order matters: "Punk Rock" is Punk before it can be Rock, "Indie Pop" is Indie
// before it can be Pop, "Alternatives Musik-Cabaret" is Comedy before Alternative.
export const MAIN_GENRES = [
  ['Comedy & Cabaret', /comedy|stand-?up|cabaret|kabarett/],
  ['Metal', /metal|deathcore|grindcore|\bdoom\b|sludge/],
  ['Punk & Hardcore', /punk|hardcore|\bemo(core)?\b|screamo/],
  ['Hip Hop & Rap', /hip-? ?hop|\brap\b|trap|grime|drill|bounce|urban/],
  ['Soul, Jazz & Blues', /soul|jazz|blues|funk|gospel|r'?n'?b|rnb/],
  ['Reggae & World', /reggae|\bska\b|rocksteady|dancehall|\bdub\b|afro|amapiano|\bmpb\b|latin|cumbia|balkan|world/],
  ['Folk & Singer-Songwriter', /folk|singer|songwriter|americana|country|acoustic|akustik|celtic|medieval/],
  ['Experimental', /experiment|expreiment|improvis|avant|ambient|klang/],
  ['Indie & Alternative', /indie|alternativ|shoegaze|dream-? ?pop|slowcore|wave|goth/],
  ['Pop', /pop|hits|schlager|mundart|chanson/],
  ['Electronic', /electr|elektr|techno|house|synth|disco|edm|trance|drum ?(n|&|and) ?bass|dnb/],
  ['Rock', /rock|grunge|stoner|garage/],
]
export const OTHER_GENRE = 'Other'

// "Thrash Metal" → "Metal"
export function mainGenreOf(genre) {
  const g = String(genre).toLowerCase()
  return MAIN_GENRES.find(([, re]) => re.test(g))?.[0] ?? OTHER_GENRE
}

// all main genres of a list of scraped genres, each once: ['Rock', 'Punk Rock'] → ['Rock', 'Punk & Hardcore']
export const mainGenresOf = genres => [...new Set(genres.map(mainGenreOf))]
