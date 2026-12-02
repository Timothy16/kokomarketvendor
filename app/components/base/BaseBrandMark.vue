<script setup lang="ts">
/**
 * Logo image with a lettered fallback, used for M-Pesa, banks and store logos.
 * Shows initials until the image file exists and loads.
 */
type Size = 'sm' | 'md' | 'lg' | 'xl'

const props = withDefaults(
  defineProps<{
    name: string
    src?: string
    size?: Size
    shape?: 'circle' | 'tile'
  }>(),
  { src: '', size: 'md', shape: 'tile' },
)

const { failed, imageRef, onError } = useImageFallback(() => props.src)

const initials = computed(() =>
  props.name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0]?.toUpperCase())
    .join(''),
)

const sizeClass: Record<Size, string> = {
  sm: 'size-[22px] text-[8px]',
  md: 'size-9 text-[11px]',
  // Payout method logos: 40 with 12 radius, as exported from Figma.
  lg: 'size-10 text-xs',
  // Shop logo on Settings → Shop profile.
  xl: 'size-[88px] text-lg sm:size-[104px]',
}
</script>

<template>
  <span
    class="grid shrink-0 place-items-center overflow-hidden bg-chip font-bold text-soft"
    :class="[sizeClass[size], shape === 'circle' ? 'rounded-full' : size === 'lg' ? 'rounded-input' : 'rounded-sm']"
  >
    <img
      v-if="src && !failed"
      ref="imageRef"
      :src="src"
      :alt="`${name} logo`"
      class="size-full object-contain"
      @error="onError"
    >
    <span
      v-else
      aria-hidden="true"
    >{{ initials }}</span>
  </span>
</template>
