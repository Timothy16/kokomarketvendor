<script setup lang="ts">
import type { RegisterStepKey } from '~/composables/useRegistration'

withDefaults(
  defineProps<{
    step: RegisterStepKey
    title: string
    subtitle: string
    continueLabel?: string
    backTo?: string
    loading?: boolean
    /** Greys out the continue button, e.g. until both codes are verified. */
    continueDisabled?: boolean
  }>(),
  { continueLabel: 'Continue', backTo: '', loading: false, continueDisabled: false },
)

const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <div class="flex flex-1 flex-col">
    <AuthTopBar
      prompt="Already registered?"
      link-label="Log in"
      to="/login"
    />

    <form
      class="flex flex-1 flex-col"
      novalidate
      @submit.prevent="emit('submit')"
    >
      <main class="flex flex-1 justify-center px-5 pt-6 md:px-10 lg:px-8 lg:pt-[30px] xl:px-0">
        <div class="w-full max-w-auth-form">
          <RegisterStepper :current="step" />

          <h1 class="mt-7 text-page-title leading-[1.12] text-ink md:text-h1 md:leading-[1.12] xl:mt-[34px]">
            {{ title }}
          </h1>
          <p class="mt-2 text-body text-soft md:text-[15.5px] md:leading-normal">
            {{ subtitle }}
          </p>

          <div class="mt-7">
            <slot />
          </div>
        </div>
      </main>

      <!-- Footer: sticky on phones, pinned to the bottom of the card on desktop -->
      <div
        class="sticky bottom-0 mt-8 border-t border-line bg-surface px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 md:static md:border-0 md:px-10 md:pb-10 md:pt-0 lg:px-8 xl:px-0"
      >
        <div class="mx-auto flex w-full max-w-auth-form gap-3">
          <BaseButton
            v-if="backTo"
            variant="secondary"
            :to="backTo"
            class="w-[108px] shrink-0 sm:w-40"
          >
            Back
          </BaseButton>
          <BaseButton
            type="submit"
            :loading="loading"
            :disabled="continueDisabled"
            class="flex-1"
          >
            {{ continueLabel }}
            <IconArrowRight
              v-if="!loading"
              class="-mr-1"
            />
          </BaseButton>
        </div>
      </div>
    </form>
  </div>
</template>
