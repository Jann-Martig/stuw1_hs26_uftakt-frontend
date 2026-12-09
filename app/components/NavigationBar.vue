<script setup>
// Island: wordmark, optional selectors (slot), account — all in one pill.
const emit = defineEmits(['home'])

const user = useSupabaseUser()
const initial = computed(() => {
  const u = user.value
  const name = u?.user_metadata?.username || u?.user_metadata?.name || u?.email || '?'
  return name.trim().charAt(0).toUpperCase()
})

const menuOpen = ref(false)
const accountButton = ref(null)
</script>

<template>
  <nav class="island" aria-label="Main">
    <NuxtLink to="/" class="wordmark" aria-label="uftakt" @click="emit('home')">
      <span class="dot" aria-hidden="true" />
      <span class="word">uftakt</span>
    </NuxtLink>

    <template v-if="$slots.default">
      <span class="sep" aria-hidden="true" />
      <slot />
    </template>

    <button
      v-if="user"
      ref="accountButton"
      type="button"
      class="account is-avatar"
      :aria-expanded="menuOpen"
      aria-label="Account"
      @click="menuOpen = !menuOpen"
    >
      {{ initial }}
    </button>
    <NuxtLink v-else to="/login" class="account">Sign in</NuxtLink>
  </nav>

  <IslandPanel :open="menuOpen" :anchor="accountButton" :width="220" @close="menuOpen = false">
    <NuxtLink to="/feed" class="menu-item" @click="menuOpen = false">My feed</NuxtLink>
    <NuxtLink to="/account" class="menu-item" @click="menuOpen = false">Account</NuxtLink>
  </IslandPanel>
</template>

<style scoped>
.island {
  position: fixed;
  top: 16px;
  left: 50%;
  z-index: 50;
  transform: translateX(-50%);
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 4px;
  max-width: calc(100vw - 40px);
  height: 46px;
  padding: 5px;
  border-radius: 999px;
  background: rgba(255, 255, 255, .86);
  -webkit-backdrop-filter: blur(16px) saturate(1.4);
  backdrop-filter: blur(16px) saturate(1.4);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .04), 0 8px 24px rgba(0, 0, 0, .06);
  overflow-x: auto;
  scrollbar-width: none;
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
  color: #2c2c2c;
}
.island::-webkit-scrollbar {
  display: none;
}

/* main.css styles every <button>; start from zero */
.account,
.wordmark {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  font-family: inherit;
}
.island :focus-visible {
  outline: 2px solid #2c2c2c;
  outline-offset: 2px;
}

/* wordmark */
.wordmark {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 0 12px 0 10px;
  color: #2c2c2c;
}
.dot {
  flex-shrink: 0;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #2c2c2c;
  /* second dot: 8px to the right, 2px smaller */
  box-shadow: 8px 0 0 -1px #2c2c2c;
}
.word {
  margin-left: 16px;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
}

.sep {
  flex-shrink: 0;
  width: 1px;
  height: 18px;
  margin: 0 4px;
  background: rgba(17, 17, 16, .08);
}

/* account */
.account {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  background: #2c2c2c;
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}
.account.is-avatar {
  width: 36px;
  padding: 0;
  border-radius: 50%;
}

/* account menu (inside IslandPanel) */
.menu-item {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 500;
  color: #2c2c2c;
  text-decoration: none;
}
.menu-item:hover {
  background: rgba(17, 17, 16, .04);
}

/* mobile: full width, scrolls sideways, wordmark only as the double dot */
@media (max-width: 759px) {
  .island {
    left: 10px;
    right: 10px;
    max-width: none;
    transform: none;
  }
  .word {
    display: none;
  }
  .wordmark {
    padding: 0 19px 0 12px;
  }
}
</style>
