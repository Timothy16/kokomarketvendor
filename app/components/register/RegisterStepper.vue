<script setup lang="ts">
import { REGISTER_STEPS, type RegisterStepKey } from '~/composables/useRegistration'

const props = defineProps<{ current: RegisterStepKey }>()

const currentIndex = computed(() => REGISTER_STEPS.findIndex(s => s.key === props.current))
const currentStep = computed(() => REGISTER_STEPS[currentIndex.value]!)
</script>

<template>
  <nav aria-label="Registration progress">
    <!-- Full stepper: wide screens -->
    <ol class="hidden items-center gap-3 xl:flex">
      <li
        v-for="(step, i) in REGISTER_STEPS"
        :key="step.key"
        class="flex items-center gap-3"
      >
        <span
          v-if="i > 0"
          class="h-0.5 w-[18px] rounded-full"
          :class="i <= currentIndex ? 'bg-g-500' : 'bg-line'"
          aria-hidden="true"
        />
        <span
          class="flex items-center gap-[9px]"
          :aria-current="i === currentIndex ? 'step' : undefined"
        >
          <span
            class="grid size-7 place-items-center rounded-full border text-caption font-bold leading-none"
            :class="i < currentIndex
              ? 'border-g-500 bg-g-500 text-white'
              : i === currentIndex
                ? 'border-g-500 bg-g-50 text-g-700'
                : 'border-field text-faint'"
          >
            <IconCheck
              v-if="i < currentIndex"
              :size="13"
            />
            <span v-else>{{ i + 1 }}</span>
          </span>
          <span
            class="text-table font-semibold leading-[normal]"
            :class="i < currentIndex ? 'text-ink' : i === currentIndex ? 'text-g-700' : 'text-faint'"
          >
            {{ step.label }}
            <span
              v-if="i < currentIndex"
              class="sr-only"
            >(done)</span>
          </span>
        </span>
      </li>
    </ol>

    <!-- Compact stepper: phones, tablets and narrow desktops -->
    <div class="xl:hidden">
      <p class="text-label leading-[normal] text-soft">
        Step {{ currentIndex + 1 }} of {{ REGISTER_STEPS.length }} ·
        <span class="text-g-700">{{ currentStep.label }}</span>
      </p>
      <div
        class="mt-2.5 grid grid-cols-5 gap-[5px]"
        aria-hidden="true"
      >
        <span
          v-for="(step, i) in REGISTER_STEPS"
          :key="step.key"
          class="h-1 rounded-full"
          :class="i <= currentIndex ? 'bg-g-500' : 'bg-line'"
        />
      </div>
    </div>
  </nav>
</template>
