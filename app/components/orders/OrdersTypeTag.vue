<script setup lang="ts">
/** "Delivery" (blue, bike) or "Pickup" (purple, bag). */
withDefaults(defineProps<{ type: 'delivery' | 'pickup', size?: 'sm' | 'md' }>(), { size: 'md' })
</script>

<template>
  <BaseTag
    :tone="type === 'delivery' ? 'info' : 'purple'"
    :size="size"
  >
    <IconBike
      v-if="type === 'delivery'"
      :size="size === 'sm' ? 11 : 13"
    />
    <IconShoppingBag
      v-else
      :size="size === 'sm' ? 11 : 13"
    />
    {{ type === 'delivery' ? 'Delivery' : 'Pickup' }}
  </BaseTag>
</template>
