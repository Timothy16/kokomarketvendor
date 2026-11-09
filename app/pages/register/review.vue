<script setup lang="ts">
definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Check and submit · Koko Market for Business' })

const { state, documentList, uploadedDocumentCount } = useRegistration()
const or = (value: string) => value.trim() || '—'

const businessItems = computed(() => {
  const { business, account } = state.value
  const verified = account.phoneVerified && account.emailVerified
    ? 'phone and email verified'
    : account.phoneVerified ? 'phone verified' : ''
  return [
    { label: 'Brand', value: or([business.brandName.trim(), business.country].filter(Boolean).join(' · ')) },
    { label: 'Sells', value: or(business.sells.map(type => SELL_TYPE_LABELS[type]).join(', ')) },
    { label: 'Owner', value: or([account.ownerName.trim(), verified].filter(Boolean).join(' · ')) },
    { label: 'Documents', value: `${uploadedDocumentCount.value} of ${documentList.value.length} added (optional)` },
  ]
})

const payoutLabel = computed(() => {
  const p = state.value.payout
  const method = p.currency === 'NGN'
    ? p.nigerianBank.bank || 'Bank account'
    : p.kesMethod === 'mpesa' ? 'M-Pesa' : p.kenyanBank.bank || 'Bank account'
  const frequency = PAYOUT_FREQUENCIES.find(f => f.value === p.frequency)?.title ?? ''
  return [method, p.currency, frequency].filter(Boolean).join(' · ')
})

const shopItems = computed(() => [
  { label: 'Landmark', value: or(state.value.shop.landmark.split(',')[0] ?? '') },
  { label: 'Payout', value: payoutLabel.value },
])

const shopTitle = computed(() => ['Shop', state.value.shop.name.trim()].filter(Boolean).join(' · '))

// Pricing example: customers pay 5% more for pickup and 10% more for delivery.
const LISTED_PRICE = 1000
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
    const { business, shop, account, documents, payout } = state.value
    const payTo = describePayTo(payout, account.ownerName)
    markSubmitted({
      brandName: business.brandName,
      ownerName: account.ownerName,
      shop: {
        name: shop.name,
        area: shop.area,
        landmark: shop.landmark,
        phone: shop.phone,
        logoUrl: shop.logo?.previewUrl ?? '',
        coverUrl: shop.cover?.previewUrl ?? '',
        payout: {
          method: payTo?.method ?? 'M-Pesa',
          account: payTo?.account ?? '',
          currency: payout.currency,
          frequency: payout.frequency,
        },
      },
      photosAdded: Boolean(shop.logo && shop.cover),
      documentsUploaded: Object.values(documents).filter(d => d.status === 'uploaded').length,
    })
    await navigateTo('/dashboard', { replace: true })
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
    subtitle="We'll review your business in 1–2 working days."
    back-to="/register/payout"
    continue-label="Submit for review"
    :loading="pending"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-3 sm:gap-4">
      <RegisterSummaryCard
        title="Business"
        edit-to="/register/business"
        :items="businessItems"
      />
      <RegisterSummaryCard
        :title="shopTitle"
        edit-to="/register/shop"
        :items="shopItems"
      />

      <section
        class="rounded-card bg-g-50 p-4 sm:px-5 sm:py-[18px]"
        aria-labelledby="pricing-title"
      >
        <h2
          id="pricing-title"
          class="text-[15px] font-bold leading-[normal] text-g-700"
        >
          How pricing works
        </h2>
        <p class="mt-1 text-caption leading-[1.5] text-ink">
          You set your prices. Customers pay a little more, and you always receive your full price.
        </p>

        <ol class="mt-3.5 grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <li class="col-span-2 rounded-input bg-surface px-3 py-2.5 sm:flex-1">
            <span class="block text-[11.5px] leading-[1.3] text-soft">You list jollof rice at</span>
            <span class="mt-0.5 block text-[17px] font-bold leading-[normal] text-ink">{{ formatKsh(LISTED_PRICE) }}</span>
          </li>
          <li
            class="hidden shrink-0 text-soft sm:block"
            aria-hidden="true"
          >
            <IconArrowRight :size="14" />
          </li>
          <li class="rounded-input bg-surface px-3 py-2.5 sm:flex-1 sm:py-3">
            <span class="block text-[11.5px] leading-[1.3] text-soft">Pickup customers pay (+5%)</span>
            <span class="mt-0.5 block text-[17px] font-bold leading-[normal] text-g-700">{{ formatKsh(LISTED_PRICE * 1.05) }}</span>
          </li>
          <li class="rounded-input bg-surface px-3 py-2.5 sm:flex-1 sm:py-3">
            <span class="block text-[11.5px] leading-[1.3] text-soft">Delivery customers pay (+10%)</span>
            <span class="mt-0.5 block text-[17px] font-bold leading-[normal] text-g-700">{{ formatKsh(LISTED_PRICE * 1.1) }}</span>
          </li>
          <li
            class="hidden shrink-0 text-soft sm:block"
            aria-hidden="true"
          >
            <IconArrowRight :size="14" />
          </li>
          <li class="col-span-2 rounded-input bg-surface px-3 py-2.5 sm:flex-1">
            <span class="block text-[11.5px] leading-[1.3] text-soft">You receive</span>
            <span class="mt-0.5 block text-[17px] font-bold leading-[normal] text-ink">{{ formatKsh(LISTED_PRICE) }}</span>
          </li>
        </ol>

        <p class="mt-3.5 flex items-start gap-2 text-caption leading-[1.45] text-ink">
          <IconBike
            :size="16"
            class="mt-px shrink-0 text-g-700"
          />
          Koko riders collect and deliver. The delivery fee is paid by the customer to Koko.
        </p>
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
