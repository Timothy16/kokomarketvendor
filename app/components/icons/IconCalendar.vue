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
    <rect
      x="4"
      y="5.5"
      width="16"
      height="14.5"
      rx="2.5"
    /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
  </svg>
</template>
