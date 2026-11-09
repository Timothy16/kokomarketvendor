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
    <rect
      x="3.5"
      y="6"
      width="17"
      height="13"
      rx="2.5"
    /><path d="M3.5 9.5h17" /><path d="M15.5 14h1.5" /><path d="M6 6l9-2.5 1 2.5" />
  </svg>
</template>
