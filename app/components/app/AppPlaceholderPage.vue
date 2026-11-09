<script setup lang="ts">
const props = defineProps<{ title: string, backTo?: string, backLabel?: string }>()
useSeoMeta({ title: () => `${props.title} · Koko Market for Business` })
</script>

<!-- Stand-in for pages that are not designed yet, so links don't 404. -->
<template>
  <div class="grid min-h-dvh place-items-center bg-app px-5">
    <section class="w-full max-w-[560px] rounded-panel border border-line bg-surface p-8 text-center">
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
      <h1 class="mt-3 text-h2 leading-[1.15] text-ink">
        {{ title }}
      </h1>
      <p class="mt-2 text-body text-soft">
        This page is not ready yet.
      </p>
      <BaseButton
        class="mt-6"
        variant="light"
        :to="backTo ?? '/login'"
        block
      >
        {{ backLabel ?? 'Back' }}
      </BaseButton>
    </section>
  </div>
</template>
