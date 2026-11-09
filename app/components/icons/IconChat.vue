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
    <path d="M3 15L3.975 12C3.21551 10.7456 2.94169 9.25648 3.20528 7.81396C3.46886 6.37143 4.2516 5.07538 5.40562 4.17062C6.55964 3.26586 8.00505 2.81504 9.4688 2.90333C10.9325 2.99162 12.3133 3.6129 13.3502 4.64981C14.3871 5.68671 15.0084 7.06745 15.0967 8.5312C15.185 9.99495 14.7341 11.4404 13.8294 12.5944C12.9246 13.7484 11.6286 14.5311 10.186 14.7947C8.74352 15.0583 7.2544 14.7845 6 14.025L3 15Z" />
    <path d="M6.75 7.125C6.75 9.375 8.625 11.25 10.875 11.25L11.625 10.125L10.125 9.375L9.375 10.125C8.625 9.75 7.875 9 7.5 8.25L8.25 7.5L7.5 6L6.75 7.125Z" />
  </svg>
</template>
