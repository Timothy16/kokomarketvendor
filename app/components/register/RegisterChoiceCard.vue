<script setup lang="ts">
/** Multi-select card ("What do you sell? Pick all that apply"). v-model is the list of picked values. */
const props = withDefaults(
  defineProps<{
    value: string
    title: string
    description?: string
    disabled?: boolean
    comingSoon?: boolean
  }>(),
  { description: '', disabled: false, comingSoon: false },
)

const model = defineModel<string[]>({ default: () => [] })
const checked = computed(() => model.value.includes(props.value))
</script>

<template>
  <label
    class="relative flex items-center gap-3 rounded-card border p-4 transition-colors sm:min-h-[112px] sm:flex-col sm:items-start sm:gap-0 sm:px-[18px] sm:pb-4 sm:pt-[18px]"
    :class="[
      disabled ? 'cursor-not-allowed border-line bg-surface' : 'cursor-pointer',
      !disabled && checked ? 'border-[1.5px] border-g-500 bg-g-25' : '',
      !disabled && !checked ? 'border-line bg-surface hover:border-field' : '',
    ]"
  >
    <input
      v-model="model"
      type="checkbox"
      :value="value"
      :disabled="disabled"
      class="peer sr-only"
    >
    <span
      class="grid size-9 shrink-0 place-items-center rounded-sm"
      :class="disabled ? 'bg-chip text-faint' : 'bg-g-50 text-ink'"
    >
      <slot name="icon" />
    </span>
    <span class="min-w-0 flex-1 sm:mt-auto sm:pt-4">
      <span
        class="block text-[15px] font-bold leading-[1.3]"
        :class="disabled ? 'text-faint' : 'text-ink'"
      >{{ title }}</span>
      <span
        v-if="description"
        class="mt-0.5 block text-caption leading-[1.35]"
        :class="disabled ? 'text-faint' : 'text-soft'"
      >{{ description }}</span>
    </span>

    <BaseTag
      v-if="comingSoon"
      tone="warning"
      size="sm"
      class="sm:absolute sm:right-3 sm:top-3"
    >
      Coming soon
    </BaseTag>
    <span
      v-else
      class="grid size-5 shrink-0 place-items-center rounded-badge border transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-g-500/25 sm:absolute sm:right-3 sm:top-3"
      :class="checked ? 'border-primary bg-primary text-white' : 'border-field bg-surface text-transparent'"
      aria-hidden="true"
    >
      <IconCheck :size="13" />
    </span>
  </label>
</template>
