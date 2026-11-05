<script setup>
const supabase = useSupabaseClient()
const user = useSupabaseUser()

const props = defineProps({
    eventArray: { type: Array, default: () => [] },
})

// let feed.vue drop the card after a successful unfavorite
const emit = defineEmits(['unfavorited'])

const favoritedIds = ref(new Set())
const pendingIds = ref(new Set())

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

// watch the computed id, not user.value.id
watch([userId, ids], loadFavorites, { immediate: true })

const isFavorited = id => favoritedIds.value.has(id)

async function favoriteEvent(eventId) {
    if (!userId.value || pendingIds.value.has(eventId)) return

    const wasFavorited = isFavorited(eventId)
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
            .select()          // returns the deleted rows

        error = res.error
        deleted = res.data
    } else {
        const res = await supabase
            .from('user_favorited_events')
            .insert({ user_id: userId.value, event_id: eventId })
        error = res.error
    }

    pendingIds.value.delete(eventId)

    // a delete that matched nothing is not an error, but it is a failure
    if (!error && wasFavorited && deleted?.length === 0) {
        console.warn(
            'Delete matched 0 rows — check the DELETE/SELECT RLS policies ' +
            'and that user_id matches auth.uid().'
        )
        error = { message: 'Nothing was deleted' }
    }

    if (error) {
        const revert = new Set(favoritedIds.value)
        wasFavorited ? revert.add(eventId) : revert.delete(eventId)
        favoritedIds.value = revert
        console.error('Favorite failed:', error.message)
        return
    }

    if (wasFavorited) emit('unfavorited', eventId)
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
