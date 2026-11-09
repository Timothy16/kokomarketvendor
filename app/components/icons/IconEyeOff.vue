<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 18 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 18 18"
    fill="none"
    stroke="currentColor"
    stroke-width="1.425"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M7.43 3.92A6.9 6.9 0 0 1 9 3.75c4.8 0 7.5 5.25 7.5 5.25a13.6 13.6 0 0 1-2.05 2.83" />
    <path d="M12.21 13.46A6.8 6.8 0 0 1 9 14.25C4.2 14.25 1.5 9 1.5 9a13.5 13.5 0 0 1 3.29-3.96" />
    <path d="M7.41 7.41a2.25 2.25 0 0 0 3.18 3.18" />
    <path d="M2.25 2.25l13.5 13.5" />
  </svg>
</template>
