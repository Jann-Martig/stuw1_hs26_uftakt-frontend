<script setup>
// One selector of the filter island: pill button + menu with options (styles.css,
// .sel-btn / .sel-pop). multiple: checkboxes, the menu stays open. Otherwise: radio,
// the menu closes. Phones: the button is a short word, the menu opens above the island.
const props = defineProps({
  name: { type: String, required: true },      // venue | city | genre | when
  title: { type: String, required: true },     // the list's name (phones, menu head)
  label: { type: String, default: '' },
  short: { type: String, default: '' },        // phones: shown instead of the title once set
  options: { type: Array, default: () => [] }, // [{ value, label, sub?, count, venue? }]
  multiple: Boolean,
  defaultValue: { type: null, default: null }, // single-select: value that means "no filter"
  logos: Boolean, // show the venue logo in front of each option
})
const model = defineModel({ type: null })
const openName = defineModel('open', { type: String, default: null })

const isOpen = computed(() => openName.value === props.name)
const button = ref(null)

const active = computed(() =>
  props.multiple ? model.value.length > 0 : model.value !== props.defaultValue,
)
const count = computed(() => (props.multiple ? model.value.length : 0))

function isChecked(value) {
  return props.multiple ? model.value.includes(value) : model.value === value
}

function pick(value) {
  if (props.multiple) {
    model.value = isChecked(value)
      ? model.value.filter(v => v !== value)
      : [...model.value, value]
  }
  else {
    model.value = value
    openName.value = null
  }
}

function reset() {
  model.value = props.multiple ? [] : props.defaultValue
  if (!props.multiple) openName.value = null
}

function toggle() {
  openName.value = isOpen.value ? null : props.name
}

const ICON = {
  venue: '<path d="M4 20V9.5l8-5.5 8 5.5V20"/><path d="M10 20v-5h4v5"/><path d="M2.5 20h19"/>',
  city: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  genre: '<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  when: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
}
</script>

<template>
  <button
    ref="button"
    type="button"
    class="sel-btn"
    :class="{ 'is-open': isOpen, 'is-set': active }"
    :data-sel="name"
    :aria-expanded="isOpen"
    aria-haspopup="listbox"
    :aria-label="`${title}: ${label}`"
    @click="toggle"
  >
    <!-- eslint-disable-next-line vue/no-v-html -->
    <svg class="sel-ico" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" v-html="ICON[name]" />
    <span class="sel-label">{{ label }}</span>
    <span class="sel-short">{{ (active && short) || title }}</span>
    <i v-if="count > 1" class="sel-badge">{{ count }}</i>
    <svg class="sel-chev" viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5" /></svg>
  </button>

  <IslandPanel :open="isOpen" :anchor="button" :width="300" @close="openName = null">
    <div class="pop-head">{{ title }}</div>
    <div class="pop-list" role="listbox" :aria-multiselectable="multiple">
      <button
        v-for="o in options"
        :key="o.value"
        type="button"
        class="opt"
        :class="{ 'is-on': isChecked(o.value) }"
        role="option"
        :aria-selected="isChecked(o.value)"
        @click="pick(o.value)"
      >
        <template v-if="logos">
          <img v-if="venueInfo(o.venue).logo" class="opt-logo" :src="venueInfo(o.venue).logo" alt="">
          <span v-else class="opt-logo opt-logo--initials" aria-hidden="true">{{ venueInfo(o.venue).initials }}</span>
        </template>
        <span v-else class="opt-check" aria-hidden="true" />
        <span class="opt-text"><b>{{ o.label }}</b><small v-if="o.sub">{{ o.sub }}</small></span>
        <span v-if="multiple" class="opt-count">{{ o.count }}</span>
        <span v-if="logos" class="opt-check" aria-hidden="true" />
      </button>
      <!-- extra rows under the options (When: the day picker) -->
      <slot />
    </div>
    <button v-if="multiple && active" type="button" class="pop-reset" @click="reset">Reset</button>
  </IslandPanel>
</template>
