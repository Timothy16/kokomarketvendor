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
      x="4"
      y="4"
      width="6.5"
      height="6.5"
      rx="1.5"
    /><rect
      x="13.5"
      y="4"
      width="6.5"
      height="6.5"
      rx="1.5"
    /><rect
      x="4"
      y="13.5"
      width="6.5"
      height="6.5"
      rx="1.5"
    /><rect
      x="13.5"
      y="13.5"
      width="6.5"
      height="6.5"
      rx="1.5"
    />
  </svg>
</template>
