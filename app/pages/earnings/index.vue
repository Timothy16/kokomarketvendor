<script setup lang="ts">
definePageMeta({ layout: 'vendor', vendorTitle: 'Earnings', approvalFeature: 'Earnings' })
useSeoMeta({ title: 'Earnings · Koko Market for Business' })

const { label } = useEarningsRange()
const { shop, money, deducted, days, loading, failed, refresh } = useEarningsSummary()
const today = useEarningsToday()

/** "Daily · M-Pesa · 444" and "Next payout Today, 11:59 PM" (one shop only; each shop has its own). */
const payoutChip = computed(() => {
  const s = shop.value
  const account = payoutAccount(s?.maskedAccount ?? null)
  if (!s || !account) return ''
  return `${frequencyLabel(s.frequency)} · ${account.short}`
})
const nextPayout = computed(() => {
  const at = shop.value?.nextPayoutAt
  return at && new Date(at).getTime() > Date.now() ? `Next payout ${formatPayoutTime(at)}` : ''
})

const rangeText = computed(() => label.value.charAt(0).toLowerCase() + label.value.slice(1))
const chartTitle = computed(() => `Sales, ${/^\d/.test(label.value) ? label.value : rangeText.value}`)
const todayLabel = new Date().toLocaleDateString('en-GB', { timeZone: NAIROBI_TIME_ZONE, weekday: 'short', day: 'numeric', month: 'short' }).replace(',', '')
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const t = computed(() => today.totals.value)
const card = 'flex min-w-0 flex-col rounded-card border border-line bg-surface px-4 py-4 sm:px-5 sm:py-[18px]'
const amount = 'mt-auto pt-3 text-[24px] font-extrabold leading-[1.15] tracking-[-0.035em] sm:text-kpi sm:leading-[1.15]'
</script>

<template>
  <EarningsShell>
    <!-- Loading -->
    <ul
      v-if="loading"
      class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5"
      aria-label="Loading your money"
      aria-busy="true"
    >
      <li
        v-for="n in 4"
        :key="n"
        class="h-[130px] animate-pulse rounded-card bg-chip sm:h-[150px]"
        :class="n === 1 || n === 4 ? 'col-span-2 sm:col-span-1' : ''"
      />
    </ul>

    <!-- Couldn't load -->
    <div
      v-else-if="failed"
      class="flex flex-col items-center gap-3 rounded-card border border-line bg-surface px-5 py-10 text-center"
      role="alert"
    >
      <p class="text-[17px] font-bold text-ink">
        We couldn't load your earnings
      </p>
      <p class="text-[15px] text-soft">
        Check your connection and try again.
      </p>
      <BaseButton
        variant="secondary"
        size="sm"
        @click="refresh()"
      >
        Try again
      </BaseButton>
    </div>

    <template v-else>
      <!-- Ready to pay out / on the way (right now) · paid out / earned (the date range) -->
      <ul
        class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4 xl:gap-5"
        aria-label="Your money"
      >
        <li class="col-span-2 flex flex-col rounded-card bg-g-900 px-5 py-[18px] text-white sm:col-span-1 sm:px-6">
          <p class="flex items-center gap-2 text-[15px] text-nav-text">
            <IconWallet :size="17" />
            Ready to pay out
          </p>
          <p class="mt-2 text-kpi leading-[1.15] text-white">
            {{ money('available') }}
          </p>
          <p class="mt-1.5 text-sm text-muted-dark">
            Right now{{ nextPayout ? ` · ${nextPayout}` : '' }}
          </p>
          <p
            v-if="payoutChip"
            class="mt-2.5 self-start rounded-badge bg-g-800 px-2.5 py-1 text-sm font-bold text-white"
          >
            {{ payoutChip }}
          </p>
        </li>

        <li :class="card">
          <p class="flex items-center gap-2 text-sm text-soft sm:text-[15px]">
            <IconClock
              :size="17"
              class="shrink-0"
            />
            On the way
          </p>
          <p :class="[amount, 'text-warning']">
            {{ money('pending') }}
          </p>
          <p class="mt-1.5 text-caption leading-[1.35] text-soft sm:text-sm">
            Right now · earned, not ready to pay out yet
          </p>
        </li>

        <li :class="card">
          <p class="flex items-center gap-2 text-sm text-soft sm:text-[15px]">
            <IconCheck
              :size="17"
              class="shrink-0"
            />
            Paid out
          </p>
          <p :class="[amount, 'text-ink']">
            {{ money('paid') }}
          </p>
          <p class="mt-1.5 text-caption leading-[1.35] text-soft sm:text-sm">
            {{ label }}
          </p>
        </li>

        <li :class="[card, 'col-span-2 sm:col-span-1']">
          <p class="flex items-center gap-2 text-sm text-soft sm:text-[15px]">
            <IconCalendar
              :size="17"
              class="shrink-0"
            />
            Earned
          </p>
          <p :class="[amount, 'text-ink']">
            {{ money('netEarned') }}
          </p>
          <p class="mt-1.5 text-caption leading-[1.35] text-soft sm:text-sm">
            {{ label }}<span
              v-if="deducted"
              class="text-danger"
            > · {{ money('deductions') }} deducted</span>
          </p>
        </li>
      </ul>

      <div class="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-6">
        <EarningsSalesChart
          :title="chartTitle"
          :days="days"
        />

        <section
          class="rounded-card border border-line bg-surface p-5 sm:p-6"
          aria-labelledby="today-title"
        >
          <div class="flex items-baseline justify-between gap-4">
            <h2
              id="today-title"
              class="text-lg font-bold leading-[1.3] text-ink"
            >
              Today so far
            </h2>
            <p class="text-sm text-soft sm:text-[15px]">
              {{ todayLabel }}
            </p>
          </div>
          <p
            v-if="today.status.value === 'error'"
            class="mt-4 text-[15px] text-soft"
            role="alert"
          >
            We couldn't load today's sales.
            <button
              type="button"
              class="rounded-sm font-semibold text-g-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-g-500"
              @click="today.refresh()"
            >
              Try again
            </button>
          </p>
          <dl
            v-else
            class="mt-2"
            :aria-busy="today.loading.value"
          >
            <div class="flex items-center justify-between gap-4 border-b border-line py-3.5">
              <dt>
                <span class="block text-[16px] text-ink">Item sales</span>
                <span class="block text-sm text-soft">{{ today.loading.value ? 'Loading…' : `${plural(t.orders, 'order')}, at your prices` }}</span>
              </dt>
              <dd class="shrink-0 font-bold text-ink">
                {{ today.loading.value ? '—' : formatMinor(t.items, t.currency) }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-4 border-b-2 border-ink py-3.5">
              <dt class="text-[16px] text-ink">
                Packaging
              </dt>
              <dd class="shrink-0 font-bold text-ink">
                {{ today.loading.value ? '—' : formatMinor(t.packaging, t.currency) }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-4 pb-1 pt-4">
              <dt class="text-lg font-bold text-ink">
                You earn
              </dt>
              <dd class="text-lg font-extrabold text-ink">
                {{ today.loading.value ? '—' : formatMinor(t.earned, t.currency) }}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </template>
  </EarningsShell>
</template>
