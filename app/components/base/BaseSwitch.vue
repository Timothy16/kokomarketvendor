<script setup lang="ts">
/** On/off switch (role="switch"). Give it a visible label or an aria-label. */
withDefaults(defineProps<{ label?: string, disabled?: boolean }>(), { label: '', disabled: false })

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="model"
    :aria-label="label || undefined"
    :disabled="disabled"
    class="relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30 disabled:cursor-not-allowed disabled:opacity-60"
    :class="model ? 'bg-primary' : 'bg-field'"
    @click="model = !model"
  >
    <span
      class="inline-block size-[22px] rounded-full bg-surface shadow-sm transition-transform duration-200 ease-out"
      :class="model ? 'translate-x-[23px]' : 'translate-x-[3px]'"
      aria-hidden="true"
    />
  </button>
</template>
