<script setup lang="ts">
const props = withDefaults(defineProps<{ tone?: 'dark' | 'light' }>(), { tone: 'dark' })

// On white (vendor app) the design uses a light tile with a green mark. Until that file
// is added to public/images/demo, fall back to the dark tile with the white mark.
const { failed, imageRef, onError } = useImageFallback('/images/demo/logo-mark-green.png')
const lightTile = computed(() => props.tone === 'light' && !failed.value)
</script>

<template>
  <div class="flex items-center gap-2.5">
    <span
      class="grid size-10 shrink-0 place-items-center rounded-input"
      :class="lightTile ? 'bg-g-50' : 'bg-g-700'"
    >
      <NuxtImg
        v-if="lightTile"
        ref="imageRef"
        src="/images/demo/logo-mark-green.png"
        alt=""
        width="22"
        height="22"
        class="size-[22px]"
        @error="onError"
      />
      <NuxtImg
        v-else
        src="/images/logo-mark.png"
        alt=""
        width="22"
        height="22"
        class="size-[22px]"
      />
    </span>
    <span class="flex flex-col pt-px">
      <span
        class="text-[19px] font-extrabold leading-[19px] tracking-[-0.03em]"
        :class="tone === 'dark' ? 'text-white' : 'text-ink'"
      >Koko Market</span>
      <span
        class="mt-1 text-[11.5px] font-bold uppercase leading-[normal] tracking-[0.08em]"
        :class="tone === 'dark' ? 'text-g-300' : 'text-g-700'"
      >for Business</span>
    </span>
  </div>
</template>
