<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    title: string
    description: string
    tone?: 'dark' | 'light'
    /** Entrance stagger step (80ms each). Omit for no animation. */
    enterStep?: number
  }>(),
  { tone: 'dark', enterStep: undefined },
)

// Literal class names so Tailwind can see them.
const DELAYS = [
  'anim-delay-0', 'anim-delay-1', 'anim-delay-2', 'anim-delay-3',
  'anim-delay-4', 'anim-delay-5', 'anim-delay-6', 'anim-delay-7',
  'anim-delay-8', 'anim-delay-9', 'anim-delay-10', 'anim-delay-11',
  'anim-delay-12', 'anim-delay-13', 'anim-delay-14', 'anim-delay-15',
]

const tileMotion = computed(() =>
  props.enterStep === undefined ? '' : `motion-safe:animate-pop-in ${DELAYS[props.enterStep]}`,
)
const textMotion = computed(() =>
  props.enterStep === undefined ? '' : `motion-safe:animate-rise-in ${DELAYS[props.enterStep + 1]}`,
)
</script>

<template>
  <li class="flex items-start gap-3.5">
    <span
      class="grid size-9 shrink-0 place-items-center rounded-nav-admin"
      :class="[tone === 'dark' ? 'bg-g-700 text-g-300' : 'bg-g-50 text-g-500', tileMotion]"
    >
      <slot name="icon" />
    </span>
    <span
      class="min-w-0"
      :class="textMotion"
    >
      <span
        class="block text-body font-bold leading-[normal]"
        :class="tone === 'dark' ? 'text-white' : 'text-ink'"
      >{{ title }}</span>
      <span
        class="mt-0.5 block text-table leading-[1.45]"
        :class="tone === 'dark' ? 'max-w-[392px] text-muted-dark' : 'text-soft'"
      >{{ description }}</span>
    </span>
  </li>
</template>
