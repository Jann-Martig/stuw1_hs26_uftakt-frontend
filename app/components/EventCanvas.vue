<template>
  <!-- the infinite canvas (canvas/engine.js draws the tiles into .world) -->
  <main ref="viewportEl" class="viewport" aria-label="Concert canvas">
    <div ref="worldEl" class="world" />
    <p ref="emptyEl" class="empty" hidden>Nothing found. Try another filter.</p>
  </main>

  <AppToast :toast="toast" />
</template>

<script setup>
import { createCanvas } from '~/canvas/engine'
import { toCanvasEvent, byDate } from '~/canvas/events'

const props = defineProps({
  events: { type: Array, default: () => [] },
})
const emit = defineEmits(['unfavorited'])

const supabase = useSupabaseClient()
const user = useSupabaseUser()

/* ---------- favorites (heart on the info side of the opened concert) ---------- */
const favoritedIds = ref(new Set())
const pendingIds = ref(new Set())

const userId = computed(() => user.value?.sub ?? user.value?.id ?? null)
const ids = computed(() => props.events.map(e => e.id))

async function loadFavorites() {
  if (!userId.value || ids.value.length === 0) {
    favoritedIds.value = new Set()
    return
  }

  const { data, error } = await supabase
    .from('user_favorited_events')
    .select('event_id')
    .eq('user_id', userId.value)
    .in('event_id', ids.value)

  if (error) {
    console.error('Could not load favorites:', error.message)
    return
  }
  favoritedIds.value = new Set(data.map(row => row.event_id))
}

watch([userId, ids], loadFavorites, { immediate: true })

async function toggleFavorite(eventId) {
  if (!userId.value || pendingIds.value.has(eventId)) return null

  const wasFavorited = favoritedIds.value.has(eventId)
  pendingIds.value.add(eventId)

  const next = new Set(favoritedIds.value)
  wasFavorited ? next.delete(eventId) : next.add(eventId)
  favoritedIds.value = next

  let error
  let deleted = null

  if (wasFavorited) {
    const res = await supabase
      .from('user_favorited_events')
      .delete()
      .eq('user_id', userId.value)
      .eq('event_id', eventId)
      .select()
    error = res.error
    deleted = res.data
  } else {
    const res = await supabase
      .from('user_favorited_events')
      .insert({ user_id: userId.value, event_id: eventId })
    error = res.error
  }

  pendingIds.value.delete(eventId)

  if (!error && wasFavorited && deleted?.length === 0) {
    console.warn('Delete matched 0 rows — check the DELETE/SELECT RLS policies.')
    error = { message: 'Nothing was deleted' }
  }

  if (error) {
    const revert = new Set(favoritedIds.value)
    wasFavorited ? revert.add(eventId) : revert.delete(eventId)
    favoritedIds.value = revert
    console.error('Favorite failed:', error.message)
    return false
  }

  if (wasFavorited) emit('unfavorited', eventId)
  return true
}

/* ---------- toast ---------- */
const toast = shallowRef(null)
let toastId = 0
let toastTimer = 0

function showToast(message, action = null) {
  toast.value = { id: ++toastId, message, action }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = null), 3200)
}

/* ---------- the canvas ---------- */
// the rows as the canvas reads them (canvas/events.js), chronological
const canvasEvents = computed(() => props.events.map(toCanvasEvent).sort(byDate))
// the canvas works with string ids; user_favorited_events with the row's id
const rowIdOf = computed(() => new Map(canvasEvents.value.map(e => [e.id, e.row.id])))

async function onLike(id) {
  const eventId = rowIdOf.value.get(id)
  if (eventId == null) return
  if (!userId.value) {
    showToast('Sign in to save concerts.', { label: 'Sign in', to: '/login' })
    return
  }

  const wasFavorited = favoritedIds.value.has(eventId)
  if (wasFavorited) showToast('Removed from your profile.')
  else showToast('Saved to your profile.', { label: 'View', to: '/feed' })

  const ok = await toggleFavorite(eventId)
  if (ok === false) showToast('Could not save, try again')
}

const viewportEl = ref(null)
const worldEl = ref(null)
const emptyEl = ref(null)
let canvas = null
let pendingHome = false

onMounted(() => {
  canvas = createCanvas({
    viewport: viewportEl.value,
    world: worldEl.value,
    empty: emptyEl.value,
    island: () => document.getElementById('island'),
    filters: () => document.getElementById('filters'),
    isSaved: id => favoritedIds.value.has(rowIdOf.value.get(id)),
    onLike,
    isMenuOpen: () => !!document.querySelector('.sel-pop'),
  })
  canvas.setEvents(canvasEvents.value)
})
onBeforeUnmount(() => canvas?.destroy())

// new (filtered) events → the canvas builds up again
watch(canvasEvents, (list) => {
  canvas?.setEvents(list, { home: pendingHome })
  pendingHome = false
})
watch(favoritedIds, () => canvas?.setSaved())

// the logo (index.vue resets the filters in the same moment): close the open concert,
// or build the canvas up again at the start. If the filters changed, the watcher above
// did it already, together with the new events.
function replay() {
  pendingHome = true
  nextTick(() => {
    if (!pendingHome) return
    pendingHome = false
    canvas?.goHome()
  })
}

defineExpose({ replay })
</script>
