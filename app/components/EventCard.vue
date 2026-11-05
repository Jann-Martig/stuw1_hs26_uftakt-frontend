<script setup>
const supabase = useSupabaseClient()
const user = useSupabaseUser()

const props = defineProps({
    eventArray: { type: Array, default: () => [] },
})

const favoritedIds = ref(new Set())   // event ids the user favorited
const pendingIds = ref(new Set())     // guards double-clicks

const ids = computed(() => props.eventArray.map(e => e.id))

const userId = computed(() => user.value?.sub ?? user.value?.id ?? null)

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

// refetch when the user logs in/out or the event list changes
watch([() => user.value?.id, ids], loadFavorites, { immediate: true })

const isFavorited = id => favoritedIds.value.has(id)

async function favoriteEvent(eventId) {
    if (!user.value || pendingIds.value.has(eventId)) return

    const wasFavorited = isFavorited(eventId)
    pendingIds.value.add(eventId)

    // optimistic update: flip the heart immediately
    const next = new Set(favoritedIds.value)
    wasFavorited ? next.delete(eventId) : next.add(eventId)
    favoritedIds.value = next

    const { error } = wasFavorited
        ? await supabase
            .from('user_favorited_events')
            .delete()
            .eq('user_id', user.value.id)
            .eq('event_id', eventId)
        : await supabase
            .from('user_favorited_events')
            .insert({ user_id: user.value.id, event_id: eventId })

    pendingIds.value.delete(eventId)

    if (error) {
        // revert on failure
        const revert = new Set(favoritedIds.value)
        wasFavorited ? revert.add(eventId) : revert.delete(eventId)
        favoritedIds.value = revert
        console.error('Favorite failed:', error.message)
    }
}
</script>

<template>
    <div class="w-84 h-64 max-h-64 p-3 border-2 border-white rounded-md bg-white"
         v-for="event in eventArray"
         :key="event.id">
        <NuxtLink :to="`/event/${event.id}`">
            <NuxtImg
                v-if="event.img_link"
                :src="event.img_link"
                :alt="event.title"
                fit="cover"
                loading="lazy"
                class="w-full max-w-2xl h-full rounded-lg mb-4 max-h-42 object-cover"
            />
            <img v-else src="/placeholder.png" alt="No image"
                 class="w-full h-42 max-w-2xl rounded-lg mb-4 max-h-42 object-cover" />
            <h4 class="font-semibold text-nowrap">
                {{ event.title }} <span v-if="event.status">({{ event.status }})</span>
            </h4>
            <div class="flex justify-between">
                <h5>{{ event.date }}</h5>
                <NuxtImg
                    v-if="user"
                    :src="isFavorited(event.id) ? '/heart-fill.svg' : '/heart.svg'"
                    :alt="isFavorited(event.id) ? 'Remove from favorites' : 'Favorite event'"
                    class="h-5 w-5 cursor-pointer"
                    :class="{ 'opacity-50': pendingIds.has(event.id) }"
                    @click.prevent.stop="favoriteEvent(event.id)"
                />
            </div>
        </NuxtLink>
    </div>
</template>
