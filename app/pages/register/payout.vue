<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'How should we pay your shop? · Koko Market for Business' })

const { state, validatePayout } = useRegistration()
const payout = computed(() => state.value.payout)
const ownerName = computed(() => state.value.account.ownerName.trim())
const shopName = computed(() => state.value.shop.name.trim() || 'your shop')

// M-Pesa starts with the phone number from step 1.
if (!payout.value.mpesaPhone) payout.value.mpesaPhone = state.value.account.phone

const errors = ref<Record<string, string>>({})
const submitted = ref(false)
const pending = ref(false)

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
  pending.value = true
  try {
    // TODO: connect API: save the shop's payout account and schedule.
    await new Promise(resolve => setTimeout(resolve, 600))
    await navigateTo('/register/review')
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <RegisterShell
    step="payout"
    :title="`How should we pay ${shopName}?`"
    subtitle="Each shop can be paid to a different account."
    back-to="/register/shop"
    continue-label="Save and continue"
    :loading="pending"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-5 sm:gap-6">
      <RegisterPayoutAccount
        id="payout-account"
        v-model="state.payout"
        :owner-name="ownerName"
        :error="errors.payTo"
      />

      <fieldset>
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          How often?
        </legend>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RegisterRadioCard
            v-for="option in PAYOUT_FREQUENCIES"
            :key="option.value"
            v-model="payout.frequency"
            name="payout-frequency"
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
              <span class="mt-0.5 block text-caption leading-[1.35] text-soft">{{ option.description }}</span>
            </span>
          </RegisterRadioCard>
        </div>
      </fieldset>
    </div>
  </RegisterShell>
</template>
