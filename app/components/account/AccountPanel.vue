<script setup lang="ts">
/**
 * White status card used by every signed-in status page
 * (under review, documents, not approved, suspended, approved).
 */
withDefaults(
  defineProps<{
    title: string
    description?: string
    /** lg = 30px title (review, approved); md = 26px (documents, problems). */
    size?: 'lg' | 'md'
  }>(),
  { description: '', size: 'md' },
)
</script>

<template>
  <section class="rounded-panel border border-line bg-surface px-5 py-6 md:px-9 md:py-8">
    <slot name="tag" />
    <h1
      class="mt-4 font-extrabold leading-[1.15] text-ink"
      :class="size === 'lg'
        ? 'text-[24px] tracking-[-0.035em] md:text-kpi md:leading-[1.15]'
        : 'text-[22px] tracking-[-0.03em] md:text-h2 md:leading-[1.15]'"
    >
      {{ title }}
    </h1>
    <p
      v-if="description"
      class="mt-2.5 text-body leading-[1.5] text-soft md:text-[15.5px]"
    >
      {{ description }}
    </p>
    <slot />
    <div
      v-if="$slots.actions"
      class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"
    >
      <slot name="actions" />
    </div>
  </section>
</template>
