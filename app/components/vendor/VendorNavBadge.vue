<script setup lang="ts">
/** Round count on a nav item: red for new orders, grey for complaints. */
withDefaults(defineProps<{ count: number, tone: 'danger' | 'neutral', label: string, size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <span
    class="grid place-items-center rounded-full leading-none"
    :class="[
      tone === 'danger' ? 'bg-danger-solid text-white' : 'bg-chip text-soft',
      size === 'sm' ? 'h-[18px] min-w-[18px] px-1 text-[10px] font-bold' : 'h-[22px] min-w-[22px] px-1.5 text-badge',
    ]"
  >
    {{ count }}<span class="sr-only"> {{ label }}</span>
  </span>
</template>
