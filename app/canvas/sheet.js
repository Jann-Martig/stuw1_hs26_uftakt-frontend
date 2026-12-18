/* uftakt — a concert's picture and info sheet ("hero"), shared by the canvas
 * (engine.js) and the favorites page (feed.vue). 1:1 from the design prototype (sheet.js).
 *
 *   heroHTML(e, g, saved)  picture + info sheet, half and half. g = { side, mw, mh, S, narrow }:
 *                          side → sheet on the right (else below), mw / mh = the picture's
 *                          half in px, S = the square's side (the sheet's sizes follow it)
 *   observeBack(back)      the text of a .back is cut to what fits (fitDesc)
 *
 * e is an event as made by toCanvasEvent() (events.js).
 */

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const pad2 = (n) => String(n).padStart(2, '0')

// fit = the picture's format is unknown → show it whole (contain) instead of filling the box
// cap = a canvas tile: on hover the title (bottom left) and the date (top right),
// both the same size. Tiles without a picture always show their title, in that
// same size, on the venue's colour; the date comes on hover.
// Without cap (the picture half of an opened concert) a concert without a picture
// is just the venue's colour — everything else is on the info sheet beside it.
// Its colour: one of three (styles.css, .card[data-tone]), picked from the event's id —
// mixed like by chance, but the same concert keeps its colour. Works for every venue.
// the status values the scraper writes (music_events.status) and how they read on a tile / the sheet
const STATUS_LABELS = { cancelled: 'Cancelled', postponed: 'Postponed', 'sold out': 'Sold out' }
const statusLabel = (e) => STATUS_LABELS[e.status] || ''

const TONES = 3
export function toneOf(e) {
  let h = 2166136261                      // FNV-1a over the id: neighbouring ids get unrelated colours
  for (const c of String(e.id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return (h >>> 0) % TONES
}

export function mediaHTML(e, useImg = e.useImg, fit = !e.ratio, cap = false) {
  const flag = statusLabel(e) ? `<span class="flag">${statusLabel(e)}</span>` : ''
  const date = `<span class="cap-date">${pad2(e.day)}.${pad2(e.month + 1)}</span>`
  if (useImg && e.img) {
    const src = esc(e.img)
    const caption = cap ? `<div class="cap">${date}<span class="cap-title">${esc(e.title)}</span></div>` : ''
    return `<div class="media${fit ? ' media--fit' : ''}"><img src="${src}" alt="${esc(e.title)}" decoding="async" draggable="false">${flag}${caption}</div>`
  }
  if (cap) {
    return `<div class="media"><div class="card card--tile" data-venue="${esc(e.venue)}" data-tone="${toneOf(e)}">
        ${date}<span class="cap-title">${esc(e.title)}</span>
      </div>${flag}</div>`
  }
  return `<div class="media"><div class="card" data-venue="${esc(e.venue)}" data-tone="${toneOf(e)}"></div>${flag}</div>`
}

const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 11-8.4 11z"/></svg>'

// saved = this concert is in the favorites (user_favorited_events)
export function likeHTML(e, saved) {
  return `<button type="button" class="back-like${saved ? ' is-saved' : ''}" data-like="${esc(e.id)}"
      aria-pressed="${saved}" aria-label="${saved ? 'Remove from saved' : 'Save concert'}">${HEART}</button>`
}

// the like button's state, after the favorites changed
export function setLikeState(btn, saved) {
  btn.classList.toggle('is-saved', saved)
  btn.setAttribute('aria-pressed', saved)
  btn.setAttribute('aria-label', saved ? 'Remove from saved' : 'Save concert')
}

// genre tags: rectangular, so they don't look like the round pills for city, date and time
const genrePill = (g) => `<span class="pill pill--genre">${esc(g)}</span>`

// the venue's logo (venues table); without one its initials in the same square
function logoHTML(e) {
  if (e.logo) return `<img class="back-logo" src="${esc(e.logo)}" alt="${esc(e.venueName)}" title="${esc(e.venueName)}">`
  return `<span class="back-logo back-logo--initials" role="img" aria-label="${esc(e.venueName)}" title="${esc(e.venueName)}">${esc(e.initials)}</span>`
}

// info side: logo · city ··· date · time · tickets · like / title / genre / text
// the arrow from the Sign In / Sign Up button, turned to point out of the page
export const ARROW = '<svg class="ext-arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3M4 9l6-6 6 6"/></svg>'
export function backHTML(e, saved) {
  const tags = []
  if (statusLabel(e)) tags.push(`<span class="pill pill--alert">${statusLabel(e)}</span>`)
  if (e.genres.length) tags.push(...e.genres.map(genrePill))
  else tags.push(genrePill('Concert'))
  // the sheet never scrolls. Top: venue, city, date, time · title · tags; bottom:
  // Tickets + heart; the text in between is cut to what fits (fitDesc)
  return `
      <div class="back-top">
      <div class="back-head">
        ${logoHTML(e)}
        ${e.city ? `<span class="pill">${esc(e.city)}</span>` : ''}
        <span class="back-when">
          <span class="pill">${DAYS[e.dow].toUpperCase()} ${pad2(e.day)}.${pad2(e.month + 1)}.${String(e.year).slice(-2)}</span>
          ${e.time ? `<span class="pill">${esc(e.time)}</span>` : ''}
        </span>
      </div>
      <h2 class="back-title${e.title.length > 45 ? ' back-title--long' : ''}">${esc(e.title)}</h2>
      <div class="back-tags">${tags.join('')}</div>
      </div>
      <div class="back-text">${e.desc
        ? `<p class="back-desc" lang="de" data-link="${esc(e.link || '')}">${esc(e.desc)}</p>`
        : '<p class="back-desc"><em>No description available.</em></p>'}</div>
      <div class="back-foot">
        <span class="back-act">
          ${e.link ? `<a class="back-cta" href="${esc(e.link)}" target="_blank" rel="noopener">Tickets${ARROW}</a>` : ''}
          ${likeHTML(e, saved)}
        </span>
      </div>`
}

// The info sheet never scrolls: the text gets the room between the head and the
// buttons. If it doesn't fit, it is cut at a word, ends in "…" and a small
// "Read more ↗" follows right after (the venue's page); if it fits, no link.
let backRO = null
export function observeBack(b) {
  if (!backRO) {
    backRO = new ResizeObserver((entries) => {
      for (const { target } of entries) fitDesc(target)
    })
    document.fonts?.ready.then(() => document.querySelectorAll('.back').forEach(fitDesc))   // re-measure in the real font
  }
  backRO.observe(b)
}
export function unobserveBack(b) {
  backRO?.unobserve(b)
}
export function fitDesc(b) {
  const box = b.querySelector('.back-text'), p = b.querySelector('.back-desc')
  if (!p || !p.hasAttribute('data-link')) return   // "No description": nothing to cut
  const full = p._full ??= p.textContent
  p.textContent = full
  const room = box.clientHeight                     // the text box shrinks to the room left
  if (p.offsetHeight <= room + 1) return            // all of it fits
  const link = p.dataset.link
  const more = link ? ` <a class="back-more" href="${esc(link)}" target="_blank" rel="noopener">Read&nbsp;more${ARROW}</a>` : ''
  const cut = (n) => full.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.\-–—]+$/, '')
  const fits = (n) => { p.innerHTML = esc(cut(n)) + '…' + more; return p.offsetHeight <= room + 1 }
  let lo = 0, hi = full.length                      // the longest cut that still fits
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (fits(mid)) lo = mid; else hi = mid - 1
  }
  fits(lo)
}

// picture and info sheet, half and half
export function heroHTML(e, { side, mw, mh, S, narrow }, saved) {
  const grid = side ? `grid-template-columns:${mw}px 1fr` : `grid-template-rows:${mh}px 1fr`
  return `<div class="hero hero--${side ? 'side' : 'below'}${narrow ? ' hero--narrow' : ''}" style="${grid};--S:${S}px">
      <div class="hero-media">${mediaHTML(e, !!e.img, false)}</div>
      <div class="back">${backHTML(e, saved)}</div>
    </div>`
}
