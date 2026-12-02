<script setup lang="ts">
/** White settings panel (rounded-card, 1px border-line) with an optional title and intro line. */
withDefaults(defineProps<{ title?: string, description?: string, tone?: 'plain' | 'tint' }>(), {
  title: '',
  description: '',
  tone: 'plain',
})
const titleId = useId()
</script>

<template>
  <section
    class="rounded-card border p-5 sm:p-6"
    :class="tone === 'tint' ? 'border-g-100 bg-g-25' : 'border-line bg-surface'"
    :aria-labelledby="title ? titleId : undefined"
  >
    <div
      v-if="title || $slots.action"
      class="flex items-start justify-between gap-4"
    >
      <h2
        v-if="title"
        :id="titleId"
        class="text-lg font-bold leading-[1.3] text-ink"
      >
        {{ title }}
      </h2>
      <slot name="action" />
    </div>
    <p
      v-if="description"
      class="mt-1.5 text-[15px] leading-[1.5] text-soft"
    >
      {{ description }}
    </p>
    <slot />
  </section>
</template>
