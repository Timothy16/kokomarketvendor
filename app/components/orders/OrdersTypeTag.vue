<script setup lang="ts">
/** "Delivery" (blue, bike) or "Pickup" (purple, bag). */
withDefaults(defineProps<{ type: 'Delivery' | 'Pickup', size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <BaseTag
    :tone="type === 'Delivery' ? 'info' : 'purple'"
    :size="size"
  >
    <IconBike
      v-if="type === 'Delivery'"
      :size="size === 'sm' ? 11 : 13"
    />
    <IconShoppingBag
      v-else
      :size="size === 'sm' ? 11 : 13"
    />
    {{ type }}
  </BaseTag>
</template>
