<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    name: string
    value: string
    title: string
    description: string
    disabled?: boolean
    comingSoon?: boolean
  }>(),
  { disabled: false, comingSoon: false },
)

const model = defineModel<string>({ default: '' })
const checked = computed(() => model.value === props.value)
</script>

<template>
  <label
    class="relative flex gap-3 rounded-card border p-4 transition-colors sm:min-h-[134px] sm:flex-col sm:gap-0 sm:p-[18px]"
    :class="[
      disabled ? 'cursor-not-allowed border-line bg-surface opacity-60' : 'cursor-pointer',
      !disabled && checked ? 'border-g-500 bg-g-25' : '',
      !disabled && !checked ? 'border-line bg-surface hover:border-field' : '',
    ]"
  >
    <input
      v-model="model"
      type="radio"
      :name="name"
      :value="value"
      :disabled="disabled"
      class="peer sr-only"
    >
    <span
      class="grid size-9 shrink-0 place-items-center rounded-sm"
      :class="checked ? 'bg-g-50 text-g-700' : 'bg-chip text-soft'"
    >
      <slot name="icon" />
    </span>
    <span class="min-w-0 flex-1 sm:mt-3">
      <span class="block text-table font-bold leading-[1.3] text-ink">{{ title }}</span>
      <span class="mt-0.5 block text-xs leading-[1.35] text-soft">{{ description }}</span>
    </span>

    <!-- Radio indicator, or "Soon" tag for unavailable options -->
    <BaseTag
      v-if="comingSoon"
      tone="warning"
      size="sm"
      class="absolute right-3 top-3"
    >
      Soon
    </BaseTag>
    <span
      v-else
      class="absolute right-3 top-3 grid size-[18px] place-items-center rounded-full border-[1.5px] bg-surface transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-g-500/25"
      :class="checked ? 'border-g-500' : 'border-field'"
      aria-hidden="true"
    >
      <span
        class="size-2 rounded-full bg-g-500 transition-transform"
        :class="checked ? 'scale-100' : 'scale-0'"
      />
    </span>
  </label>
</template>
