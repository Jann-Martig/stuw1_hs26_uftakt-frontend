const SETTLE_TIMEOUT_MS = 2500

/**
 * Page-wide gate for the two-stage poster loading.
 * Every rendered low-res poster registers; the gate opens once all of them have settled
 * (loaded, errored, unmounted, or hit the safety timeout).
 */
export function usePosterUpgrade() {
  // useState, not a module ref: module state would leak between SSR requests
  const ready = useState<boolean>('poster-upgrade:ready', () => false)
  const registered = useState<number>('poster-upgrade:registered', () => 0)
  const settled = useState<number>('poster-upgrade:settled', () => 0)

  /** Call once per low-res poster; the returned function marks that poster as done. */
  function register(): () => void {
    registered.value += 1
    let done = false
    let timer: ReturnType<typeof setTimeout> | undefined

    const markDone = () => {
      if (done) return
      done = true
      if (timer) clearTimeout(timer)
      settled.value += 1
      if (settled.value >= registered.value) ready.value = true
    }

    // one hung image must not block the upgrade for the whole page
    if (import.meta.client) timer = setTimeout(markDone, SETTLE_TIMEOUT_MS)
    return markDone
  }

  return { ready, register }
}