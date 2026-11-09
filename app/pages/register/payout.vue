<script setup lang="ts">
import type { BankAccount, KesMethod } from '~/composables/useRegistration'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'How should we pay your shop? · Koko Market for Business' })

const { state, validatePayout } = useRegistration()
const payout = computed(() => state.value.payout)
const ownerName = computed(() => state.value.account.ownerName.trim())
const shopName = computed(() => state.value.shop.name.trim() || 'your shop')

// M-Pesa starts with the phone number from step 1.
if (!payout.value.mpesaPhone) payout.value.mpesaPhone = state.value.account.phone

const panelOpen = ref(false)
const errors = ref<Record<string, string>>({})
const submitted = ref(false)
const pending = ref(false)

/** What the "Pay to" card shows for the chosen currency and method. */
const payTo = computed(() => {
  const p = payout.value
  if (p.currency === 'NGN') {
    const b = p.nigerianBank
    return b.bank
      ? { kind: 'bank' as const, title: `${b.bank} · ${maskAccountNumber(b.accountNumber)}`, detail: `Account name ${b.accountName.toUpperCase()}` }
      : null
  }
  if (p.kesMethod === 'bank') {
    const b = p.kenyanBank
    return b.bank
      ? { kind: 'bank' as const, title: `${b.bank} · ${maskAccountNumber(b.accountNumber)}`, detail: `Account name ${b.accountName.toUpperCase()}` }
      : null
  }
  return isKenyanMobile(p.mpesaPhone)
    ? {
        kind: 'mpesa' as const,
        title: `M-Pesa · ${formatKenyanMobile(p.mpesaPhone)}`,
        // TODO: show the name M-Pesa returns for the number once the API exists.
        detail: ownerName.value ? `Registered to ${ownerName.value.toUpperCase()}` : 'Kenyan shillings, straight to your phone',
      }
    : null
})

watch(payout, () => {
  if (submitted.value) errors.value = validatePayout()
}, { deep: true })

function onPanelSave(value: { kesMethod: KesMethod, mpesaPhone: string, kenyanBank: BankAccount, nigerianBank: BankAccount }) {
  Object.assign(payout.value, value)
}

async function onSubmit() {
  submitted.value = true
  errors.value = validatePayout()
  if (errors.value.payTo) {
    document.getElementById('payout-payTo')?.focus()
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
      <fieldset>
        <legend class="mb-[7px] text-label leading-[normal] text-ink">
          Currency
        </legend>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <RegisterRadioCard
            v-for="currency in CURRENCIES"
            :key="currency.code"
            v-model="payout.currency"
            name="payout-currency"
            :value="currency.code"
            :indicator="false"
            class="h-14"
          >
            <BaseFlag :country="currency.country" />
            <span class="text-[15px] font-bold text-ink">{{ currency.code }}</span>
            <span class="ml-auto truncate text-caption text-soft">{{ currency.name }}</span>
          </RegisterRadioCard>
        </div>
      </fieldset>

      <div>
        <p
          id="payout-payTo-label"
          class="mb-[7px] text-label leading-[normal] text-ink"
        >
          Pay to
        </p>
        <div
          id="payout-payTo"
          tabindex="-1"
          role="group"
          aria-labelledby="payout-payTo-label"
          :aria-describedby="errors.payTo ? 'payout-payTo-error' : undefined"
          class="flex items-center gap-3 rounded-card border px-4 py-3.5 outline-none sm:gap-3.5 sm:px-5 sm:py-4"
          :class="errors.payTo ? 'border-danger-solid' : payTo ? 'border-[1.5px] border-g-500' : 'border-dashed border-field'"
        >
          <span
            class="grid size-10 shrink-0 place-items-center rounded-input"
            :class="payTo?.kind === 'mpesa' ? 'bg-pay-mpesa text-white' : 'bg-chip text-ink'"
          >
            <IconPhone v-if="payTo?.kind === 'mpesa'" />
            <IconBank v-else />
          </span>
          <div class="min-w-0 flex-1">
            <template v-if="payTo">
              <p class="break-words text-[15px] font-bold leading-[1.3] text-ink">
                {{ payTo.title }}
              </p>
              <p class="mt-0.5 truncate text-caption text-soft">
                {{ payTo.detail }}
              </p>
            </template>
            <template v-else>
              <p class="text-[15px] font-bold leading-[1.3] text-ink">
                {{ payout.currency === 'NGN' ? 'Add a Nigerian bank account' : 'Add where we should pay you' }}
              </p>
              <p class="mt-0.5 text-caption text-soft">
                {{ payout.currency === 'NGN' ? 'Naira payouts go to a bank account' : 'M-Pesa or a bank account' }}
              </p>
            </template>
          </div>
          <button
            type="button"
            class="-m-1 shrink-0 rounded-sm p-1 text-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
            aria-haspopup="dialog"
            @click="panelOpen = true"
          >
            {{ payTo ? 'Change' : 'Add' }}
            <span class="sr-only">payout account</span>
          </button>
        </div>
        <p
          v-if="errors.payTo"
          id="payout-payTo-error"
          class="mt-1.5 text-caption text-danger"
        >
          {{ errors.payTo }}
        </p>
      </div>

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

    <RegisterPayoutPanel
      v-model:open="panelOpen"
      :currency="payout.currency"
      :kes-method="payout.kesMethod"
      :mpesa-phone="payout.mpesaPhone"
      :kenyan-bank="payout.kenyanBank"
      :nigerian-bank="payout.nigerianBank"
      @save="onPanelSave"
    />
  </RegisterShell>
</template>
