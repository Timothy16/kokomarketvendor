<script setup lang="ts">
import type { BankAccount, Currency, KesMethod, PayoutAccountDraft } from '~/composables/useRegistration'

/**
 * Currency (KES / NGN) and the "Pay to" card with its Change panel.
 * Used on the registration Payout step and in "Add a shop" for a different account.
 */
const props = withDefaults(
  defineProps<{
    id: string
    ownerName?: string
    error?: string
    /** In narrow places (the shop panel) the currency cards share the full width. */
    narrow?: boolean
    /** Currencies to offer; the picker hides when there's only one. */
    currencies?: readonly Currency[]
    /** Ways to be paid in KES. */
    kesMethods?: readonly KesMethod[]
  }>(),
  { ownerName: '', error: '', narrow: false, currencies: () => ['KES', 'NGN'], kesMethods: () => ['mpesa', 'bank'] },
)

const model = defineModel<PayoutAccountDraft>({ required: true })
const panelOpen = ref(false)
const currencyList = computed(() => CURRENCIES.filter(c => props.currencies.includes(c.code)))
const mpesaOnly = computed(() => model.value.currency === 'KES' && props.kesMethods.length === 1 && props.kesMethods[0] === 'mpesa')

// Keep the draft on a choice that's still offered.
watchEffect(() => {
  if (!props.currencies.includes(model.value.currency) && props.currencies[0]) model.value.currency = props.currencies[0]
  if (!props.kesMethods.includes(model.value.kesMethod) && props.kesMethods[0]) model.value.kesMethod = props.kesMethods[0]
})

const payTo = computed(() => describePayTo(model.value, props.ownerName))

function onPanelSave(value: { kesMethod: KesMethod, mpesaPhone: string, kenyanBank: BankAccount, nigerianBank: BankAccount }) {
  Object.assign(model.value, value)
}
</script>

<template>
  <div class="flex flex-col gap-5 sm:gap-6">
    <fieldset v-if="currencyList.length > 1">
      <legend class="mb-[7px] text-label leading-[normal] text-ink">
        Currency
      </legend>
      <div
        class="grid grid-cols-2 gap-3"
        :class="{ 'sm:grid-cols-3': !narrow }"
      >
        <RegisterRadioCard
          v-for="currency in currencyList"
          :key="currency.code"
          v-model="model.currency"
          :name="`${id}-currency`"
          :value="currency.code"
          :indicator="false"
          class="h-14"
        >
          <BaseFlag
            :country="currency.country"
            class="shrink-0"
          />
          <span class="text-[15px] font-bold text-ink">{{ currency.code }}</span>
          <span class="ml-auto truncate text-caption text-soft">{{ currency.name }}</span>
        </RegisterRadioCard>
      </div>
    </fieldset>

    <div>
      <p
        :id="`${id}-payTo-label`"
        class="mb-[7px] text-label leading-[normal] text-ink"
      >
        Pay to
      </p>
      <div
        :id="`${id}-payTo`"
        tabindex="-1"
        role="group"
        :aria-labelledby="`${id}-payTo-label`"
        :aria-describedby="error ? `${id}-payTo-error` : undefined"
        class="flex items-center gap-3 rounded-card border px-4 py-3.5 outline-none sm:gap-3.5 sm:px-5 sm:py-4"
        :class="error ? 'border-danger-solid' : payTo ? 'border-[1.5px] border-g-500' : 'border-dashed border-field'"
      >
        <span
          class="grid size-10 shrink-0 place-items-center rounded-input"
          :class="payTo?.kind === 'mpesa' ? 'bg-pay-mpesa text-white' : 'bg-chip text-ink'"
        >
          <IconPhone v-if="payTo?.kind === 'mpesa'" />
          <IconBank v-else />
        </span>
        <div
          class="min-w-0 flex-1"
        >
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
              {{ model.currency === 'NGN' ? 'Add a Nigerian bank account' : 'Add where we should pay you' }}
            </p>
            <p class="mt-0.5 text-caption text-soft">
              {{ model.currency === 'NGN' ? 'Naira payouts go to a bank account' : mpesaOnly ? 'Your M-Pesa number, in Kenyan shillings' : 'M-Pesa or a bank account' }}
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
        v-if="error"
        :id="`${id}-payTo-error`"
        class="mt-1.5 text-caption text-danger"
      >
        {{ error }}
      </p>
    </div>

    <RegisterPayoutPanel
      v-model:open="panelOpen"
      :currency="model.currency"
      :kes-method="model.kesMethod"
      :mpesa-phone="model.mpesaPhone"
      :kenyan-bank="model.kenyanBank"
      :nigerian-bank="model.nigerianBank"
      :kes-methods="kesMethods"
      @save="onPanelSave"
    />
  </div>
</template>
