<script setup lang="ts">
defineProps<{ title: string, description: string }>()
</script>

<template>
  <div
    class="flex items-center gap-3.5 rounded-card bg-warning-bg px-4 py-4 md:px-[18px]"
    role="status"
  >
    <span class="grid size-10 shrink-0 place-items-center rounded-sm bg-surface text-warning">
      <IconAlertTriangle />
    </span>
    <div class="min-w-0">
      <p class="text-h3 leading-[1.3] text-warning">
        {{ title }}
      </p>
      <p class="mt-0.5 text-table leading-[1.4] text-warning">
        {{ description }}
      </p>
    </div>
  </div>
</template>
