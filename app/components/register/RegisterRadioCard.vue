<script setup lang="ts" generic="T extends string">
/** Single-choice card. The radio dot is optional (currency cards show only the selected border). */
const props = withDefaults(
  defineProps<{
    name: string
    value: T
    indicator?: boolean
  }>(),
  { indicator: true },
)

const model = defineModel<T>({ required: true })
const checked = computed(() => model.value === props.value)
</script>

<template>
  <label
    class="flex cursor-pointer items-center gap-3 rounded-card border bg-surface px-4 transition-colors has-[:focus-visible]:shadow-focus"
    :class="checked ? 'border-[1.5px] border-g-500 bg-g-25' : 'border-line hover:border-field'"
  >
    <input
      v-model="model"
      type="radio"
      :name="name"
      :value="value"
      class="peer sr-only"
    >
    <span
      v-if="indicator"
      class="grid size-[18px] shrink-0 place-items-center self-start rounded-full border-[1.5px] bg-surface transition-colors"
      :class="checked ? 'border-g-500' : 'border-field'"
      aria-hidden="true"
    >
      <span
        class="size-2 rounded-full bg-g-500 transition-transform"
        :class="checked ? 'scale-100' : 'scale-0'"
      />
    </span>
    <slot />
  </label>
</template>
