<script setup lang="ts">
/** Time field (native picker on phones) with the design's clock icon. */
defineProps<{ id: string, label: string, disabled?: boolean }>()
const model = defineModel<string>({ required: true })
</script>

<template>
  <div class="relative">
    <label
      :for="id"
      class="sr-only"
    >{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      type="time"
      step="900"
      :disabled="disabled"
      class="block h-12 w-full min-w-0 rounded-input border border-field bg-surface pl-4 pr-10 text-[15.5px] font-semibold text-ink outline-none transition-[border-color,box-shadow] duration-150 focus:border-[1.5px] focus:border-g-500 focus:shadow-focus disabled:bg-app disabled:text-faint [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:size-5 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
    >
    <IconClock
      :size="18"
      class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-soft"
    />
  </div>
</template>
