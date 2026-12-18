<script setup>
// Favorites (/feed) and Settings (/account): one view each over an empty grey grid
// in the login's palette (pages.css, "Account — a quiet canvas"). The switch on top
// stays over everything while the page scrolls; the circle left of it goes back to
// the canvas (Escape too). The layout stays while you switch, so the grid stays put.
//
// Every favorite is exactly as big as an opened concert on the canvas (engine.js
// heroSize): built at the canvas's world size (3 columns = 704, phones 2 columns =
// 462 wide) and scaled by the same zoom. The settings card is that same square.
const route = useRoute()

useHead({ bodyAttrs: { class: 'page accv', 'data-page': 'account' } })

// the page's width without a scrollbar (innerWidth counts it: a scrolling Favorites
// page came out a scrollbar too wide and was cut off on the right)
const pageWidth = () => document.documentElement.clientWidth || innerWidth
const favSize = () => {
  const phone = innerWidth < 760
  const vw = pageWidth()
  if (phone) {                           // 2 columns, as wide as the screen − 24, as tall as the room above the bottom islands
    const W = 462, k = (vw - 24) / W
    return { phone, W, H: Math.round((innerHeight - 90) / k), k }
  }
  const k = Math.min(innerHeight - 98, vw - 32) / 704   // the free space below the island
  return { phone, W: 704, H: 704, k }
}

const bg = ref(null)
let card = null        // the shown view's card / list (registered by the page)
let shown = null
let accBgKey = ''

// the page shows its card: the grid builds up around it (first visit), or the card
// fades over (switched between Favorites and Settings)
function show(el, name) {
  const switched = shown && shown !== name
  shown = name
  card = el
  if (switched) scrollTo(0, 0)
  layoutAccBg(!switched)
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.animate(switched
      ? [{ opacity: 0, transform: 'scale(0.985)' }, { opacity: 1, transform: 'none' }]
      : [{ opacity: 0, transform: 'translateY(24px) scale(0.97)' }, { opacity: 1, transform: 'none' }],
    { duration: switched ? 260 : 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
  }
  ro?.disconnect()
  ro?.observe(el)
}
function relayout() {
  cancelAnimationFrame(frame)
  frame = requestAnimationFrame(() => layoutAccBg(false))
}
provide('accountView', { favSize, show, relayout })

// The empty grid around the card, built like the login background: columns
// left and right of the card, and over the card's width the same columns
// continue above and below it — nothing hides behind the card. It covers the
// whole page (which scrolls with a tall card). Seeded, so it stays put. On load
// the tiles build up from the card outwards, like the canvas does when a concert
// is closed (staggered by distance, .is-entering).
function layoutAccBg(animate) {
  if (!bg.value || !card) return
  const w = document.documentElement.clientWidth
  const phone = innerWidth < 760
  // the canvas grid at the canvas zoom — the concert is 3 columns wide (phones 2),
  // the gap and tile formats as on the canvas
  const fav = favSize()
  const G = 22 * fav.k
  // the card's place on the page (offsets: unaffected by its entry animation)
  let x0 = 0, y0 = 0
  for (let el = card; el; el = el.offsetParent) { x0 += el.offsetLeft; y0 += el.offsetTop }
  const x1 = x0 + card.offsetWidth, y1 = y0 + card.offsetHeight
  const h = Math.max(innerHeight, y1 + 14)   // the page's height (14 below, as on the canvas)
  const key = [w, h, x0, y0, x1, y1].join()
  if (!animate && key === accBgKey) return                      // nothing moved
  accBgKey = key
  bg.value.style.height = `${h}px`

  let seed = 20261210
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const SHADES = ['var(--auth-tile-2)', 'var(--auth-tile-3)', 'var(--auth-tile-4)', 'var(--auth-tile-5)']
  const ASPECTS = [1.25, 1, 1.4, 0.75, 1.25, 1.33, 0.8]         // the canvas's tile formats
  const cx = (x0 + x1) / 2, cy = y0 + Math.min(innerHeight, y1 - y0) / 2
  const tiles = []
  const add = (x, y, tw, th) => {
    if (th < 4 || x + tw < 0 || x > w || y + th < 0 || y > h) return
    const c = rnd() < 0.7 ? '' : `;background:${SHADES[Math.floor(rnd() * SHADES.length)]}`
    const dx = Math.max(x0 - (x + tw), 0, x - x1), dy = Math.max(y0 - (y + th), 0, y - y1)
    tiles.push({ d: Math.hypot(dx, dy, (x + tw / 2 - cx) * 0.15, (y + th / 2 - cy) * 0.15), y,
      html: `style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px${c}` })
  }

  // columns over the card's width: 3 (phones 2), as on the canvas
  const span = x1 - x0
  const n = fav.phone ? 2 : 3
  const cw = (span - (n - 1) * G) / n
  const tileH = () => Math.round(cw * ASPECTS[Math.floor(rnd() * ASPECTS.length)])
  for (let i = 0; i < n; i++) {
    const x = Math.round(x0 + i * (cw + G)), tw = Math.round(cw)
    for (let y = y0 - G; y > 0;) { const th = tileH(); add(x, y - th, tw, th); y -= th + G }
    for (let y = y1 + G; y < h;) { const th = tileH(); add(x, y, tw, th); y += th + G }
  }
  // columns beside the card, same width, running down the whole page
  const sw = Math.round(cw)
  const side = (x) => { for (let y = -Math.round(rnd() * 160); y < h;) { const th = tileH(); add(x, y, sw, th); y += th + G } }
  for (let x = x0 - G - sw; x + sw > 0; x -= sw + G) side(x)
  for (let x = x1 + G; x < w; x += sw + G) side(x)

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const dMin = Math.min(...tiles.map(t => t.d))
  const fold = scrollY + innerHeight                            // only tiles on screen animate
  bg.value.innerHTML = tiles.map((t) => {
    if (!animate || reduce || t.y > fold) return `<i ${t.html}"></i>`
    const delay = Math.round(160 + (t.d - dMin) * (phone ? 1.4 : 0.9))
    return `<i class="is-entering" ${t.html};--d:${delay}ms"></i>`
  }).join('')
  if (animate && !reduce) {
    setTimeout(() => bg.value?.querySelectorAll('.is-entering').forEach(t => t.classList.toggle('is-entering', false)), 1600)
  }
}

// Escape: back to the canvas
function onKey(ev) {
  if (ev.key === 'Escape' && !ev.target.matches('input, textarea')) navigateTo('/')
}

// the tiles follow the card: on resize, and when the card grows or shrinks
// (the page registers its card in its own onMounted, before this layout's: the
// observer has to exist by then)
let frame = 0
const ro = import.meta.client ? new ResizeObserver(relayout) : null
onMounted(() => {
  addEventListener('resize', relayout)
  addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  ro?.disconnect()
  cancelAnimationFrame(frame)
  removeEventListener('resize', relayout)
  removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="bg" class="accv-bg" />

  <div class="accv-page">
    <!-- on top of everything while scrolling, like the canvas island; the circle to its
         left goes back to the canvas -->
    <div class="accv-top" :class="{ 'accv-top--solo': route.meta.legal }">
      <NuxtLink class="accv-back" to="/" aria-label="Back to the canvas">
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V3M4 9l6-6 6 6" /></svg>
      </NuxtLink>
      <!-- the legal pages (LegalCard) have only the circle back to the canvas -->
      <nav v-if="!route.meta.legal" class="seg accv-switch" aria-label="Account">
        <NuxtLink to="/feed" :class="{ 'is-active': route.path === '/feed' }">Favorites</NuxtLink>
        <NuxtLink to="/account" :class="{ 'is-active': route.path === '/account' }">Settings</NuxtLink>
      </nav>
    </div>

    <slot />
  </div>
</template>
