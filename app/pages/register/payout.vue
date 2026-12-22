<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'How should we pay your shop? · Koko Market for Business' })

const { state, validatePayout } = useRegistration()
const { options, optionsError } = useOnboarding()
const payout = computed(() => state.value.payout)
const ownerName = computed(() => state.value.account.ownerName.trim())
const shopName = computed(() => state.value.shop.name.trim() || 'your shop')

// M-Pesa starts with the phone number from step 1.
if (!payout.value.mpesaPhone) payout.value.mpesaPhone = state.value.account.phone

const { currencies, kesMethods, frequencies } = usePayoutChoices(() => options.data.value)

const errors = ref<Record<string, string>>({})
const submitted = ref(false)

watch(payout, () => {
  if (submitted.value) errors.value = validatePayout()
}, { deep: true })

async function onSubmit() {
  submitted.value = true
  errors.value = validatePayout()
  if (errors.value.payTo) {
    document.getElementById('payout-account-payTo')?.focus()
    return
  }
  // Saved with everything else on "Submit for review".
  await navigateTo('/register/review')
}
</script>

<template>
  <RegisterShell
    step="payout"
    :title="`How should we pay ${shopName}?`"
    subtitle="Each shop can be paid to a different account."
    back-to="/register/shop"
    continue-label="Save and continue"
    @submit="onSubmit"
  >
    <RegisterLoadProblem
      v-if="optionsError"
      :message="optionsError"
      @retry="options.refresh()"
    />
    <RegisterSkeleton
      v-else-if="!options.data.value"
      :rows="3"
      row-class="h-[72px]"
    />
    <div
      v-else
      class="flex flex-col gap-5 sm:gap-6"
    >
      <RegisterPayoutAccount
        id="payout-account"
        v-model="state.payout"
        :owner-name="ownerName"
        :error="errors.payTo"
        :currencies="currencies"
        :kes-methods="kesMethods"
      />

      <RegisterPayoutFrequency
        v-model="state.payout.frequency"
        name="payout-frequency"
        :options="frequencies"
      />
    </div>
  </RegisterShell>
</template>
