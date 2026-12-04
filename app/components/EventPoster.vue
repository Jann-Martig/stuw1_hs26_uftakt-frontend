<template>
  <div class="poster">
    <div class="poster-img">
      <NuxtImg
        v-if="event.image_url"
        :src="event.image_url"
        :alt="event.title"
        fit="cover"
        loading="lazy"
        class="poster-media"
      />
      <img
        v-else
        src="/placeholder.png"
        alt="No image"
        class="poster-media"
      />
    </div>

    <div class="poster-meta">
      <!--<h4 class="poster-title">
        {{ event.title }}
        <span v-if="event.status">({{ event.status }})</span>
      </h4>-->
      <div class="poster-row">
        <!--<h5>{{ event.date }}</h5>-->
        <NuxtImg
          v-if="user"
          :src="favorited ? '/heart-fill.svg' : '/heart.svg'"
          :alt="favorited ? 'Remove from favorites' : 'Favorite event'"
          class="poster-heart"
          :class="{ 'is-pending': pending }"
          @click.prevent.stop="emit('toggle')"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
const user = useSupabaseUser()

defineProps({
  event: { type: Object, required: true },
  favorited: { type: Boolean, default: false },
  pending: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle'])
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
