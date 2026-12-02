<script setup lang="ts">
/**
 * Contact card on Help & support. Phones: icon beside the title (compact row) with the button below.
 * From `md`: icon on top, as in the design.
 */
withDefaults(defineProps<{ title: string, text: string, href: string, external?: boolean }>(), { external: false })
</script>

<template>
  <li class="flex flex-col rounded-card border border-line bg-surface p-4 sm:p-5 md:p-6">
    <div class="flex items-start gap-3.5 md:block">
      <span class="shrink-0">
        <slot name="icon" />
      </span>
      <div class="min-w-0">
        <h2 class="text-[16px] font-bold leading-[1.3] text-ink md:mt-3.5 md:text-[17px]">
          {{ title }}
        </h2>
        <p class="mt-1 text-sm leading-[1.5] text-soft md:mt-1.5 md:text-[15px]">
          {{ text }}
        </p>
      </div>
    </div>
    <a
      :href="href"
      :target="external ? '_blank' : undefined"
      :rel="external ? 'noopener' : undefined"
      class="mt-4 flex h-12 w-full items-center truncate rounded-input bg-g-50 px-5 text-[16px] font-bold text-g-700 transition-colors hover:bg-g-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-g-500/30 md:mt-auto md:h-14"
    >
      <slot />
      <span
        v-if="external"
        class="sr-only"
      > (opens in a new tab)</span>
    </a>
  </li>
</template>
