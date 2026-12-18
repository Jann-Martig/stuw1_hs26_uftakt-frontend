<script setup>
// Login / register / confirm: a card on a quiet canvas of grey tiles (pages.css, .auth).
// Every tile hides a concert poster that fades in on hover (touch: one at a time on
// its own). A click on the tiles goes back to the canvas. The Sign In / Sign Up tabs
// switch between /login and /register; the active pill slides over.
const route = useRoute()

useHead({ bodyAttrs: { class: 'page', 'data-page': 'auth' } })

const go = to => navigateTo(to)
const mode = computed(() => (route.path.startsWith('/register') ? 'register' : 'login'))
// no tabs on the confirmation pages (authTabs: false) and on the error page (app/error.vue)
const error = useError()
const tabs = computed(() => route.meta.authTabs !== false && !error.value)

const root = ref(null)
const card = ref(null)
const bg = ref(null)

// posters for the hover reveal: small local copies in public/login-posters (no
// Supabase call here: the login page should not use up the database's reads),
// shuffled once (seeded), so the tiles stay put between visits
const POSTER_FILES = [
  '01.webp', '02.webp', '03.webp', '04.webp', '05.jpg', '06.webp', '07.webp', '08.webp',
  '09.webp', '10.webp', '11.webp', '12.webp', '13.webp', '14.jpg', '15.webp', '16.webp',
  '17.webp', '18.webp', '19.webp', '20.webp', '21.webp', '22.webp', '23.webp', '24.webp',
]
const posters = (() => {
  const list = POSTER_FILES.map(f => `/login-posters/${f}`)
  let s = 7331
  for (let i = list.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647
    const j = s % (i + 1);
    [list[i], list[j]] = [list[j], list[i]]
  }
  return list
})()

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

// Grey tiles around the card, like a quiet canvas: columns of the mockup's width
// to the left and right of the card, two tiles side by side above and below it.
// Seeded, so the tiles stay put between visits.
function layoutAuthBg() {
  const rootEl = root.value, cardEl = card.value
  if (!rootEl || !cardEl || !bg.value) return
  const W = 215, G = 20
  const w = rootEl.clientWidth, h = rootEl.clientHeight
  const x0 = cardEl.offsetLeft, y0 = cardEl.offsetTop
  const x1 = x0 + cardEl.offsetWidth, y1 = y0 + cardEl.offsetHeight
  let seed = 20261204
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const SHADES = ['var(--auth-tile-2)', 'var(--auth-tile-3)', 'var(--auth-tile-4)', 'var(--auth-tile-5)']
  const tiles = []
  const add = (x, y, tw, th) => {
    const c = rnd() < 0.7 ? '' : `;background:${SHADES[Math.floor(rnd() * SHADES.length)]}`
    const img = posters.length ? posters[tiles.length % posters.length] : ''
    tiles.push(`<i style="left:${x}px;top:${y}px;width:${tw}px;height:${th}px${c}"${img ? ` data-img="${esc(img)}"` : ''}><b></b></i>`)
  }
  // Phones: the card fills the width, so the big tiles would leave just two
  // above and two below. Instead: four narrow columns over the card's width
  // (and as many as fit beside it), small tiles stacked away from the card.
  if (w < 760) {
    const g = 10, n = 4
    const cw = (x1 - x0 - (n - 1) * g) / n
    const smallH = () => Math.round(56 + rnd() * 64)
    const iMin = -Math.ceil(x0 / (cw + g)), iMax = n - 1 + Math.ceil((w - x1) / (cw + g))
    for (let i = iMin; i <= iMax; i++) {
      const x = Math.round(x0 + i * (cw + g))
      for (let y = y0 - g; y > 0;) { const th = smallH(); add(x, y - th, Math.round(cw), th); y -= th + g }
      for (let y = y1 + g; y < h;) { const th = smallH(); add(x, y, Math.round(cw), th); y += th + g }
      if (i < 0 || i >= n) {    // columns beside the card: fill them down its side too
        for (let y = y0 - g; y < y1 + g;) { const th = smallH(); add(x, y, Math.round(cw), Math.min(th, y1 + g - y)); y += th + g }
      }
    }
    bg.value.innerHTML = tiles.join('')
    return
  }
  const tileH = () => Math.round(130 + rnd() * 120)
  const column = (x) => {
    for (let y = -Math.round(rnd() * 160); y < h;) { const th = tileH(); add(x, y, W, th); y += th + G }
  }
  for (let x = x0 - G - W; x + W > 0; x -= W + G) column(x)
  for (let x = x1 + G; x < w; x += W + G) column(x)
  // above: narrow + wide, below: wide + narrow (as in the mockup)
  const wide = Math.max(0, x1 - x0 - W - G)
  for (const [x, tw] of [[x0, W], [x0 + W + G, wide]]) {
    for (let y = y0 - G; y > 0;) { const th = tileH(); add(x, y - th, tw, th); y -= th + G }
  }
  for (const [x, tw] of [[x0, wide], [x0 + wide + G, W]]) {
    for (let y = y1 + G; y < h;) { const th = tileH(); add(x, y, tw, th); y += th + G }
  }
  bg.value.innerHTML = tiles.join('')
}

// hover: the poster under a tile is only loaded the first time the pointer comes by
function onBgOver(ev) {
  const tile = ev.target.closest('i[data-img]')
  const b = tile && tile.firstElementChild
  if (b && !b.style.backgroundImage) b.style.backgroundImage = `url("${tile.dataset.img}")`
}

// Touch screens have no hover: there the posters light up on their own, one tile
// at a time, every second or so — only tiles that are actually on screen.
let flashTimer = 0
let touch = null
function tick() {
  flashTimer = setTimeout(tick, 900 + Math.random() * 900)
  if (document.hidden || !bg.value) return
  const W = innerWidth, H = innerHeight
  const pool = [...bg.value.querySelectorAll('i[data-img]:not(.is-flash)')].filter((t) => {
    const r = t.getBoundingClientRect()
    return r.right > 0 && r.left < W && r.bottom > 0 && r.top < H && r.width > 40 && r.height > 40
  })
  const tile = pool[Math.floor(Math.random() * pool.length)]
  if (!tile) return
  const b = tile.firstElementChild
  const show = () => {
    b.style.backgroundImage = `url("${tile.dataset.img}")`
    tile.classList.add('is-flash')
    setTimeout(() => tile.classList.toggle('is-flash', false), 2200 + Math.random() * 800)
  }
  if (b.style.backgroundImage) show()
  else { const im = new Image(); im.onload = show; im.src = tile.dataset.img }   // only shows once it's there
}
function syncFlash() { clearTimeout(flashTimer); flashTimer = 0; if (touch?.matches) tick() }

// background: rebuilt whenever the window or the card changes size
let ro = null
let bgFrame = 0
const relayout = () => { cancelAnimationFrame(bgFrame); bgFrame = requestAnimationFrame(layoutAuthBg) }

onMounted(() => {
  ro = new ResizeObserver(relayout)
  ro.observe(root.value)
  ro.observe(card.value)
  layoutAuthBg()
  touch = matchMedia('(hover: none)')
  touch.addEventListener('change', syncFlash)
  syncFlash()
})
// leaving Sign in / Sign up (the layout stays while switching between them): the typed
// password is forgotten, the email stays for next time (composables/useAuthForm)
const { password: typedPassword } = useAuthForm()
onBeforeUnmount(() => {
  typedPassword.value = ''
  ro?.disconnect()
  cancelAnimationFrame(bgFrame)
  clearTimeout(flashTimer)
  touch?.removeEventListener('change', syncFlash)
})
</script>

<template>
  <div ref="root" class="auth" :data-mode="mode">
    <!-- no logo or close button in the design: a click on the tiles goes back to the canvas -->
    <div ref="bg" class="auth-bg" aria-hidden="true" @click="go('/')" @pointerover="onBgOver" />

    <main ref="card" class="auth-card">
      <section>
        <div v-if="tabs" class="auth-tabs" role="tablist" aria-label="Sign in or sign up">
          <button
            type="button"
            role="tab"
            :class="{ 'is-active': mode === 'login' }"
            :aria-selected="mode === 'login'"
            @click="go('/login')"
          >Sign In</button>
          <button
            type="button"
            role="tab"
            :class="{ 'is-active': mode === 'register' }"
            :aria-selected="mode === 'register'"
            @click="go('/register')"
          >Sign Up</button>
        </div>
        <slot />
      </section>
    </main>
  </div>
</template>
