<script setup lang="ts">
import type { PayoutFrequency } from '~/composables/useRegistration'

/** "How often?": payout frequency cards. Used on the sign-up Payout step and in "Add a shop". */
const props = withDefaults(defineProps<{
  name: string
  options: readonly { value: PayoutFrequency, title: string, description: string, tag?: string }[]
  /** In narrow places (the shop panel) the cards stack. */
  narrow?: boolean
}>(), { narrow: false })

const model = defineModel<PayoutFrequency>({ required: true })

// Keep the choice on one that's offered.
watch(() => props.options, (list) => {
  if (list.length && !list.some(f => f.value === model.value)) model.value = list[0]!.value
}, { immediate: true })
</script>

<template>
  <fieldset>
    <legend class="mb-[7px] text-label leading-[normal] text-ink">
      How often?
    </legend>
    <div
      class="grid grid-cols-1 gap-3"
      :class="{ 'sm:grid-cols-2': !narrow }"
    >
      <RegisterRadioCard
        v-for="option in options"
        :key="option.value"
        v-model="model"
        :name="name"
        :value="option.value"
        class="py-3.5 sm:min-h-[62px]"
      >
        <span class="min-w-0 flex-1">
          <span class="flex flex-wrap items-center gap-2 text-[15px] font-bold leading-[1.3] text-ink">
            {{ option.title }}
            <BaseTag
              v-if="option.tag"
              tone="brand"
              size="sm"
            >{{ option.tag }}</BaseTag>
          </span>
          <span
            v-if="option.description"
            class="mt-0.5 block text-caption leading-[1.35] text-soft"
          >{{ option.description }}</span>
        </span>
      </RegisterRadioCard>
    </div>
  </fieldset>
</template>
