<script setup>
// A password field of the login card, with the eye beside it (show / hide).
// shown is shared, so on Sign Up one eye shows both password fields.
defineProps({
  id: { type: String, required: true },
  label: { type: String, default: 'Password' },
  autocomplete: { type: String, default: 'current-password' },
  eye: { type: Boolean, default: true },
})
const model = defineModel({ type: String, default: '' })
const shown = defineModel('shown', { type: Boolean, default: false })
</script>

<template>
  <div class="auth-field">
    <label class="auth-label" :for="id">{{ label }}</label>
    <div :class="eye ? 'auth-pw' : null">
      <input
        :id="id"
        v-model="model"
        class="auth-input"
        :type="shown ? 'text' : 'password'"
        name="password"
        :autocomplete="autocomplete"
        required
      >
      <button
        v-if="eye"
        type="button"
        class="auth-eye"
        :class="{ 'is-on': shown }"
        :aria-label="shown ? 'Hide password' : 'Show password'"
        :aria-pressed="shown"
        @click="shown = !shown"
      >
        <svg viewBox="0 0 30 21" aria-hidden="true">
          <path class="eye" fill-rule="evenodd" d="M15 0C8.2 0 2.7 4.3 0 10.5 2.7 16.7 8.2 21 15 21s12.3-4.3 15-10.5C27.3 4.3 21.8 0 15 0zm0 4.4a6.1 6.1 0 1 1 0 12.2 6.1 6.1 0 0 1 0-12.2zm0 2.7a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z" />
          <path class="eye-slash eye-slash--gap" d="M4 1.5l22 18" />
          <path class="eye-slash" d="M4 1.5l22 18" />
        </svg>
      </button>
    </div>
  </div>
</template>
