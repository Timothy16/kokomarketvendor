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
    <path d="M9 2.25L3 4.5V9C3 12.75 5.55 15.3 9 15.75C12.45 15.3 15 12.75 15 9V4.5L9 2.25Z" />
    <path d="M6.75 9L8.25 10.5L11.25 7.5" />
  </svg>
</template>
