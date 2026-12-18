// Registers the service worker (public/sw.js) that makes uftakt installable as an
// app — on phones and tablets only: Chrome offers to install (the banner on Android,
// the icon in the address bar on computers) only with a service worker, so computers
// get none and no offer (the browser's own menu can still install it). Only in the
// built site: in development it would keep old files around.
export default defineNuxtPlugin(() => {
  if (import.meta.dev || !('serviceWorker' in navigator)) return
  const mobile = matchMedia('(hover: none) and (pointer: coarse)').matches

  if (!mobile) {
    // no offer on computers (and one registered earlier is removed)
    addEventListener('beforeinstallprompt', ev => ev.preventDefault())
    navigator.serviceWorker.getRegistrations().then(regs => regs.forEach(r => r.unregister())).catch(() => {})
    return
  }

  const register = () => navigator.serviceWorker.register('/sw.js').catch(() => { /* not installable, the site works as before */ })
  // after the page has loaded (often it already has by the time this runs)
  if (document.readyState === 'complete') register()
  else addEventListener('load', register, { once: true })
})
