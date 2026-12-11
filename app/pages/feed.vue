<!-- pages/feed.vue -->
<script setup>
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

</script>

<template>
  <div class="pt-20">
    <NavigationBar />

    <h2 class="text-3xl text-white p-4">My favorites</h2>

    <p v-if="!user" class="text-white p-4">
      <NuxtLink to="/login" class="underline">Log in</NuxtLink> to see your favorites.
    </p>

    <p v-else-if="!favorites?.length" class="text-white p-4">
      You haven't favorited any events yet.
    </p>

    <div v-else class="p-4 flex justify-start flex-wrap gap-4">
      <EventCard :eventArray="favorites" @unfavorited="removeFromFeed" />
    </div>
  </div>
</template>
