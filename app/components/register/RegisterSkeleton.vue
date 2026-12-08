<script setup lang="ts">
/** Grey placeholder blocks while a step's choices load. */
withDefaults(defineProps<{ rows?: number, rowClass?: string }>(), { rows: 3, rowClass: 'h-14' })
</script>

<template>
  <div
    class="flex flex-col gap-3"
    aria-busy="true"
    aria-label="Loading"
  >
    <span
      v-for="n in rows"
      :key="n"
      class="block animate-pulse rounded-card bg-chip"
      :class="rowClass"
    />
  </div>
</template>
