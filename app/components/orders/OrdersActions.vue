<script setup lang="ts">
/**
 * The buttons the API allows on an order (its `actions`). Not connected yet: greyed out,
 * with one amber "Coming soon" tag on the row.
 */
withDefaults(defineProps<{ actions: string[], type: 'delivery' | 'pickup', size?: 'md' | 'lg' }>(), { size: 'md' })
</script>

<template>
  <div
    v-if="actions.length"
    class="relative flex gap-2.5"
  >
    <BaseButton
      v-for="action in actions"
      :key="action"
      :size="size"
      disabled
      class="min-w-0 flex-1 px-3"
    >
      <span class="truncate">{{ actionLabel(action, type) }}</span>
    </BaseButton>
    <BaseTag
      tone="warning"
      size="sm"
      class="absolute -top-2 right-2"
    >
      Coming soon
    </BaseTag>
  </div>
</template>
