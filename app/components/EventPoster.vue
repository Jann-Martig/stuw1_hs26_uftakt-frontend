<template>
  <div class="poster">
    <div class="poster-img">
      <img
        v-if="event.image_url"
        :src="event.image_url"
        :width="event.image_width ?? undefined"
        :height="event.image_height ?? undefined"
        :alt="event.title"
        loading="lazy"
        decoding="async"
        class="poster-img-el"
      >
      <img
        v-else
        src="/placeholder.png"
        alt="No image"
        class="poster-media"
      >
    </div>

    <div class="poster-meta">
      <div class="poster-row">
        <img
          v-if="user"
          :src="favorited ? '/heart-fill.svg' : '/heart.svg'"
          :alt="favorited ? 'Remove from favorites' : 'Favorite event'"
          class="poster-heart"
          :class="{ 'is-pending': pending }"
          @click.prevent.stop="emit('toggle')"
        >
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { eventSrcset, type EventWithImages } from '~/utils/eventSrcset'

const props = withDefaults(
  defineProps<{
    event: EventWithImages
    favorited?: boolean
    pending?: boolean
  }>(),
  { favorited: false, pending: false },
)

const emit = defineEmits<{ toggle: [] }>()

const user = useSupabaseUser()

// must match the grid in the parent: 3 columns ≥1024px, 2 ≥640px, else 1
const posterSizes = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'

const srcset = computed(() => eventSrcset(props.event))
</script>

<style scoped>
.poster {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: #fff;
  box-shadow:
    0 1px 2px rgba(0, 0, 0, 0.08),
    0 10px 24px -14px rgba(0, 0, 0, 0.35);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
}

.poster:hover {
  transform: translateY(-2px);
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.1),
    0 18px 32px -16px rgba(0, 0, 0, 0.4);
}

.poster-img {
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  background: #f3f4f6;
}

.poster-img-el {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
  background: #f3f4f6;
}

.poster-media {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.poster-meta {
  flex: 0 0 auto;
}

.poster-title {
  font-weight: 600;
  font-size: 14px;
  line-height: 1.25;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.poster-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #555;
}

.poster-row h5 {
  margin: 0;
  font-weight: 400;
}

.poster-heart {
  height: 20px;
  width: 20px;
  cursor: pointer;
  transition: opacity 0.15s;
}

.poster-heart.is-pending {
  opacity: 0.5;
}
</style>
