<script setup lang="ts">
/** Item photo, or a placeholder tile (meal: utensils, grocery: basket) until a photo is added. Size it with a class. */
const props = withDefaults(defineProps<{ src?: string, kind?: 'meal' | 'grocery', alt?: string }>(), { src: '', kind: 'meal', alt: '' })
const { failed, onError, imageRef } = useImageFallback(() => props.src)
</script>

<template>
  <span class="relative grid shrink-0 place-items-center overflow-hidden bg-chip text-faint">
    <img
      v-if="src && !failed"
      ref="imageRef"
      :src="src"
      :alt="alt"
      class="absolute inset-0 size-full object-cover"
      @error="onError"
    >
    <template v-else>
      <IconBasket
        v-if="kind === 'grocery'"
        class="size-[38%]"
      />
      <IconUtensils
        v-else
        class="size-[38%]"
      />
    </template>
  </span>
</template>
