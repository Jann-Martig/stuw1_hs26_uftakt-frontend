/* uftakt — the infinite concert canvas, 1:1 from the design prototype (app.js).
 * Plain DOM, no Vue inside: one transformed "world" layer, tiles virtualised (only
 * tiles inside the viewport + margin exist in the DOM). The grid wraps endlessly in
 * both directions (each column repeats with its own period).
 *
 * EventCanvas.vue owns it: it hands in the (already filtered) events, the favorites
 * and what happens on a heart click; filters, account and toast stay in Vue.
 *
 * Interaction:
 *   click a tile        → it flies to the centre and opens as a big "hero": one
 *                         square, nearly as tall as the screen, half picture and
 *                         half info sheet — portrait pictures get the sheet on their
 *                         right, landscape ones below (the picture is cropped a
 *                         little to fill its half). The text never scrolls: as much
 *                         as fits, then "Read more" to the venue's page. The canvas
 *                         is rebuilt around it with the same neighbours as before
 *   Esc / logo         → back to the full canvas, right where you are
 *
 *   createCanvas({ viewport, world, empty, island, filters, isSaved, onLike, isMenuOpen })
 *     .setEvents(list, { home })   new (filtered) events → the canvas builds up again
 *     .goHome()                    the logo: close the concert, or back to the start
 *     .setSaved()                  the favorites changed → update the hearts on screen
 *     .destroy()
 */
import { mediaHTML, heroHTML as sheetHTML, observeBack, unobserveBack, setLikeState } from './sheet'
import { preloadImage } from '~/utils/posterPreload'

// ---------------------------------------------------------------- config
const CFG = {
  tileW: 220,          // world units
  gap: 22,
  maxCols: 12,
  maxZoomIn: 1.8,      // how far you can zoom in, relative to the start zoom
  phoneColumn: 0.6,    // phones: share of the screen width one column takes at the start
  phoneZoomOut: 0.6,   // phones: how far two fingers can zoom out, relative to the start zoom (never in)
  margin: 320,         // render margin around the viewport (world units)
  friction: 0.94,      // inertia decay per 16ms
  focusPan: 700,       // ms — canvas glides to the clicked tile
  focusGrow: 600,      // ms — tile grows into the hero's picture, the info sheet opens beside it
}

// tiles show every picture in its own format (image_width / image_height);
// these are only guesses for pictures whose format is unknown
const IMG_ASPECTS = [1.25, 1, 1.4, 0.75, 1.25, 1.33, 0.8]
const TXT_ASPECTS = [1, 1.25, 1.1]

// ---------------------------------------------------------------- helpers
const mod = (a, n) => ((a % n) + n) % n
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const hash = (str) => {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}
const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'

export function createCanvas({ viewport, world, empty, island, filters, isSaved, onLike, isMenuOpen }) {
  let EVENTS = []
  let byId = new Map()

  // ---------------------------------------------------------------- state
  let filtered = []        // chronological
  let layout = null
  let focus = null         // the hero while a tile is focused (see makeFocus)
  const cam = { x: 0, y: 0, z: 1 }

  const nodes = new Map()  // key -> element
  let entering = null      // { base, factor } → staggered entry animation on next render
  let booted = false
  let destroyed = false

  // ---------------------------------------------------------------- markup
  const tileHTML = (e) => mediaHTML(e, e.useImg, !e.ratio, true)

  // hero: picture and info sheet, half and half (geometry from makeFocus: f.sheetRight, f.mw, f.mh)
  function heroHTML(e) {
    const f = focus
    return sheetHTML(e, { side: f.sheetRight, mw: f.mw, mh: f.mh, S: Math.min(f.dw, f.dh), narrow: f.sheetRight || isPhone() }, isSaved(e.id))
  }

  // ---------------------------------------------------------------- layouts
  const colCount = (n, min = 1) => clamp(Math.round(Math.sqrt(n) * 1.1), min, CFG.maxCols)

  // Normal canvas: masonry in chronological order.
  function buildLayout(items) {
    const n = items.length
    if (!n) return null
    const C = colCount(n)
    const cols = Array.from({ length: C }, () => ({ cells: [], h: 0, offset: 0 }))
    for (const e of items) {
      let best = cols[0]
      for (const c of cols) if (c.h < best.h - 1) best = c
      const h = Math.round(CFG.tileW * (e.useImg ? e.imgAspect : e.txtAspect))
      best.cells.push({ e, y: best.h, h })
      best.h += h + CFG.gap
    }
    const r = rng(n * 7919 + C)
    for (const c of cols) c.offset = Math.round(r() * 90)
    return { C, cols, stride: CFG.tileW + CFG.gap, width: C * (CFG.tileW + CFG.gap) }
  }

  // The free space for an open concert, in screen px: below the top island down to
  // a small margin at the bottom (phones: between the two islands).
  // the notch / status bar (iPhone, installed app): the page runs under it (viewport-fit=cover)
  const safeProbe = document.createElement('div')
  safeProbe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none'
  document.body.appendChild(safeProbe)
  const safeTop = () => safeProbe.offsetHeight
  function heroBox() {
    if (isPhone()) {   // phones: everything is at the bottom → from the top edge down to the filter island
      return { top: safeTop() + 12, bottom: filters().getBoundingClientRect().top - 10 }
    }
    return { top: island().getBoundingClientRect().bottom + 14, bottom: innerHeight - 14 }
  }

  // Hero: one square, half picture, half info sheet. Portrait pictures (and text
  // cards) get the sheet on the right, landscape pictures below; the picture fills
  // its half (cropped a little, centred).
  // Desktop: it is always exactly three canvas columns wide, so the gaps to its
  // neighbours are the canvas gap on every side. To fill the screen anyway the camera
  // zooms instead: z makes the square as tall as the free space.
  // Phones: no zoom — the canvas keeps its size, the tiles stay as big as at the start.
  // The hero sits in its own column, as wide as the screen − 24 and as tall as the room
  // between the islands; the columns left and right of it move aside by half of what
  // it is wider than a tile each, so the gaps stay the canvas gap.
  // Its content is built at one size (dw × dh: two columns wide, as before and as on
  // Favorites) and scaled by s into the hero, so the sheet looks the same everywhere.
  // The sheet's sizes are in canvas units, so they look the same for every concert.
  function heroSize(e) {
    const W = CFG.tileW, G = CFG.gap, phone = isPhone()
    const ratio = e.img ? e.ratio || 1.1 : e.txtAspect || 1.25    // height / width
    const box = heroBox()
    const roomH = box.bottom - box.top, roomW = innerWidth - (phone ? 24 : 32)
    if (phone) {
      const z = startZoom(), dw = 2 * W + G
      const s = roomW / z / dw
      const dh = Math.round(roomH / z / s)
      return { n: 1, slot: W, w: dw * s, h: dh * s, dw, dh, s, mw: dw, mh: Math.round(dh / 2), side: false, z }
    }
    const n = 3
    const w = n * W + (n - 1) * G, h = w
    const z = Math.min(roomH, roomW) / w
    const side = ratio >= 1
    const mw = side ? Math.round(w / 2) : w, mh = side ? h : Math.round(h / 2)
    return { n, slot: w, w, h, dw: w, dh: h, s: 1, mw, mh, side, z }
  }

  // Focus: the clicked tile (column instance k, repeat r) grows into a hero n
  // columns wide, the canvas around it stays as it is. Only those n columns make
  // room: in the hero's own column everything below it moves down, in the other
  // columns the cells hug the hero from above and below.
  function makeFocus(e, k, r, { n, slot, w, h, dw, dh, s, mw, mh, side: sheetRight }) {
    const { cols, C, stride } = layout
    const G = CFG.gap
    const col = cols[mod(k, C)]
    const ci = col.cells.findIndex((c) => c.e === e)
    if (ci < 0) return null
    const cell = col.cells[ci]
    const y = col.offset + r * col.h + cell.y
    const side = []   // per column right of the hero's own: { up, down }
    for (let i = 1; i < n; i++) {
      const next = cols[mod(k + i, C)]
      let low = -Infinity, high = Infinity   // bottom of the last cell above, top of the first below
      if (next.h) {
        const rr = Math.floor((y - next.offset) / next.h)
        for (let j = rr - 1; j <= rr + 2; j++) {
          for (const c of next.cells) {
            const cy = next.offset + j * next.h + c.y
            if (cy + c.h / 2 < y) low = Math.max(low, cy + c.h)
            else high = Math.min(high, cy)
          }
        }
      }
      side.push({
        up: low > -Infinity ? low + G - y : 0,             // cells above move up by this
        down: high < Infinity ? y + h + G - high : 0,      // cells below move down by this
      })
    }
    const grow = h - cell.h                               // own column, below the hero
    return {
      e, k, r, n, y, w, h, dw, dh, s, grow, side, mw, mh, sheetRight,
      x: k * stride + (slot - w) / 2,                      // centred in its columns
      aside: n === 1 ? (w - slot) / 2 : 0,                 // phones: the other columns move aside by this
      // phones: the tiles above and below in its column are as wide as the hero (q × a tile)
      q: n === 1 ? w / slot : 0, gi: r * col.cells.length + ci, hc: cell.h,
      ext: Math.max(Math.abs(grow), ...side.flatMap((s) => [Math.abs(s.up), Math.abs(s.down)])),
    }
  }

  // phones: how far column instance k moves sideways while a hero is shown
  const asideOf = (k) => (focus && k !== focus.k ? Math.sign(k - focus.k) * focus.aside : 0)

  // phones: where a cell of the hero's own column sits while the hero is shown. Every
  // tile there is q times as big (as wide as the hero), the gaps stay the canvas gap:
  // the cells above move up, the ones below move down. gi = the cell's index in the
  // endless column (repeat × cells + index), y = where it sits without the hero.
  function stretchedY(gi, y) {
    const f = focus, G = CFG.gap
    if (gi < f.gi) {                           // above: n tiles and n gaps up to the hero
      const n = f.gi - gi
      return f.y - ((f.y - y - n * G) * f.q + n * G)
    }
    const m = gi - f.gi                        // below: m gaps and m − 1 tiles from the hero down
    return f.y + f.h + (y - f.y - f.hc - m * G) * f.q + m * G
  }

  // how far a cell at world y (column instance k) moves while a hero is shown
  function shiftOf(k, y, h) {
    const f = focus
    if (!f) return 0
    if (k === f.k) return y > f.y ? f.grow : 0
    const s = f.side[k - f.k - 1]
    if (!s) return 0
    return y + h / 2 < f.y ? -s.up : s.down
  }

  // ---------------------------------------------------------------- render
  function clearNodes() {
    for (const el of nodes.values()) { if (el._back) unobserveBack(el._back); el.remove() }
    nodes.clear()
  }

  // Move the current tiles to a throw-away layer that fades out.
  function ghost(except) {
    if (except) except.style.visibility = 'hidden'
    if (!nodes.size) return
    const g = document.createElement('div')
    g.className = 'world world--ghost'
    g.style.transform = world.style.transform
    for (const el of nodes.values()) { if (el._back) unobserveBack(el._back); g.appendChild(el) }
    nodes.clear()
    viewport.insertBefore(g, world)
    requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add('is-gone')))
    setTimeout(() => g.remove(), 500)
  }

  // the canvas sits on whole device pixels — half pixels make text and pictures blurry
  const snap = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio
  function applyCamera() {
    world.style.transform = `translate3d(${snap(-cam.x * cam.z)}px, ${snap(-cam.y * cam.z)}px, 0) scale(${cam.z})`
  }

  // (re)fill a tile — as a normal tile or as the hero
  function setContent(el, e, hero) {
    el.className = 'tile' + (hero ? ' is-focus' : '') + (e.status ? ' is-' + String(e.status).replace(/\s+/g, '-') : '')
    if (el === spot && !hero) el.classList.add('is-spot')
    if (el._back) unobserveBack(el._back)
    el.innerHTML = hero ? heroHTML(e) : tileHTML(e)
    // phones: the hero's content is built at its own size and scaled into the tile (heroSize)
    if (hero && focus.s !== 1) {
      const box = el.firstElementChild.style
      box.width = `${focus.dw}px`
      box.height = `${focus.dh}px`
      box.transform = `scale(${focus.s})`
      box.transformOrigin = '0 0'
    }
    el._hero = hero
    el._back = hero ? el.querySelector('.back') : null
    if (el._back) observeBack(el._back)
    const img = el.querySelector(hero ? '.hero-media img' : 'img')
    if (!img) return
    const loaded = () => {
      el.classList.add('is-loaded')
      // format was unknown → remember it for the next layout
      if (!e.ratio && img.naturalWidth) e.ratio = e.imgAspect = img.naturalHeight / img.naturalWidth
      if (hero) upgradeHero(el, e, img)
    }
    if (img.complete && img.naturalWidth) loaded()
    else {
      img.onload = loaded
      img.onerror = () => {
        if (img.dataset.upgraded) return   // the sharper variant failed: keep the low one
        e.img = null; e.useImg = false; setContent(el, e, hero)
      }
    }
  }

  // The opened concert: the smallest variant is on screen (cached from the tile), the
  // sharper one (posterHero) is fetched and decoded meanwhile, then swapped in.
  function upgradeHero(el, e, img) {
    if (!e.heroImg || img.dataset.upgraded) return
    preloadImage(e.heroImg).then(() => {
      if (!el._hero || !img.isConnected || el.querySelector('.hero-media img') !== img) return
      img.dataset.upgraded = '1'
      img.onerror = () => { img.src = e.img }   // keep the low-res one instead of a broken picture
      img.src = e.heroImg
    }).catch(() => {})
  }

  function render() {
    applyCamera()
    if (!layout) return clearNodes()

    const vw = innerWidth / cam.z, vh = innerHeight / cam.z
    const m = CFG.margin
    const x0 = cam.x - m, x1 = cam.x + vw + m
    const y0 = cam.y - m, y1 = cam.y + vh + m
    const { stride, cols, C } = layout
    const k0 = Math.floor(x0 / stride) - 1, k1 = Math.floor(x1 / stride)
    const live = new Set()
    let frag = null
    const cx = cam.x + vw / 2, cy = cam.y + vh / 2
    const f = focus

    for (let k = k0; k <= k1; k++) {
      const col = cols[mod(k, C)]
      const P = col.h
      if (!P) continue
      const base = col.offset
      const ext = f && k >= f.k && k < f.k + f.n ? f.ext : 0   // cells shifted into view
      const r0 = Math.floor((y0 - ext - base) / P) - 1
      const r1 = Math.floor((y1 + ext - base) / P)
      for (let r = r0; r <= r1; r++) {
        const oy = base + r * P
        for (let ci = 0; ci < col.cells.length; ci++) {
          const cell = col.cells[ci]
          const hero = !!f && k === f.k && r === f.r && cell.e === f.e
          const wide = !hero && !!f?.q && k === f.k          // phones: a tile above / below the hero
          const x = hero || wide ? f.x : k * stride + asideOf(k)
          const y = wide ? stretchedY(r * col.cells.length + ci, oy + cell.y) : oy + cell.y + shiftOf(k, oy + cell.y, cell.h)
          const w = hero || wide ? f.w : CFG.tileW
          const h = hero ? f.h : wide ? cell.h * f.q : cell.h
          if (y + h < y0 || y > y1 || x + w < x0) continue
          const key = `${k}|${r}|${cell.e.id}`
          live.add(key)

          let el = nodes.get(key)
          const isNew = !el
          if (isNew) {
            el = document.createElement('article')
            el.dataset.id = cell.e.id
            el.dataset.key = key
            nodes.set(key, el);
            (frag ||= document.createDocumentFragment()).appendChild(el)
          }
          if (el._hero !== hero) setContent(el, cell.e, hero)
          const geo = `${x},${y},${w},${h}`
          if (el._geo !== geo) {
            el._geo = geo
            el.style.width = `${w}px`
            el.style.height = `${h}px`
            el.style.transform = `translate(${x}px,${y}px)`   // 2D: drawn crisp as part of the canvas
          }
          if (isNew && entering && !hero) {
            const dist = Math.hypot(x + w / 2 - cx, y + h / 2 - cy) * cam.z
            const delay = Math.round(entering.base + dist * entering.factor)
            el.classList.add('is-entering')
            el.style.setProperty('--d', `${delay}ms`)
            setTimeout(() => el.classList.remove('is-entering'), 650 + delay)
          }
        }
      }
    }
    if (frag) world.appendChild(frag)
    for (const [key, el] of nodes) {
      if (!live.has(key)) { if (el._back) unobserveBack(el._back); el.remove(); nodes.delete(key) }
    }
    spotlight()
  }

  // Touch screens have no hover: instead the tile closest to the middle of the
  // screen shows its title (same look as hover). The current one stays until
  // another is clearly closer, so crossing the gaps between tiles doesn't flicker.
  const touchOnly = matchMedia('(hover: none)')
  let spot = null
  function spotlight() {
    let next = null
    if (touchOnly.matches && !transitioning) {   // also while a concert is open (phones never close it): the hero itself is skipped
      const wx = cam.x + innerWidth / 2 / cam.z
      const wy = cam.y + focusCenterY() / cam.z            // a bit below the top chrome
      const dist = (el) => {                                   // screen px from the middle to the tile's edge (0 = inside)
        const [x, y, w, h] = el._geo.split(',').map(Number)
        return Math.hypot(Math.max(x - wx, 0, wx - x - w), Math.max(y - wy, 0, wy - y - h)) * cam.z
      }
      let best = Infinity
      for (const el of nodes.values()) {
        if (el._hero || !el._geo) continue
        const d = dist(el) - (el === spot ? 16 : 0)
        if (d < best) { best = d; next = el }
      }
      if (best > 60) next = null                               // nothing near the middle
    }
    if (next === spot) return
    if (spot) spot.classList.remove('is-spot')
    if (next) next.classList.add('is-spot')
    spot = next
  }
  const onTouchChange = () => render()
  touchOnly.addEventListener('change', onTouchChange)

  // ---------------------------------------------------------------- modes
  // new events (the filters in Vue changed): the canvas builds up again
  function applyEvents({ animate = true, toHome = false } = {}) {
    filtered = EVENTS
    // every date shows its picture, recurring series too (useImg only turns false
    // when a picture fails to load, see setContent)
    for (const e of filtered) e.useImg = !!e.img
    empty.hidden = filtered.length > 0
    focus = null
    // an open concert (or its glide) closes with the new list: the canvas goes back to
    // its own zoom, around the screen's middle — otherwise it would keep the concert's
    // zoom (phones: the tiles stayed smaller after a detail page)
    camTween = null
    tween = null
    transitioning = false
    world.classList.remove('is-leaving')
    if (Math.abs(cam.z - startZoom()) > 1e-3) setZoom(startZoom(), innerWidth / 2, innerHeight / 2)
    if (animate) ghost()
    else clearNodes()
    layout = buildLayout(filtered)
    if (toHome) home()
    entering = animate ? { base: 120, factor: 0.35 } : null
    render()
    entering = null
  }

  // Step 1: the whole canvas glides (pan + zoom) until the clicked tile sits in
  // the centre; everything else fades out on the way.
  function focusOn(e, tileEl) {
    if (transitioning || !tileEl) return
    vel.x = vel.y = 0
    tween = null
    // fetched during the glide, so it is already cached when the hero paints
    if (e.useImg && e.heroImg) preloadImage(e.heroImg).catch(() => {})
    const size = heroSize(e)
    const zf = size.z
    const [k, r] = tileEl.dataset.key.split('|').map(Number)
    const f = makeFocus(e, k, r, size)
    if (!f) return

    const rect = tileEl.querySelector('.media').getBoundingClientRect()
    const sx0 = rect.left + rect.width / 2, sy0 = rect.top + rect.height / 2
    camTween = {
      t0: performance.now(), dur: CFG.focusPan,
      z0: cam.z, z1: zf,
      wx: cam.x + sx0 / cam.z, wy: cam.y + sy0 / cam.z,     // world point that travels to the centre
      sx0, sy0, sx1: innerWidth / 2, sy1: focusCenterY(),
      done: () => swapToFocus(f, tileEl),
    }
    transitioning = true
    tileEl.classList.add('is-target')
    world.classList.add('is-leaving')
    requestFrame()
  }

  const focusCenterY = () => { const b = heroBox(); return (b.top + b.bottom) / 2 }   // the middle of the free space

  // Step 2: the centred tile grows into the hero, the canvas builds up again
  // from the inside out — with the same neighbours as before.
  function swapToFocus(f, tileEl) {
    const from = tileEl.querySelector('.media').getBoundingClientRect()
    focus = f
    world.classList.remove('is-leaving')
    clearNodes()

    cam.x = f.x + f.w / 2 - innerWidth / cam.z / 2
    cam.y = f.y + f.h / 2 - focusCenterY() / cam.z
    entering = { base: 60, factor: 0.55 }
    render()
    entering = null
    transitioning = false

    const heroEl = nodes.get(tileEl.dataset.key)
    if (heroEl) {
      // the picture: from where the tile was to its half of the hero. Its half crops
      // the picture (cover), so it is scaled evenly — the whole picture as it fills
      // the half maps onto the tile — nothing gets stretched on the way.
      // (in the hero box' own units: on phones it is scaled by f.s)
      const fx = (cam.x + from.left / cam.z - f.x) / f.s, fy = (cam.y + from.top / cam.z - f.y) / f.s
      const fw = from.width / cam.z / f.s, fh = from.height / cam.z / f.s
      const r = fh / fw                                        // the picture's format
      const iw = r > f.mh / f.mw ? f.mw : f.mh / r             // full picture, as drawn in the half
      const k = fw / iw
      const tx = fx + (fw - f.mw * k) / 2, ty = fy + (fh - f.mh * k) / 2
      heroEl.querySelector('.hero-media').animate([
        { transform: `translate(${tx}px,${ty}px) scale(${k})` },
        { transform: 'none' },
      ], { duration: CFG.focusGrow, easing: EASE })
      // once the picture has grown (its ease-out has settled by 80 %, nothing moves
      // any more), the info sheet quickly fades in — no sliding — and the shadow
      // with it: one after the other, never both at once
      heroEl.querySelector('.back').animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: CFG.focusGrow * 0.3, delay: CFG.focusGrow * 0.8, easing: 'ease-out', fill: 'backwards' })
      const hero = heroEl.querySelector('.hero')
      hero.classList.add('is-growing')               // no shadow (no visible square) yet
      setTimeout(() => hero.classList.remove('is-growing'), CFG.focusGrow * 0.8)
    }
  }

  // back to the full canvas, right where you are (same coordinates → same neighbours)
  function unfocus() {
    if (!focus) return
    // where the view settles: phones → the clicked column in the middle; desktop → the hero's middle
    const fcx = isPhone() ? focus.k * layout.stride + CFG.tileW / 2 : focus.x + focus.w / 2
    focus = null
    ghost()
    entering = { base: 120, factor: 0.35 }
    render()
    entering = null
    // the hero is shown at its own zoom — glide back to the normal one. The zoom's
    // fixed point is picked so that fcx ends up in the middle of the screen.
    const z0 = cam.z, z1 = startZoom()
    if (Math.abs(z0 - z1) > 1e-3) {
      const ax = (fcx - innerWidth / 2 / z1 - cam.x) / (1 / z0 - 1 / z1)
      zoomTo(z1, ax, innerHeight / 2)
    }
  }

  function onTileClick(tile) {
    const e = byId.get(tile.dataset.id)
    if (!e) return
    if (!tile.classList.contains('is-focus')) focusOn(e, tile)
  }

  // ---------------------------------------------------------------- camera motion
  const vel = { x: 0, y: 0 }   // screen px / ms
  let tween = null             // zoom tween
  let camTween = null          // focus glide
  let transitioning = false
  let raf = 0, lastT = 0

  function requestFrame() { if (!raf && !destroyed) raf = requestAnimationFrame(frame) }

  function frame(t) {
    raf = 0
    const dt = lastT ? Math.min(48, t - lastT) : 16
    lastT = t
    let moving = false

    if (!drag && (Math.abs(vel.x) > 0.005 || Math.abs(vel.y) > 0.005)) {
      cam.x -= (vel.x * dt) / cam.z
      cam.y -= (vel.y * dt) / cam.z
      const f = Math.pow(CFG.friction, dt / 16)
      vel.x *= f; vel.y *= f
      moving = true
    }
    if (camTween) {
      const c = camTween
      const p = Math.min(1, (t - c.t0) / c.dur)
      const k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2   // easeInOutCubic
      cam.z = c.z0 + (c.z1 - c.z0) * k
      cam.x = c.wx - (c.sx0 + (c.sx1 - c.sx0) * k) / cam.z
      cam.y = c.wy - (c.sy0 + (c.sy1 - c.sy0) * k) / cam.z
      if (p >= 1) { camTween = null; render(); c.done(); return }
      moving = true
    }
    if (tween) {
      const p = Math.min(1, (t - tween.t0) / tween.dur)
      const e = 1 - Math.pow(1 - p, 3)
      setZoom(tween.from + (tween.to - tween.from) * e, tween.ax, tween.ay)
      if (p >= 1) tween = null; else moving = true
    }
    render()
    if (moving) requestFrame(); else lastT = 0
  }

  // Zoom levels:
  //   fitZoom   = the overview (smallest zoom)
  //   (an open concert brings its own zoom, see heroSize)
  //   startZoom = where you land. Desktop: the overview. Phones: one column fills
  //               about 60 % of the width and the neighbours peek in at the
  //               sides, so the posts are big enough to read.
  // There is no zooming by hand (ctrl + wheel, trackpad, keys): the canvas stays at
  // startZoom; only an open concert brings its own zoom. Phones only: two fingers can
  // zoom out a little for an overview (down to phoneZoomOut, never in past the start);
  // opening a concert, a new filter or turning the phone goes back to startZoom.
  const isPhone = () => innerWidth < 760
  const fitZoom = () => (isPhone() ? 0.72 : 1)
  const startZoom = () => (isPhone()
    ? clamp(innerWidth * CFG.phoneColumn / CFG.tileW, fitZoom(), 1.25)
    : fitZoom())
  const clampZoom = (z) => clamp(z, fitZoom(), startZoom() * CFG.maxZoomIn)

  function setZoom(z, sx, sy) {
    z = clampZoom(z)
    const wx = cam.x + sx / cam.z, wy = cam.y + sy / cam.z
    cam.z = z
    cam.x = wx - sx / z
    cam.y = wy - sy / z
  }

  function zoomTo(z, sx = innerWidth / 2, sy = innerHeight / 2) {
    tween = { from: cam.z, to: clampZoom(z), ax: sx, ay: sy, t0: performance.now(), dur: 280 }
    requestFrame()
  }

  function home() {
    vel.x = vel.y = 0
    cam.z = startZoom()
    const vw = innerWidth / cam.z
    const visibleCols = layout ? Math.min(layout.C, Math.floor(vw / layout.stride)) : 0
    cam.x = layout ? -(vw - visibleCols * layout.stride + CFG.gap) / 2 : 0
    cam.y = -(isPhone() ? safeTop() + 12 : 130) / cam.z   // phones: nothing on top, the islands are at the bottom
  }

  // ---------------------------------------------------------------- input: pointer
  let drag = null              // { id, x, y, sx, sy, moved, samples, tile }
  const pointers = new Map()
  let pinch = null

  function onPointerDown(ev) {
    if (ev.button !== 0 || transitioning) return
    if (ev.target.closest('a, button')) return   // links and the like button on the info sheet work natively
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })
    try { viewport.setPointerCapture(ev.pointerId) } catch (_) { /* synthetic pointer */ }
    vel.x = vel.y = 0
    tween = null
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()]
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }
      if (drag) drag.moved = true
      return
    }
    drag = {
      id: ev.pointerId, x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY,
      moved: false, samples: [{ x: ev.clientX, y: ev.clientY, t: ev.timeStamp }],
      tile: ev.target.closest('.tile'),
    }
  }

  function onPointerMove(ev) {
    if (!pointers.has(ev.pointerId)) return
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY })

    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2
      if (isPhone() && pinch.d > 0) {
        // phones: zoom out (back in up to the start zoom) around the fingers; the world
        // point under them stays under them while they move
        const z0 = cam.z, z1 = clamp(z0 * d / pinch.d, startZoom() * CFG.phoneZoomOut, startZoom())
        const wx = cam.x + pinch.mx / z0, wy = cam.y + pinch.my / z0
        cam.z = z1
        cam.x = wx - mx / z1
        cam.y = wy - my / z1
      } else {
        cam.x -= (mx - pinch.mx) / cam.z    // elsewhere two fingers only pan, they don't zoom
        cam.y -= (my - pinch.my) / cam.z
      }
      pinch = { d, mx, my }
      requestFrame()
      return
    }
    if (!drag || drag.id !== ev.pointerId) return
    const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y
    drag.x = ev.clientX; drag.y = ev.clientY
    if (!drag.moved && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) > 5) {
      drag.moved = true
      viewport.classList.add('is-dragging')
    }
    if (!drag.moved) return
    cam.x -= dx / cam.z
    cam.y -= dy / cam.z
    drag.samples.push({ x: ev.clientX, y: ev.clientY, t: ev.timeStamp })
    if (drag.samples.length > 6) drag.samples.shift()
    requestFrame()
  }

  function endPointer(ev) {
    if (!pointers.has(ev.pointerId)) return
    pointers.delete(ev.pointerId)
    if (pointers.size < 2) pinch = null
    if (!drag || drag.id !== ev.pointerId) {
      if (pointers.size === 0) drag = null
      return
    }
    const d = drag
    drag = null
    viewport.classList.remove('is-dragging')
    if (!d.moved) {
      if (d.tile && ev.type === 'pointerup') onTileClick(d.tile)
      return
    }
    // inertia from the last ~80ms of movement
    const last = d.samples[d.samples.length - 1]
    const first = d.samples.find((s) => last.t - s.t < 80) || d.samples[0]
    const dt = last.t - first.t
    if (dt > 0 && ev.timeStamp - last.t < 60) {
      vel.x = clamp((last.x - first.x) / dt, -4, 4)
      vel.y = clamp((last.y - first.y) / dt, -4, 4)
      requestFrame()
    }
  }

  // ---------------------------------------------------------------- input: wheel / trackpad
  function onWheel(ev) {
    ev.preventDefault()
    if (transitioning) return
    tween = null
    vel.x = vel.y = 0
    const scale = ev.deltaMode === 1 ? 16 : ev.deltaMode === 2 ? innerHeight : 1
    if (ev.ctrlKey || ev.metaKey) return       // pinch on a trackpad / ctrl + wheel: no zoom (and no page zoom)
    cam.x += (ev.deltaX * scale) / cam.z
    cam.y += (ev.deltaY * scale) / cam.z
    requestFrame()
  }

  // Safari pinch (trackpad, iPhone): swallowed, so neither the canvas nor the page zooms
  const onGestureStart = (ev) => ev.preventDefault()
  const onGestureChange = (ev) => ev.preventDefault()

  // ---------------------------------------------------------------- keys, resize
  function onKeyDown(ev) {
    const typing = !!ev.target.matches?.('input, select, textarea')
    if (ev.key === 'Escape') {
      if (isMenuOpen?.()) return                 // the open filter menu closes first (FilterSelect)
      if (typing) return ev.target.blur()
      return unfocus()
    }
    if (typing) return
    if (ev.key.startsWith('Arrow')) {
      const s = 1.2
      if (ev.key === 'ArrowLeft') vel.x = s
      if (ev.key === 'ArrowRight') vel.x = -s
      if (ev.key === 'ArrowUp') vel.y = s
      if (ev.key === 'ArrowDown') vel.y = -s
      requestFrame()
    }
  }

  let resizeRaf = 0
  function onResize() {
    cancelAnimationFrame(resizeRaf)
    resizeRaf = requestAnimationFrame(() => {
      if (!focus && !transitioning) setZoom(startZoom(), innerWidth / 2, innerHeight / 2)
      render()
    })
  }

  // heart on the info side: save the concert (EventCanvas → user_favorited_events)
  function onClick(ev) {
    const btn = ev.target.closest('[data-like]')
    if (!btn) return
    onLike(btn.dataset.like)
  }

  // #c=<id>: open that concert on the canvas
  function openById(id) {
    const e = byId.get(id)
    if (!e || !layout) return
    const { cols, C, stride } = layout
    for (let k = 0; k < C; k++) {
      const cell = cols[k].cells.find((c) => c.e === e)
      if (!cell) continue
      cam.x = k * stride + CFG.tileW / 2 - innerWidth / cam.z / 2
      cam.y = cols[k].offset + cell.y + cell.h / 2 - innerHeight / cam.z / 2
      render()
      const el = nodes.get(`${k}|0|${id}`)
      if (el) focusOn(e, el)
      return
    }
  }

  viewport.addEventListener('pointerdown', onPointerDown)
  viewport.addEventListener('pointermove', onPointerMove)
  viewport.addEventListener('pointerup', endPointer)
  viewport.addEventListener('pointercancel', endPointer)
  viewport.addEventListener('wheel', onWheel, { passive: false })
  viewport.addEventListener('gesturestart', onGestureStart)
  viewport.addEventListener('gesturechange', onGestureChange)
  viewport.addEventListener('click', onClick)
  addEventListener('keydown', onKeyDown)
  addEventListener('resize', onResize)

  // ---------------------------------------------------------------- API
  return {
    // the (filtered, chronological) events; the first call builds the canvas from
    // the inside out, later ones fade the old canvas out and build the new one.
    // home: the logo was clicked in the same moment → back to the start position too
    setEvents(list, { home: toHome = false } = {}) {
      EVENTS = list.map((e, i) => {
        const h = hash(e.id)
        return {
          ...e,
          idx: i,
          h,
          imgAspect: e.ratio || IMG_ASPECTS[h % IMG_ASPECTS.length],
          txtAspect: TXT_ASPECTS[h % TXT_ASPECTS.length],
          useImg: !!e.img,
        }
      })
      byId = new Map(EVENTS.map((e) => [e.id, e]))
      if (!booted) {
        if (!EVENTS.length) { empty.hidden = true; return }   // still loading: nothing yet
        booted = true
        applyEvents({ animate: false })
        home()
        clearNodes()
        entering = { base: 0, factor: 0.35 }
        render()
        entering = null
        const deep = /^#c=(\w+)$/.exec(location.hash)
        if (deep) {
          history.replaceState(history.state, '', location.pathname + location.search)
          setTimeout(() => openById(deep[1]), 500)
        }
        return
      }
      applyEvents({ toHome })
    },

    // the logo: an open concert closes; otherwise the canvas builds up again at the start
    goHome() {
      if (!booted) return
      if (focus) return unfocus()
      ghost()
      home()
      entering = { base: 120, factor: 0.35 }
      render()
      entering = null
    },

    // the favorites changed (saved, removed, or a failed save reverted)
    setSaved() {
      for (const btn of world.querySelectorAll('[data-like]')) {
        const on = isSaved(btn.dataset.like)
        const was = btn.classList.contains('is-saved')
        if (on === was) continue
        setLikeState(btn, on)
        btn.classList.remove('is-pop')
        if (on) { void btn.offsetWidth; btn.classList.add('is-pop') }
      }
    },

    destroy() {
      destroyed = true
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeRaf)
      clearNodes()
      safeProbe.remove()
      touchOnly.removeEventListener('change', onTouchChange)
      removeEventListener('keydown', onKeyDown)
      removeEventListener('resize', onResize)
    },
  }
}
