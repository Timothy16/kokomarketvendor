<script setup lang="ts">
withDefaults(defineProps<{ size?: number | string }>(), { size: 18 })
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
    <path d="M10 3h4M10.5 3v4.5L8.6 10A3 3 0 0 0 8 11.8V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-7.2a3 3 0 0 0-.6-1.8L13.5 7.5V3" />
    <path d="M8 14h8" />
  </svg>
</template>
