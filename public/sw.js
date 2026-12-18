// uftakt service worker — makes the site installable as an app (Chrome's install
// prompt needs a service worker that handles requests) and lets an installed app
// open without a connection: the page itself comes from the network first, the last
// copy is kept for when there is none. The app's files (/_nuxt/, named by their
// content, so they never change) come from the cache once loaded. Everything else —
// the concerts from Supabase, the posters — goes straight to the network as before.
// Registered in production only (plugins/sw.client.js).
const SHELL = 'uftakt-shell-v1'
const FILES = 'uftakt-files-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key !== SHELL && key !== FILES) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return

  // a page: the network first, the last copy when offline (every route is the same
  // app page, so one copy serves them all)
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const res = await fetch(req)
        if (res.ok) (await caches.open(SHELL)).put('/', res.clone())
        return res
      } catch {
        return (await caches.match('/')) || Response.error()
      }
    })())
    return
  }

  // the app's own files: from the cache once loaded
  if (url.pathname.startsWith('/_nuxt/')) {
    event.respondWith((async () => {
      const hit = await caches.match(req)
      if (hit) return hit
      const res = await fetch(req)
      if (res.ok) (await caches.open(FILES)).put(req, res.clone())
      return res
    })())
  }
})
