<script setup lang="ts">
import type { Currency, KesMethod, PayoutFrequency } from '~/composables/useRegistration'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'How should we pay your shop? · Koko Market for Business' })

const { state, validatePayout } = useRegistration()
const { options, optionsError } = useOnboarding()
const payout = computed(() => state.value.payout)
const ownerName = computed(() => state.value.account.ownerName.trim())
const shopName = computed(() => state.value.shop.name.trim() || 'your shop')

// M-Pesa starts with the phone number from step 1.
if (!payout.value.mpesaPhone) payout.value.mpesaPhone = state.value.account.phone

// Only what the API offers. Kenya only for now, so NGN stays hidden.
const SHOWN_CURRENCIES: Currency[] = ['KES']
const payoutOptions = computed(() => options.data.value?.payoutOptions ?? [])
const currencies = computed(() => SHOWN_CURRENCIES.filter(c => payoutOptions.value.some(o => o.currency === c)))
const kesMethods = computed(() => payoutOptions.value
  .filter(o => o.currency === 'KES' && (o.method === 'mpesa' || o.method === 'bank'))
  .map(o => o.method as KesMethod))

/** "How often?" choices from the API, with our titles and descriptions. */
const frequencies = computed(() => (options.data.value?.payoutFrequencies ?? []).map(value =>
  PAYOUT_FREQUENCIES.find(f => f.value === value)
  ?? { value: value as PayoutFrequency, title: value.charAt(0).toUpperCase() + value.slice(1), description: '', tag: undefined },
))
watch(frequencies, (list) => {
  if (list.length && !list.some(f => f.value === payout.value.frequency)) payout.value.frequency = list[0]!.value
}, { immediate: true })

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

      <fieldset>
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          How often?
        </legend>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RegisterRadioCard
            v-for="option in frequencies"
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
              <span
                v-if="option.description"
                class="mt-0.5 block text-caption leading-[1.35] text-soft"
              >{{ option.description }}</span>
            </span>
          </RegisterRadioCard>
        </div>
      </fieldset>
    </div>
  </RegisterShell>
</template>
