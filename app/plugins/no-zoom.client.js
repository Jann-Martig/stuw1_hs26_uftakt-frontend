// No zooming anywhere (the canvas has no zoom; Safari's own page zoom would stay on
// after leaving the canvas, and Favorites/Settings then looked too wide and cut off).
// iOS ignores user-scalable=no: its pinch is a "gesture" event, blocked here on the
// whole page — the canvas' own listeners only cover the tiles, not the island on top.
export default defineNuxtPlugin(() => {
  const block = ev => ev.preventDefault()
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
    document.addEventListener(type, block, { passive: false })
  }
})
