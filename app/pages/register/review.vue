<script setup lang="ts">
import type { OnboardingSubmission, SubmitPayout } from '#shared/types/vendor-api'

definePageMeta({ layout: 'auth' })
useSeoMeta({ title: 'Check and submit · Koko Market for Business' })

const { state, reset } = useRegistration()
const { options, loadFiles, fileFor, submit } = useOnboarding()
const session = useVendorSession()
const or = (value: string) => value.trim() || '—'

onMounted(() => loadFiles())

const requirements = computed(() => options.data.value?.documentPolicy.requirements ?? [])
const uploadedCount = computed(() => requirements.value.filter(r => fileFor(r.code)).length)

const categoryNames = computed(() => {
  const all = options.data.value?.categories ?? []
  return state.value.business.categoryIds.map(id => all.find(c => c.id === id)?.name).filter(Boolean).join(', ')
})

const businessItems = computed(() => {
  const { business, account } = state.value
  return [
    { label: 'Brand', value: or([business.brandName.trim(), business.country].filter(Boolean).join(' · ')) },
    { label: 'Sells', value: or(categoryNames.value) },
    { label: 'Owner', value: or([account.ownerName.trim(), account.emailVerified ? 'email verified' : ''].filter(Boolean).join(' · ')) },
    {
      label: 'Documents',
      value: requirements.value.length ? `${uploadedCount.value} of ${requirements.value.length} added (optional)` : '—',
    },
  ]
})

const payoutLabel = computed(() => {
  const p = state.value.payout
  const method = p.currency === 'NGN'
    ? p.nigerianBank.bank || 'Bank account'
    : p.kesMethod === 'mpesa' ? 'M-Pesa' : p.kenyanBank.bank || 'Bank account'
  const frequency = PAYOUT_FREQUENCIES.find(f => f.value === p.frequency)?.title ?? p.frequency
  return [method, p.currency, frequency].filter(Boolean).join(' · ')
})

const shopItems = computed(() => [
  { label: 'Area', value: or(state.value.shop.areaName) },
  { label: 'Landmark', value: or(state.value.shop.landmark.split(',')[0] ?? '') },
  { label: 'Payout', value: payoutLabel.value },
])

const shopTitle = computed(() => ['Shop', state.value.shop.name.trim()].filter(Boolean).join(' · '))

// Pricing example: customers pay a little more for pickup and delivery (the API's commission rates).
const LISTED_PRICE = 1000
const pickupRate = computed(() => (options.data.value?.commission.pickupRateBps ?? 500) / 10000)
const deliveryRate = computed(() => (options.data.value?.commission.deliveryRateBps ?? 1000) / 10000)
const percent = (rate: number) => `+${Math.round(rate * 1000) / 10}%`

const error = ref('')
const submitError = ref('')
const pending = ref(false)

watch(() => state.value.confirmed, (value) => {
  if (value) error.value = ''
})

function payoutBody(): SubmitPayout {
  const p = state.value.payout
  if (p.currency === 'KES' && p.kesMethod === 'mpesa') {
    return { currency: 'KES', method: 'mpesa', frequency: p.frequency, phone: kenyanMobileE164(p.mpesaPhone) }
  }
  const bank = p.currency === 'NGN' ? p.nigerianBank : p.kenyanBank
  return {
    currency: p.currency,
    method: 'bank',
    frequency: p.frequency,
    bankName: bank.bank,
    accountName: bank.accountName.trim(),
    accountNumber: digitsOnly(bank.accountNumber),
  }
}

// "Submit for review" asks first; the modal's "Yes, submit" sends it.
const confirmOpen = ref(false)
const confirmEmail = computed(() => state.value.account.email.trim() || session.me.value?.email || '')
const confirmSummary = computed(() => [state.value.shop.areaName, categoryNames.value].filter(Boolean).join(' · '))

function onSubmit() {
  if (!state.value.confirmed) {
    error.value = 'Please confirm the details are correct.'
    document.getElementById('review-confirm')?.focus()
    return
  }
  confirmOpen.value = true
}

async function onConfirm() {
  const { business, shop } = state.value
  const country = options.data.value?.countries.find(c => c.name === business.country)?.code ?? ONBOARDING_COUNTRY
  const body: OnboardingSubmission = {
    business: { brandName: business.brandName.trim(), country, categoryIds: business.categoryIds },
    shop: {
      market: options.data.value?.market.code ?? ONBOARDING_MARKET,
      name: shop.name.trim(),
      areaName: shop.areaName,
      landmark: shop.landmark.trim(),
      phone: kenyanMobileE164(shop.phone),
    },
    termsAccepted: true,
    payout: payoutBody(),
  }
  pending.value = true
  submitError.value = ''
  try {
    const result = await submit(body)
    if (!result.ok) {
      confirmOpen.value = false
      submitError.value = result.message
      await nextTick()
      document.getElementById('submitError')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      return
    }
    confirmOpen.value = false
    reset()
    await session.load(true)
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
            <span class="block text-[11.5px] leading-[1.3] text-soft">Pickup customers pay ({{ percent(pickupRate) }})</span>
            <span class="mt-0.5 block text-[17px] font-bold leading-[normal] text-g-700">{{ formatKsh(LISTED_PRICE * (1 + pickupRate)) }}</span>
          </li>
          <li class="rounded-input bg-surface px-3 py-2.5 sm:flex-1 sm:py-3">
            <span class="block text-[11.5px] leading-[1.3] text-soft">Delivery customers pay ({{ percent(deliveryRate) }})</span>
            <span class="mt-0.5 block text-[17px] font-bold leading-[normal] text-g-700">{{ formatKsh(LISTED_PRICE * (1 + deliveryRate)) }}</span>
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

      <p
        v-if="submitError"
        id="submitError"
        class="rounded-input bg-danger-bg px-4 py-3 text-caption text-danger"
        role="alert"
      >
        {{ submitError }}
      </p>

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

    <RegisterSubmitModal
      v-model:open="confirmOpen"
      :shop-name="state.shop.name.trim()"
      :summary="confirmSummary"
      :email="confirmEmail"
      :pending="pending"
      @confirm="onConfirm"
    />
  </RegisterShell>
</template>
