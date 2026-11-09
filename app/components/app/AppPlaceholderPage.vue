<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    backTo?: string
    backLabel?: string
    /** Inside the vendor app shell (sidebar + top bar) instead of a full page. */
    embedded?: boolean
  }>(),
  { backTo: '', backLabel: '', embedded: false },
)
useSeoMeta({ title: () => `${props.title} · Koko Market for Business` })
if (props.embedded) useVendorTitle(() => props.title)
</script>

<!-- Stand-in for pages that are not designed yet, so links don't 404. -->
<template>
  <div
    class="grid place-items-center"
    :class="embedded ? 'py-10 md:py-16' : 'min-h-dvh bg-app px-5'"
  >
    <section class="w-full max-w-[560px] rounded-panel border border-line bg-surface p-6 text-center sm:p-8">
      <BaseTag tone="warning">
        Coming soon
      </BaseTag>
      <component
        :is="embedded ? 'h2' : 'h1'"
        class="mt-3 text-h2 leading-[1.15] text-ink"
      >
        {{ title }}
      </component>
      <p class="mt-2 text-body text-soft">
        This page is not ready yet.
      </p>
      <BaseButton
        class="mt-6"
        variant="light"
        :to="backTo || (embedded ? '/dashboard' : '/login')"
        block
      >
        {{ backLabel || (embedded ? 'Back to overview' : 'Back') }}
      </BaseButton>
    </section>
  </div>
</template>
