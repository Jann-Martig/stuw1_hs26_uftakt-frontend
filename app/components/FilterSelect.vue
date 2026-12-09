<script setup>
// One selector of the filter island: pill button + panel with options.
// multiple: checkboxes, panel stays open. Otherwise: radio, panel closes.
const props = defineProps({
  label: { type: String, default: '' },
  options: { type: Array, default: () => [] }, // [{ value, label, sub?, count, venue? }]
  multiple: Boolean,
  defaultValue: { type: null, default: null }, // single-select: value that means "no filter"
  logos: Boolean, // show venue logo in front of each option
})
const model = defineModel({ type: null })

const open = ref(false)
const button = ref(null)

const active = computed(() =>
  props.multiple ? model.value.length > 0 : model.value !== props.defaultValue,
)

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
    open.value = false
  }
}

function reset() {
  model.value = props.multiple ? [] : props.defaultValue
  if (!props.multiple) open.value = false
}
</script>

<template>
  <button
    ref="button"
    type="button"
    class="sel"
    :class="{ 'is-open': open, 'is-active': active }"
    :aria-expanded="open"
    aria-haspopup="true"
    @click="open = !open"
  >
    <span>{{ label }}</span>
    <svg class="arrow" width="10" height="6" viewBox="0 0 10 6" aria-hidden="true">
      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </button>

  <IslandPanel :open="open" :anchor="button" @close="open = false">
    <div class="list" :role="multiple ? 'group' : 'radiogroup'">
      <button
        v-for="o in options"
        :key="o.value"
        type="button"
        class="opt"
        :role="multiple ? 'checkbox' : 'radio'"
        :aria-checked="isChecked(o.value)"
        @click="pick(o.value)"
      >
        <span v-if="logos" class="logo">
          <img v-if="venueInfo(o.venue).logo" :src="venueInfo(o.venue).logo" alt="">
          <span v-else>{{ venueInfo(o.venue).initials }}</span>
        </span>
        <span class="opt-text">
          <span class="opt-name">{{ o.label }}</span>
          <span v-if="o.sub" class="opt-sub">{{ o.sub }}</span>
        </span>
        <span class="opt-count">{{ o.count }}</span>
        <span class="check" :class="{ 'is-round': !multiple, 'is-on': isChecked(o.value) }">
          <svg v-if="isChecked(o.value)" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </span>
      </button>
    </div>

    <button type="button" class="reset" :disabled="!active" @click="reset">Reset</button>
  </IslandPanel>
</template>

<style scoped>
/* main.css styles every <button>; start from zero */
.sel,
.opt,
.reset {
  all: unset;
  box-sizing: border-box;
  cursor: pointer;
  font-family: inherit;
}
.sel:focus-visible,
.opt:focus-visible,
.reset:focus-visible {
  outline: 2px solid #2c2c2c;
  outline-offset: 2px;
}

/* selector pill */
.sel {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 12px 0 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 400;
  line-height: 1;
  white-space: nowrap;
  color: #2c2c2c;
  transition: background-color .2s cubic-bezier(.2, .8, .2, 1), color .2s cubic-bezier(.2, .8, .2, 1);
}
.sel:hover,
.sel.is-open {
  background: rgba(17, 17, 16, .06);
}
.sel.is-active {
  background: #2c2c2c;
  color: #fff;
}
.arrow {
  flex-shrink: 0;
  opacity: .55;
  transition: transform .2s cubic-bezier(.2, .8, .2, 1);
}
.sel.is-open .arrow {
  transform: rotate(180deg);
}

/* options */
.list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.opt {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  padding: 6px 10px;
  border-radius: 12px;
  color: #2c2c2c;
}
.opt:hover {
  background: rgba(17, 17, 16, .04);
}
.logo {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  overflow: hidden;
  background: #fff;
  box-shadow: inset 0 0 0 1px rgba(17, 17, 16, .08);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: -.02em;
}
.logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.opt-text {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.opt-name {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.25;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.opt-sub {
  font-size: 12px;
  line-height: 1.3;
  color: #8b8984;
}
.opt-count {
  flex-shrink: 0;
  font-size: 12px;
  color: #8b8984;
  font-variant-numeric: tabular-nums;
}
.check {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 20px;
  height: 20px;
  border: 1.5px solid rgba(17, 17, 16, .2);
  border-radius: 6px;
  transition: background-color .15s, border-color .15s;
}
.check.is-round {
  border-radius: 50%;
}
.check.is-on {
  background: #2c2c2c;
  border-color: #2c2c2c;
}

/* reset row */
.reset {
  flex-shrink: 0;
  display: grid;
  place-items: center;
  height: 38px;
  margin-top: 6px;
  border-top: 1px solid rgba(17, 17, 16, .08);
  font-size: 13px;
  color: #2c2c2c;
}
.reset:hover {
  background: rgba(17, 17, 16, .04);
  border-radius: 0 0 12px 12px;
}
.reset:disabled {
  color: #8b8984;
  cursor: default;
  background: none;
}
</style>
