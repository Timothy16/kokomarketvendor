<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Check and submit · Koko Market for Business' })

const { state, requiredDocuments, uploadedRequiredCount } = useRegistration()

const TYPE_LABELS = { 'restaurant': 'Restaurant', 'groceries': 'Groceries & Minimart', 'liquor': 'Liquor', '': '—' } as const
const or = (value: string) => value.trim() || '—'

const businessItems = computed(() => {
  const { business, account } = state.value
  return [
    { label: 'Name', value: or(business.name) },
    { label: 'Type', value: TYPE_LABELS[business.type] },
    { label: 'Address', value: or([business.address.trim(), business.area].filter(Boolean).join(', ')) },
    {
      label: 'Owner',
      value: or([account.ownerName.trim(), account.phone ? formatKenyanMobile(account.phone) : ''].filter(Boolean).join(' · ')),
    },
  ]
})

const documentItems = computed(() => {
  const { payout, documents } = state.value
  const methods = [`M-Pesa${payout.bankIsMain ? '' : ' (main)'}`]
  if (payout.bank) methods.push(`${payout.bank}${payout.bankIsMain ? ' (main)' : ''}`)
  return [
    { label: 'Payout', value: methods.join(' · ') },
    {
      label: 'Optional',
      value: documents.permit.status === 'uploaded' ? 'Business permit added' : 'Business permit not added',
    },
  ]
})

const documentsTitle = computed(() =>
  `Documents · ${uploadedRequiredCount.value} of ${requiredDocuments.value.length} required`,
)

// Commission example shown to vendors (5% added on top for customers).
const COMMISSION_RATE = 0.05
const examplePrice = 1000
const formatKsh = (amount: number) => `KSh ${amount.toLocaleString('en-KE')}`

const { markSubmitted } = useVendorAccount()

const error = ref('')
const pending = ref(false)

watch(() => state.value.confirmed, (value) => {
  if (value) error.value = ''
})

async function onSubmit() {
  if (!state.value.confirmed) {
    error.value = 'Please confirm the details are correct.'
    document.getElementById('review-confirm')?.focus()
    return
  }
  pending.value = true
  try {
    // TODO: connect API: submit the application.
    await new Promise(resolve => setTimeout(resolve, 900))
    markSubmitted({
      storeName: state.value.business.name,
      ownerName: state.value.account.ownerName,
      logoUrl: state.value.business.logo?.previewUrl,
    })
    await navigateTo('/account/review', { replace: true })
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <RegisterShell
    step="review"
    title="Check and submit"
    subtitle="We'll review your store in 1–2 working days."
    back-to="/register/payout"
    continue-label="Submit application"
    :loading="pending"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-3">
      <RegisterSummaryCard
        title="Business"
        edit-to="/register/business"
        :items="businessItems"
      />
      <RegisterSummaryCard
        :title="documentsTitle"
        edit-to="/register/documents"
        :items="documentItems"
      />

      <section
        class="rounded-card bg-g-25 p-4"
        aria-labelledby="commission-title"
      >
        <h2
          id="commission-title"
          class="text-table font-bold leading-[normal] text-ink"
        >
          Koko Market commission
        </h2>
        <p class="mt-1 text-xs leading-[1.5] text-soft">
          You set your prices. Koko Market adds 5% for customers. You always receive your full price.
        </p>
        <ol class="mt-3 grid items-center gap-2 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          <li class="rounded-input bg-surface px-3 py-2.5">
            <span class="block text-[11px] leading-[normal] text-soft">You list Semovita 1 kg at</span>
            <span class="mt-0.5 block text-body font-bold leading-[normal] text-ink">{{ formatKsh(examplePrice) }}</span>
          </li>
          <li
            class="hidden text-soft sm:block"
            aria-hidden="true"
          >
            <IconArrowRight :size="14" />
          </li>
          <li class="rounded-input bg-surface px-3 py-2.5">
            <span class="block text-[11px] leading-[normal] text-soft">Customers see</span>
            <span class="mt-0.5 block text-body font-bold leading-[normal] text-g-700">{{ formatKsh(examplePrice * (1 + COMMISSION_RATE)) }}</span>
          </li>
          <li
            class="hidden text-soft sm:block"
            aria-hidden="true"
          >
            <IconArrowRight :size="14" />
          </li>
          <li class="rounded-input bg-surface px-3 py-2.5">
            <span class="block text-[11px] leading-[normal] text-soft">You receive</span>
            <span class="mt-0.5 block text-body font-bold leading-[normal] text-ink">{{ formatKsh(examplePrice) }}</span>
          </li>
        </ol>
      </section>

      <BaseCheckbox
        id="review-confirm"
        v-model="state.confirmed"
        :error="error"
        class="mt-1"
      >
        The details are correct and I agree to the
        <NuxtLink
          to="/legal/seller-terms"
          target="_blank"
          class="rounded-sm font-bold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
        >seller terms</NuxtLink>.
      </BaseCheckbox>
    </div>
  </RegisterShell>
</template>
