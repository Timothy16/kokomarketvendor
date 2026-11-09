<script setup lang="ts">
import type { PasswordStrength } from '~/composables/usePasswordStrength'

const props = defineProps<{ strength: PasswordStrength }>()

const barClass = computed(() => {
  switch (props.strength.level) {
    case 1: return 'bg-danger-solid'
    case 2: return 'bg-warning-solid'
    default: return 'bg-g-500'
  }
})

const textClass = computed(() => {
  switch (props.strength.level) {
    case 1: return 'text-danger'
    case 2: return 'text-warning'
    default: return 'text-success'
  }
})
</script>

<template>
  <div class="flex items-center gap-3.5">
    <div
      class="grid flex-1 grid-cols-4 gap-[5px]"
      aria-hidden="true"
    >
      <span
        v-for="n in 4"
        :key="n"
        class="h-1 rounded-full transition-colors duration-200"
        :class="n <= strength.level ? barClass : 'bg-line'"
      />
    </div>
    <p
      class="min-w-[44px] text-right text-xs font-semibold leading-[normal]"
      :class="textClass"
      aria-live="polite"
    >
      <span class="sr-only">Password strength: </span>{{ strength.label }}
    </p>
  </div>
</template>
