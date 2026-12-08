<script setup lang="ts">
import type { BankAccount, Currency, KesMethod } from '~/composables/useRegistration'

/**
 * "Change" panel on the Payout step.
 * KES: choose M-Pesa (any Kenyan number) or a Kenyan bank account. NGN: a Nigerian bank account.
 * Edits a copy and only saves on "Save".
 */
const props = withDefaults(defineProps<{
  currency: Currency
  kesMethod: KesMethod
  mpesaPhone: string
  kenyanBank: BankAccount
  nigerianBank: BankAccount
  /** Ways to be paid in KES; the M-Pesa / bank choice hides when there's only one. */
  kesMethods?: readonly KesMethod[]
}>(), { kesMethods: () => ['mpesa', 'bank'] })

const emit = defineEmits<{
  save: [value: { kesMethod: KesMethod, mpesaPhone: string, kenyanBank: BankAccount, nigerianBank: BankAccount }]
}>()

const open = defineModel<boolean>('open', { default: false })

const method = ref<KesMethod>('mpesa')
const phone = ref('')
const bank = ref<BankAccount>({ bank: '', accountNumber: '', accountName: '' })
const errors = ref<Record<string, string>>({})

const isNaira = computed(() => props.currency === 'NGN')
const showBank = computed(() => isNaira.value || method.value === 'bank')
const banks = computed(() => (isNaira.value ? NIGERIAN_BANKS : KENYAN_BANKS))
const oneKesMethod = computed(() => props.kesMethods.length === 1)
const title = computed(() => {
  if (isNaira.value) return 'Your Nigerian bank account'
  if (oneKesMethod.value && props.kesMethods[0] === 'mpesa') return 'Your M-Pesa number'
  return 'Where should we pay you?'
})
const description = computed(() => {
  if (isNaira.value) return 'Naira payouts go to a Nigerian bank account. The name must match your business or your ID.'
  if (oneKesMethod.value && props.kesMethods[0] === 'mpesa') return 'We pay in Kenyan shillings, straight to this M-Pesa number.'
  return 'M-Pesa or a Kenyan bank account, paid in Kenyan shillings.'
})

// Fresh copy each time the panel opens.
watch(open, (value) => {
  if (!value) return
  method.value = props.kesMethods.includes(props.kesMethod) ? props.kesMethod : props.kesMethods[0] ?? 'mpesa'
  phone.value = props.mpesaPhone
  bank.value = { ...(isNaira.value ? props.nigerianBank : props.kenyanBank) }
  errors.value = {}
})

function onSave() {
  errors.value = showBank.value
    ? validateBankAccount(bank.value, isNaira.value ? 'Nigeria' : 'Kenya')
    : isKenyanMobile(phone.value) ? {} : { phone: 'Enter a Kenyan mobile number, like 712 345 678.' }
  const first = Object.keys(errors.value)[0]
  if (first) {
    document.getElementById(`payout-panel-${first}`)?.focus()
    return
  }
  emit('save', {
    kesMethod: isNaira.value ? props.kesMethod : method.value,
    mpesaPhone: !isNaira.value && method.value === 'mpesa' ? phone.value : props.mpesaPhone,
    kenyanBank: !isNaira.value && method.value === 'bank' ? { ...bank.value } : props.kenyanBank,
    nigerianBank: isNaira.value ? { ...bank.value } : props.nigerianBank,
  })
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="title"
    :description="description"
  >
    <div
      class="flex flex-col gap-4"
      @keydown.enter.prevent="onSave"
    >
      <fieldset v-if="!isNaira && !oneKesMethod">
        <legend class="sr-only">
          Payout method
        </legend>
        <div class="grid grid-cols-2 gap-3">
          <RegisterRadioCard
            v-model="method"
            name="payout-panel-method"
            value="mpesa"
            :indicator="false"
            class="h-[60px]"
          >
            <span class="grid size-8 shrink-0 place-items-center rounded-sm bg-pay-mpesa text-white">
              <IconPhone :size="17" />
            </span>
            <span class="text-[15px] font-bold text-ink">M-Pesa</span>
          </RegisterRadioCard>
          <RegisterRadioCard
            v-model="method"
            name="payout-panel-method"
            value="bank"
            :indicator="false"
            class="h-[60px]"
          >
            <span class="grid size-8 shrink-0 place-items-center rounded-sm bg-chip text-ink">
              <IconBank :size="17" />
            </span>
            <span class="text-[15px] font-bold text-ink">Bank account</span>
          </RegisterRadioCard>
        </div>
      </fieldset>

      <BasePhoneInput
        v-if="!showBank"
        id="payout-panel-phone"
        v-model="phone"
        label="M-Pesa number"
        :error="errors.phone"
      />

      <template v-else>
        <BaseSelect
          id="payout-panel-bank"
          v-model="bank.bank"
          label="Bank"
          placeholder="Choose your bank"
          :options="banks"
          :error="errors.bank"
        />
        <BaseInput
          id="payout-panel-accountNumber"
          v-model="bank.accountNumber"
          label="Account number"
          inputmode="numeric"
          autocomplete="off"
          :maxlength="isNaira ? 10 : 16"
          :hint="isNaira ? '10 digits (NUBAN)' : ''"
          :error="errors.accountNumber"
        />
        <BaseInput
          id="payout-panel-accountName"
          v-model="bank.accountName"
          label="Account name"
          autocomplete="off"
          autocapitalize="characters"
          hint="The name must match your business or your ID."
          :error="errors.accountName"
        />
      </template>
    </div>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[108px] shrink-0 sm:w-36"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        @click="onSave"
      >
        Save
      </BaseButton>
    </template>
  </BaseModal>
</template>
