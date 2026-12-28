<script setup lang="ts">
/** KPI card: rounded-card, padding 18×20, 1px border-line, no shadow. */
withDefaults(defineProps<{ label: string, value: string, note?: string, noteTone?: 'soft' | 'positive' }>(), {
  note: '',
  noteTone: 'soft',
})
</script>

<template>
  <li class="flex min-w-0 flex-col rounded-card border border-line bg-surface px-4 py-4 sm:px-5 sm:py-[18px]">
    <p class="flex items-center gap-2 text-sm leading-[normal] text-soft sm:text-[15px]">
      <span class="shrink-0 text-soft"><slot name="icon" /></span>
      <span class="truncate">{{ label }}</span>
    </p>
    <p class="mt-2.5 break-words text-[24px] font-extrabold leading-[1.15] tracking-[-0.035em] text-ink sm:text-kpi sm:leading-[1.15]">
      {{ value }}
    </p>
    <slot />
    <p
      v-if="note"
      class="mt-1.5 text-caption leading-[1.35] sm:text-sm"
      :class="noteTone === 'positive' ? 'font-semibold text-success' : 'text-soft'"
    >
      {{ note }}
    </p>
  </li>
</template>
