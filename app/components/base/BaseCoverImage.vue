<script setup lang="ts">
/**
 * Shop cover photo filling its box, with a store-icon tile when there is none or it fails to load.
 * Files from our API (/api/…, sent with the login cookies through the proxy) and upload previews
 * (blob:) load as a plain img: @nuxt/image would try to resize them from disk and fail.
 */
const props = withDefaults(defineProps<{
  src: string
  width: number
  height: number
  alt?: string
  iconSize?: number
}>(), { alt: '', iconSize: 28 })

const { failed, imageRef, onError } = useImageFallback(() => props.src)
const plain = computed(() => props.src.startsWith('blob:') || props.src.startsWith('/api/'))
</script>

<template>
  <img
    v-if="src && plain && !failed"
    ref="imageRef"
    :src="src"
    :alt="alt"
    class="size-full object-cover"
    @error="onError"
  >
  <NuxtImg
    v-else-if="src && !failed"
    ref="imageRef"
    :src="src"
    :alt="alt"
    :width="width"
    :height="height"
    densities="x1 x2"
    fit="cover"
    class="size-full object-cover"
    @error="onError"
  />
  <span
    v-else
    class="grid size-full place-items-center text-g-500"
    aria-hidden="true"
  ><IconStore :size="iconSize" /></span>
</template>
