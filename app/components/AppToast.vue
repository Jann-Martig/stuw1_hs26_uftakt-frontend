<script setup>
// Bottom centre, ink pill. toast = { id, message, action?: { label, to } }
defineProps({
  toast: { type: Object, default: null },
})
</script>

<template>
  <Teleport to="body">
    <Transition name="toast">
      <div
        v-if="toast"
        :key="toast.id"
        class="toast"
        :class="{ 'has-action': toast.action }"
        role="status"
      >
        <span>{{ toast.message }}</span>
        <NuxtLink v-if="toast.action" :to="toast.action.to" class="toast-btn">
          {{ toast.action.label }}
        </NuxtLink>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  z-index: 70;
  transform: translateX(-50%);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 7px 18px;
  border-radius: 999px;
  background: #2c2c2c;
  color: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .04), 0 8px 24px rgba(0, 0, 0, .06);
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 14px;
  line-height: 1.3;
  white-space: nowrap;
}
.toast.has-action {
  padding: 7px 7px 7px 18px;
}
.toast-btn {
  display: inline-flex;
  align-items: center;
  height: 30px;
  padding: 0 14px;
  border-radius: 999px;
  background: #fff;
  color: #2c2c2c;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
}

.toast-enter-active,
.toast-leave-active {
  transition:
    opacity .25s ease,
    transform .35s cubic-bezier(.2, .8, .2, 1);
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 12px);
}
</style>
