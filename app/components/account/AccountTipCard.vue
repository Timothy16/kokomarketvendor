<script setup lang="ts">
defineProps<{ title: string, description: string }>()
</script>

<template>
  <li class="rounded-card border border-line bg-surface p-[18px] pb-5">
    <span class="grid size-[38px] place-items-center rounded-sm bg-g-50 text-g-700">
      <slot name="icon" />
    </span>
    <h3 class="mt-3.5 text-h3 leading-[1.3] text-ink">
      {{ title }}
    </h3>
    <p class="mt-1 text-table leading-[1.4] text-soft">
      {{ description }}
    </p>
  </li>
</template>
