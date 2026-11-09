<script setup lang="ts">
import type { TrackerStep } from '~/composables/useVendorAccount'

defineProps<{ steps: TrackerStep[] }>()
</script>

<template>
  <ol
    class="grid grid-cols-3"
    aria-label="Review progress"
  >
    <li
      v-for="(step, i) in steps"
      :key="step.title"
      class="relative pr-3"
      :aria-current="step.state === 'current' ? 'step' : undefined"
    >
      <!-- Connector to the next step: green once the next step has started. -->
      <span
        v-if="i < steps.length - 1"
        class="absolute left-7 right-0 top-[13px] h-0.5"
        :class="steps[i + 1]?.state === 'upcoming' ? 'bg-line' : 'bg-g-500'"
        aria-hidden="true"
      />
      <span
        class="relative grid size-7 place-items-center rounded-full"
        :class="{
          'bg-g-500 text-white': step.state === 'done',
          'border-2 border-g-500 bg-surface shadow-focus': step.state === 'current',
          'border-2 border-field bg-surface': step.state === 'upcoming',
        }"
        aria-hidden="true"
      >
        <IconCheck
          v-if="step.state === 'done'"
          :size="13"
        />
        <span
          v-else-if="step.state === 'current'"
          class="size-2.5 rounded-full bg-g-500"
        />
      </span>
      <p
        class="mt-3 text-label font-bold leading-[1.3] sm:text-body sm:leading-[1.3]"
        :class="step.state === 'upcoming' ? 'text-faint' : 'text-ink'"
      >
        {{ step.title }}
        <span class="sr-only">({{ step.state === 'done' ? 'done' : step.state === 'current' ? 'in progress' : 'not started' }})</span>
      </p>
      <p class="mt-1 text-xs leading-[1.35] text-soft sm:text-table">
        {{ step.detail }}
      </p>
    </li>
  </ol>
</template>
