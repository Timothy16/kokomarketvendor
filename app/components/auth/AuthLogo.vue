<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'dark' | 'light' }>(), { tone: 'dark' })
</script>

<template>
  <div class="flex items-center gap-2.5">
    <!-- The logo is its own green tile (cropped from /images/vendor-logo.png). -->
    <NuxtImg
      src="/images/vendor-logo-mark.png"
      alt=""
      width="40"
      height="40"
      class="size-10 shrink-0 rounded-input"
    />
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
