const MAX_CONCURRENT = 3

let inflight = 0
const queue: Array<() => void> = []

function pump() {
  while (inflight < MAX_CONCURRENT && queue.length) queue.shift()!()
}

/**
 * Downloads AND decodes an image into the HTTP cache.
 * Resolves once it is safe to swap to it without a visible decode pause.
 */
export function preloadImage(url: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const run = () => {
      inflight += 1
      const img = new Image()
      let settled = false

      const settle = (error?: Error) => {
        if (settled) return
        settled = true
        inflight -= 1
        pump()
        error ? reject(error) : resolve()
      }

      img.onload = () => {
        const decoded = img.decode?.()
        // decode() rejection still means the browser can paint it – don't strand the queue
        if (decoded) decoded.then(() => settle(), () => settle())
        else settle()
      }
      img.onerror = () => settle(new Error(`poster preload failed: ${url}`))
      img.src = url
    }

    queue.push(run)
    pump()
  })
}

/** Resolves in the next idle slot (or shortly after), so upgrades never fight a scroll. */
export function whenIdle(timeoutMs = 300): Promise<void> {
  return new Promise<void>((resolve) => {
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      window.requestIdleCallback(() => resolve(), { timeout: timeoutMs })
    } else {
      setTimeout(resolve, 16)
    }
  })
}