<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    tone?: 'dark' | 'light'
    /** Stagger step of the first item's entrance; omit for a static list. */
    enterStep?: number
  }>(),
  { tone: 'dark', enterStep: undefined },
)

const step = (i: number) => (props.enterStep === undefined ? undefined : props.enterStep + i)
</script>

<template>
  <ul class="flex flex-col gap-[18px]">
    <AuthFeatureItem
      :tone="tone"
      :enter-step="step(0)"
      title="Orders on WhatsApp and SMS"
      description="Every new order reaches your phone, even when this page is closed."
    >
      <template #icon>
        <IconChat />
      </template>
    </AuthFeatureItem>
    <AuthFeatureItem
      :tone="tone"
      :enter-step="step(1)"
      title="You deliver, you set the fee"
      description="Use your own riders and charge your own delivery fee."
    >
      <template #icon>
        <IconBike />
      </template>
    </AuthFeatureItem>
    <AuthFeatureItem
      :tone="tone"
      :enter-step="step(2)"
      title="Paid once it arrives"
      description="Money for each order is released when the customer confirms."
    >
      <template #icon>
        <IconShieldCheck />
      </template>
    </AuthFeatureItem>
  </ul>
</template>
