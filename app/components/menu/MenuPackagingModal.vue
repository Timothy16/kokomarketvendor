<script setup lang="ts">
/** "Packaging fee": one fee per order, paid to the vendor in full. Saved with PUT /vendor/shops/{shopId}/packaging-fee. */
const open = defineModel<boolean>('open', { default: false })
const shop = useSettingsShop()
const packagingFee = usePackagingFee(shop)
/** Keeps the shop set-up checklist in step (it still reads the fee from the account). */
const { setPackagingFee } = useMenu(shop)
const { show } = useVendorToast()

const amount = ref('')
const charge = ref(true)
const error = ref('')
/** The API said no. */
const saveError = ref('')
const pending = ref(false)

watch(open, (value) => {
  if (!value) return
  const current = packagingFee.fee.value
  const saved = Number(current?.amount) || 0
  charge.value = !current?.configured || current.enabled
  amount.value = saved ? String(saved) : current?.configured ? '' : '100'
  error.value = ''
  saveError.value = ''
})

const fee = computed(() => (charge.value ? Math.max(0, Math.round(Number(amount.value.replace(/[^\d.]/g, '')) || 0)) : 0))

async function onSave() {
  if (charge.value && fee.value <= 0) {
    error.value = 'Enter the fee, or switch off "Charge a packaging fee".'
    return
  }
  if (pending.value) return
  error.value = ''
  saveError.value = ''
  pending.value = true
  // Switched off: keep the last amount, so it's there if they switch it back on.
  const sent = charge.value ? String(fee.value) : (packagingFee.fee.value?.amount ?? '0')
  const result = await packagingFee.save(charge.value, sent)
  pending.value = false
  if (!result.ok) {
    saveError.value = result.message
    return
  }
  setPackagingFee(fee.value)
  show(charge.value ? `Packaging fee saved: ${formatKsh(fee.value)} per order` : 'Packaging fee switched off')
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Packaging fee"
    :description="`For packs, foil and bags. Added once to every order from ${shop.name}.`"
  >
    <template #icon>
      <span
        class="mb-4 ml-2 mt-2 grid size-14 place-items-center rounded-full bg-g-50 text-g-700 ring-8 ring-g-25 sm:size-16"
        aria-hidden="true"
      >
        <IconShoppingBag :size="26" />
      </span>
    </template>

    <div :class="{ 'opacity-50': !charge }">
      <BaseInput
        id="packaging-fee"
        v-model="amount"
        label="Packaging fee per order"
        label-hidden
        inputmode="numeric"
        :disabled="!charge"
        :error="error"
        class="font-bold"
      >
        <template #leading>
          <span class="text-[15px] text-faint">KSh</span>
        </template>
      </BaseInput>
    </div>

    <dl class="mt-4 rounded-card bg-app px-4 text-[15px] sm:px-5">
      <div class="flex justify-between gap-4 border-b border-line py-3.5">
        <dt class="text-ink">
          Customer pays for packaging
        </dt>
        <dd class="shrink-0 text-ink">
          {{ formatKsh(fee) }}
        </dd>
      </div>
      <div class="flex justify-between gap-4 border-b border-line py-3.5">
        <dt class="text-ink">
          Koko's 5% or 10%
        </dt>
        <dd class="text-right text-ink">
          Not added to packaging
        </dd>
      </div>
      <div class="flex justify-between gap-4 py-3.5">
        <dt class="text-ink">
          You receive for packaging
        </dt>
        <dd class="shrink-0 font-bold text-g-700">
          {{ formatKsh(fee) }}
        </dd>
      </div>
    </dl>

    <div class="mb-4 mt-5 flex items-center justify-between gap-4">
      <span
        id="charge-packaging-label"
        class="text-[15px] text-ink"
      >Charge a packaging fee</span>
      <BaseSwitch
        v-model="charge"
        aria-labelledby="charge-packaging-label"
      />
    </div>
    <p
      v-if="saveError"
      class="mb-4 rounded-input bg-danger-bg px-4 py-3 text-sm text-danger"
      role="alert"
    >
      {{ saveError }}
    </p>

    <template #footer>
      <BaseButton
        variant="secondary"
        class="w-[108px] shrink-0 sm:w-[200px]"
        @click="open = false"
      >
        Cancel
      </BaseButton>
      <BaseButton
        class="flex-1"
        :loading="pending"
        @click="onSave"
      >
        Save fee
      </BaseButton>
    </template>
  </BaseModal>
</template>
