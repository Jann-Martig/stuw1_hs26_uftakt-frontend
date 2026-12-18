<!-- pages/feed.vue -->
<script setup>
import { heroHTML, observeBack, setLikeState } from '~/canvas/sheet'
import { toCanvasEvent } from '~/canvas/events'
import { posterVariants } from '~/utils/posterUrl'

definePageMeta({ layout: 'account' })
useHead({ title: 'Favorites — uftakt' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

// v1 returns { id }, v2 returns JWT claims with { sub }
const userId = computed(() => user.value?.sub ?? user.value?.id ?? null)

const { data: favorites } = await useAsyncData(
  'feed-favorites',
  async () => {
    if (!userId.value) return []

    const { data, error } = await supabase
      .from('user_favorited_events')
      .select('event_id, music_events(*)')
      .eq('user_id', userId.value)   // your FK column name

    if (error) {
      console.error('[feed] select failed:', error.message)
      return []
    }

    return data.map(row => row.music_events).filter(Boolean)
  },
  { watch: [userId] },
)

function removeFromFeed(eventId) {
  favorites.value = favorites.value.filter(e => e.id !== eventId)
}

/* ---------- the heart on a favorite: remove it (user_favorited_events) ---------- */
const pendingIds = new Set()

async function unfavorite(eventId, btn) {
  if (!userId.value || pendingIds.has(eventId)) return
  pendingIds.add(eventId)
  setLikeState(btn, false)

  const res = await supabase
    .from('user_favorited_events')
    .delete()
    .eq('user_id', userId.value)
    .eq('event_id', eventId)
    .select()          // returns the deleted rows
  let error = res.error

  pendingIds.delete(eventId)

  // a delete that matched nothing is not an error, but it is a failure
  if (!error && res.data?.length === 0) {
    console.warn(
      'Delete matched 0 rows — check the DELETE/SELECT RLS policies ' +
      'and that user_id matches auth.uid().'
    )
    error = { message: 'Nothing was deleted' }
  }

  if (error) {
    setLikeState(btn, true)
    console.error('Favorite failed:', error.message)
    return
  }

  removeFromFeed(eventId)
}

/* ---------- the view: every favorite as an opened concert on the canvas ---------- */
// Upcoming first, past ones greyed out. Each one exactly as big as an opened concert
// on the canvas (layouts/account.vue favSize), one below the other in the grid.
const view = inject('accountView')
const list = ref(null)
const size = ref(null)     // favSize() — measured in the browser only
const FAV_G = 22           // the canvas gap (world units)

const TODAY = new Date().toISOString().slice(0, 10)
const items = computed(() => {
  if (!size.value) return []
  const { phone, W, H } = size.value
  return (favorites.value ?? [])
    .map(toCanvasEvent)
    .map((e) => {
      // a favorite is shown as big as an opened concert: the sharpest variant there is
      const best = posterVariants(e.row).at(-1)?.[1]
      if (best) e.img = best
      return e
    })
    .sort((a, b) => (a.date < TODAY) - (b.date < TODAY) || a.date.localeCompare(b.date))
    .map((e) => {
      const side = !phone && (e.img ? e.ratio || 1.1 : 1.25) >= 1   // portrait → sheet on the right
      const g = { side, narrow: side || phone, S: Math.min(W, H), mw: side ? W / 2 : W, mh: side ? H : Math.round(H / 2) }
      return { e, past: e.date < TODAY, html: heroHTML(e, g, true) }
    })
})

// the info sheets: their text is cut to what fits (sheet.js fitDesc)
watch(items, async () => {
  await nextTick()
  list.value?.querySelectorAll('.back').forEach(observeBack)
}, { flush: 'post' })

function onClick(ev) {
  const btn = ev.target.closest('[data-like]')
  if (!btn) return
  const item = items.value.find(i => i.e.id === btn.dataset.like)
  if (item) unfavorite(item.e.row.id, btn)
}

let win = ''
function measure() {
  const key = `${document.documentElement.clientWidth}x${innerWidth}x${innerHeight}`
  if (win === key) return
  win = key
  size.value = view.favSize()
}

onMounted(async () => {
  await loadVenues(supabase)
  measure()
  await nextTick()
  view.show(list.value, 'saved')
  addEventListener('resize', measure)
})
onBeforeUnmount(() => removeEventListener('resize', measure))
</script>

<template>
  <!-- no card here: the saved concerts sit right in the grid, one below the other,
       each exactly as big as an opened concert on the canvas -->
  <div class="accv-layer accv-layer--fav">
    <h1 class="visually-hidden">Favorites</h1>
    <div
      ref="list"
      class="fav-list"
      :class="{ 'saved-row--empty': !items.length }"
      :style="size ? { width: `${size.W * size.k}px`, '--fav-gap': `${FAV_G * size.k}px` } : null"
      @click="onClick"
    >
      <template v-if="items.length">
        <div
          v-for="item in items"
          :key="item.e.id"
          class="fav"
          :class="{ 'is-past': item.past }"
          :style="{ width: `${size.W * size.k}px`, height: `${size.H * size.k}px` }"
        >
          <!-- eslint-disable-next-line vue/no-v-html -->
          <div class="fav-hero" :style="{ width: `${size.W}px`, height: `${size.H}px`, transform: `scale(${size.k})` }" v-html="item.html" />
        </div>
      </template>
      <p v-else-if="!user" class="saved-empty">
        <NuxtLink to="/login">Log in</NuxtLink> to see your favorites.
      </p>
      <p v-else class="saved-empty">Nothing saved yet. Tap the heart on a concert's info side to keep it here.</p>
    </div>
  </div>
</template>
