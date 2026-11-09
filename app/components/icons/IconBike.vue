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
    <path d="M6.375 12.75C6.375 13.9926 5.36764 15 4.125 15C2.88236 15 1.875 13.9926 1.875 12.75C1.875 11.5074 2.88236 10.5 4.125 10.5C5.36764 10.5 6.375 11.5074 6.375 12.75Z" />
    <path d="M16.125 12.75C16.125 13.9926 15.1176 15 13.875 15C12.6324 15 11.625 13.9926 11.625 12.75C11.625 11.5074 12.6324 10.5 13.875 10.5C15.1176 10.5 16.125 11.5074 16.125 12.75Z" />
    <path d="M9 4.5H11.25L12.375 7.5L10.125 12.75H6.375M12.375 7.5H9.75H9.375H6.75L4.125 12.75" />
  </svg>
</template>
