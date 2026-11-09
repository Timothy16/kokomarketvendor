<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 20 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.9"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M3.5 9.5L12 4l8.5 5.5" /><path d="M5 20h14" /><path d="M6.5 12v5M10.5 12v5M13.5 12v5M17.5 12v5" /><path d="M4 9.5h16" />
  </svg>
</template>
